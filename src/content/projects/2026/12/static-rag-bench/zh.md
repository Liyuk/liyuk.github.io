---
title: "static-rag-bench：在真实双语博客上测清关键词、向量与混合拒答"
seoTitle: "静态站 RAG 检索评测：static-rag-bench"
description: "基于 26 篇真实双语博客（52 篇文档、4,224 个 300 字片段），零大模型裁判离线对比 BM25、向量与混合检索的拒答门槛和 Cloudflare 免费额度。"
primaryQuery: "静态站 RAG 检索评测"
searchIntent: project
relatedQueries: ["BM25 与向量混合检索对比", "RAG 余弦拒答阈值", "Cloudflare Vectorize 免费额度", "中文双字词静态索引"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/static-rag-bench
hero:
  src: /images/projects/static-rag-bench/hero.webp
  alt: "static-rag-bench 实时搜索对比界面，左侧显示关键词搜索、中间显示向量搜索、右侧显示混合搜索与拒答结果，上方带有 6 个日常问题快捷按钮"
  caption: "在线演练场对比页面：点击 6 个真实问题或输入任意查询，即可在浏览器里同时查看 BM25、向量和混合拒答的结果差异。"
draft: true
tags: [ai, algorithms, reproducibility, static-site, typescript, open-source]
translationKey: 2026/12/static-rag-bench
---

[GitHub 仓库](https://github.com/Liyuk/static-rag-bench) · [在线演练场（中文）](https://liyuk.github.io/static-rag-bench/?lang=zh) · [Live Playground (EN)](https://liyuk.github.io/static-rag-bench/?lang=en)

之前给这个博客做全站 AI 助手时，我在[那篇检索实验记录](/writing/2026/10/blog-rag-retrieval-experiment/)里留下过几个没收干净的尾巴：切段长度扫参跑在完整段落上，向量门槛扫参跑在压缩后的代表片段上，两组数字没法放在同一张表里对齐；评测夹具也只校验命中了哪篇文章，没法核对摘出来的前三段里是不是真有支撑回答的那句话；更棘手的是，那个 `0.60` 的余弦拒答门槛是在同一批开发题上调出来的，没有留出独立盲测集。

我后来出去找过现成工具，结果刚好卡在两边都不挨着的位置。Ragas、DeepEval 绑在 Python 生态和付费大模型裁判上，不管中文双字词切分，也不算静态倒排索引打包后的 gzip 体积；Pagefind、MiniSearch 拿手的是纯词面搜索，没有向量、RRF 融合和拒答门槛的概念。我最后把当时拆出来的摄取、消融矩阵、路由安全规则和 Cloudflare 免费额度测算收拢成了一个零运行时依赖的 Node 24 + TypeScript 套件，叫 [static-rag-bench](https://github.com/Liyuk/static-rag-bench)。

## 为什么拿合成文章测检索会失真

做这版 `v1.3.0` 时，我把演练场里的演示语料全部换成了博客里已公开发布的 **26 篇双语文章（中英文共 52 篇文档）**——里面既有送礼避坑、日常底妆观察、西海岸生活、东京漫游，也有晋升面试自查、从零搭团队、VLESS + Reality 代理排查和匿名评论系统。换掉合成的“RAG 写 RAG”文本后，第一批 48 道真实读者问题一跑，立刻把几个之前没露面的问题顶了出来。

最明显的是纯关键词检索（BM25）在站外问题上的假命中。8 道站外陷阱题（比如问明天纽约会不会下雨，或者站里压根没写过的话题）里，纯 BM25 有 **37.5%（3/8）** 会硬凑出看似沾边的文章，因为提问里总有“知道”“避免”“问题”这类高频字面词。如果后面再接一个擅长圆话的生成模型，检索阶段放进来的错片段就会被改写成一条很有说服力的胡编。

换到真实文章后，还暴露出三个在合成文本上很难撞见的细节 bug：

1. **短段淘汰长段的 BM25 陷阱**：拿“不知道对方色号和尺码怎么避免送礼踩雷”的英文问题去搜时，`gifting-question-framework` 里的第 7 段只命中了 `gift` 和 `shade` 两个词，但因为段落很短，算出来的单段 BM25 分数反而比同时命中 `gift`、`know`、`shade` 的第 10 段更高；旧代码先挑最高分段落再做三词重合校验，直接把整篇文章淘汰掉了，第一名被一篇只撞中通用词的文章抢走。改成先保留满足最小重合词数的候选段落、再比 BM25 分数才恢复正常。
2. **中文短词和英文缩写的窗口噪声**：搜 6 个字的短查询 `化妆怎么选底妆` 时，无词典的连续双字词切分会生成 `化妆`、`妆怎`、`么选`、`选底`、`底妆`，其中 `妆怎` 和 `么选` 是跨过停用词的无效窗口，文章里真正对得上的只有 `化妆` 和 `底妆` 两个词片，被默认的 3 词门槛直接挡死；直到路由层给 12 字以内短查询单独开出 `minMatchingTerms = 2` 兜底，短词直达才算打通。英文 `don't` 切出来的 `don` 残片也一样得放进查询停用词表。
3. **RRF 同分并列时的任意排序**：有时纯 BM25 把通用词文章排在第 1，纯向量把正确文章排在第 1，两篇文章拿到完全一样的 `1/(60+1)` 排名分，旧逻辑居然按标题字母序决定胜负，改成先比 `vectorScore` 再比 `bm25Score` 后，真语义匹配才稳住首位。

## 系统结构与三个本可以反着选的设计

`static-rag-bench` 把文档摄取、词面与向量检索、零大模型裁判评测和 Cloudflare 配额计算串在同一份冻结语料快照上：

```mermaid
flowchart TB
    Corpus["Real Bilingual Corpus / BYO Markdown"] --> Ingest["Chunker (Heading / Fixed / Sliding) + SHA-256 Hash"]
    Ingest --> StaticIdx["Varint Inverted Index + Per-Page Context"]
    Ingest --> VectorSync["Vector Sync Plan (Model Fingerprint Guard)"]
    StaticIdx --> Matrix["Grid Matrix Sweep (Chunk x Strategy x Cutoff)"]
    VectorSync --> Matrix
    Matrix --> Budget["Cloudflare 25 MiB Asset & Vectorize Simulator"]
    StaticIdx --> Router["Edge Router (Pinning / Tag / RRF / 503 Fallback)"]
    VectorSync --> Router
```

真实语料按 `300` 字符（按标题优先切段）拆成 **`4,224` 个片段**，再把 48 道真实读者问题（20 道调参题、10 道盲测保留题、8 道站外陷阱题、5 道当前页追问和 5 道标签与短词）放进统一矩阵里跑一轮，得到的对照结果比直觉更有意思：

| 切块上限 | 片段数 | 倒排索引 Gzip | 检索方式 | 拒答门槛 | 首位命中 | MRR@5 | 找对关键段@3 | 站外误答 % | 安全拒答率 |
| ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 300 字 | 4,224 | 1,215.6 KB | `BM25` | — | 34/35 (97.1%) | 0.971 | 100.0% | 37.5% | 83.3% |
| 300 字 | 4,224 | 1,215.6 KB | `纯向量` | 0.45 | 35/35 (100.0%) | 1.000 | 46.7% | 12.5% | 100.0% |
| 300 字 | 4,224 | 1,215.6 KB | `纯向量` | 0.60 | 35/35 (100.0%) | 1.000 | 46.7% | 0.0% | 100.0% |
| 300 字 | 4,224 | 1,215.6 KB | `混合 RRF` | 0.55 | 35/35 (100.0%) | 1.000 | 100.0% | 12.5% | 100.0% |
| **300 字** | **4,224** | **1,215.6 KB** | **`混合 RRF`** | **0.60** | **35/35 (100.0%)** | **1.000** | **100.0%** | **0.0%** | **100.0%** |
| 600 字 | 1,904 | 1,052.6 KB | `混合 RRF` | 0.60 | 33/35 (94.3%) | 0.957 | 96.7% | 0.0% | 88.9% |
| 1200 字 | 1,095 | 979.4 KB | `混合 RRF` | 0.60 | 33/35 (94.3%) | 0.957 | 93.3% | 0.0% | 88.9% |

![static-rag-bench 切块与召回矩阵图表，左侧折线图展示 300 字符切块下不同拒答门槛的准确率和站外误答率变化，右侧柱状图对比 300、600、1200 字符的片段数与 gzip 体积](/images/projects/static-rag-bench/ablation-matrix.webp)
*同一份 52 篇文章快照下的消融矩阵：300 字符切段时片段数比 1,200 字符多出近 4 倍，倒排索引 gzip 体积只增加了 24.1%。*

把这组数字展开看，纯向量在 `300` 字切段和 `0.60` 门槛下虽然文章级首位命中已经做到 `100.0%`，但 `找对关键段@3` 只有 `46.7%`——长文章里有不少泛泛谈主题的段落余弦分数不低，真正写清细节依据的那一段反而掉出前三；而和静态 BM25 用 RRF（`k = 60`）合在一起之后，`找对关键段@3` 立刻回到 `100.0%`，站外误答率压到 `0.0%`。如果把拒答门槛继续推到 `0.70`，站内首位命中会掉回 `91.4%`，`0.60` 刚好卡在误召和漏召的交界附近。

设计过程中有三个地方本可以选看似更省事或更“标准”的做法，但放在静态站和零预算约束下都会出问题：

**第一，用无词典双字词和 Porter-light，不用 `jieba` 或 `kuromoji`。** 这套分词器对连续汉字取重叠双字词，对英文做 NFKC 归一化和轻量词干裁剪，同时把 `rag`、`rrf`、`bm25`、`kv`、`p95` 这类技术缩写收进白名单保护起来。不引入外部中文分词库，不只是为了省下几兆词典体积、避免拖慢 Cloudflare Workers 冷启动，更关键的是让 `src/corpus/`、`src/retrieval/` 能零 `node:*` 依赖直接编成浏览器原生 ESM，保证网页演练场和 Node CLI 跑的是完全同一套分词和打分逻辑。

**第二，用 `evidenceSubstrings` 和 `relevantHeadingIds` 做确定性段落验真，不接大模型裁判。** 我不需要每次改 50 行切段规则就花一笔 API 钱请裁判模型打分。只要在测试集里给每道题标出支撑答案的关键子串或小节标题 ID，就能零成本、可复现地算出 `找对关键段@3`，并且强制区分 `split: "dev" | "holdout"`；只跑开发集没过保留集时，工具会直接给警告。

**第三，把正文按篇拆进 `/chat-context/*.json`、主索引只留 Varint 倒排表，配额直接对齐 Cloudflare 硬上限。** Cloudflare Pages 单个静态资产上限是 `25 MiB`。如果把完整正文或稠密向量全塞进一个 JSON，站点长到几千篇就会先撞上打包红线。拆开之后，52 篇双语文章在 300 字切段下的主索引 gzip 只有 `1,215.6 KB`（占 `25 MiB` 上限的 `4.6%`）；片段数从 `1,095` 翻到 `4,224`（`3.86×`），gzip 体积只重了 `24.1%`。在线路由层面，我还加了四组合约检查并在当前构建里全部通过（`current-page` 6/6、`tag-browse` 3/3、`short-topic` 2/2、`hash-drift-fallback` 2/2）：带“这篇文章 / this article”指代时优先锁当前文章、SHA-256 哈希过期或 503 超时自动回退纯 BM25，同步清单也锁定 `provider/model@dimensions` 指纹防止跨模型混库。

## 演练场、本地 Markdown 工作台与 Cloudflare \$0 算账

为了让读者和建站者不用配密钥就能上手验证，GitHub Pages 上的演练场把最常碰到的三个操作直接摊在页面里：

1. **6 个日常与技术快捷提问**：打开首页就可以直接点**送礼避坑**、**博客评论**、**晋升面试**、**VLESS + Reality 代理排查**、**站外防胡编**（比如“明天纽约会下雨吗？”）和**短词直达**（`化妆怎么选底妆`），并排对照左栏 BM25、中栏向量和右栏混合拒答的表现。站外问题上，右两栏会触发拒答盾牌，左栏则如实暴露纯关键词是怎么被字面词带偏的。
2. **100% 浏览器本地 BYO Markdown 导入区**：页面底部支持直接拖入多个本地 `.md`、`.mdx` 或 `.txt` 文件，在浏览器内存里剥离 frontmatter（兼容 Astro、Hugo TOML/JSON、Docusaurus、VitePress）、测试 `heading` / `fixed` / `sliding` 三种切分模式和 `300 / 600 / 1200` 长度，实时算出索引原始大小、gzip 体积和 `25 MiB` 占比，全程不上传任何文件；点一下按钮就能恢复 52 篇真实博客示例。
3. **Cloudflare \$0 免费额度模拟器**：用博客真实体量（`4,224` 个片段、`1,024` 维 BGE-M3、每月新增 `100` 个片段）估算，Vectorize 存储占用 `500` 万免费维度的 `88.6%`（4,427,776 维），每月依然可以免费跑 **`24,972` 次向量检索**——是 Cloudflare AI Search 每月 `1,000` 次免费语义查询上限的 **24.97 倍**；按每月 `10,000` 次查询算，AI Search 需要约 `$6.75/月`，自建 Vectorize 加静态回退仍落在 `$0.00`。

![static-rag-bench 的 Cloudflare 免费额度测算面板，展示 4,224 个 1024 维片段在 Vectorize 存储维度（88.6%）、月查询容量（24,972 次）与 Workers AI Neurons 上的占比，以及与 Cloudflare AI Search 的月费对比曲线](/images/projects/static-rag-bench/budget-estimator.webp)
*在 `$0 Budget Calculator` 页签拖动片段数、向量维度和月查询量，可以直接看出哪一项 Cloudflare 免费配额最先撞线。*

## 和 Pagefind、Orama、Ragas、Cloudflare AI Search 怎么选

2026 年 12 月核对过仓库和公开定价后，这几类常见方案和 `static-rag-bench` 各自的边界很清楚：

| 工具 | 定位与成本 | 不选它做这件事的具体约束 |
| --- | --- | --- |
| **Pagefind** | 静态 HTML 全文 WASM 检索（MIT / `$0`） | 只有纯词面检索，没有向量、RRF 融合和余弦拒答门槛，测不出“读者不知道术语”时的跨篇召回 |
| **Orama** | JS/TS 嵌入式搜索与 RAG 运行时（Apache-2.0） | 定位是运行时检索引擎而不是消融评测脚手架，不建模 Cloudflare Vectorize 维度配额和静态 gzip 切段对照 |
| **Ragas** | Python LLM-judge RAG 评测框架（Apache-2.0） | 绑在 Python 生态与收费大模型裁判调用上，无法评测汉字双字词切分、Varint gzip 体积和边缘配额上限 |
| **Cloudflare AI Search** | 托管边缘 RAG 服务（每月 `1,000` 次免费语义，超出 `$0.75`/千次） | 省掉了同步脚本，但免费语义额度只有每月 1,000 次，且隐藏了切段边界、拒答阈值和哈希回退控制 |

把话说明白：如果你的静态站只需要已知关键词的快速跳转，直接用 **Pagefind** 就够了，没必要硬上 RAG；如果你的文档放在 R2 上且每月语义查询不到 `1,000` 次、也不想维护同步代码，直接选 **Cloudflare AI Search** 更省事。`static-rag-bench` 只适合夹在中间的场景——想在真花钱建向量库之前，先用自己的文档和问题集测清楚混合检索到底有没有比 BM25 多带来足够收益、拒答阈值该卡在哪里、以及 Cloudflare 免费额度还能撑多久。

## 目前的状态和边界

项目现在是 `v1.3.0`，MIT 开源，Node 24 下 24 项单元、CLI、双语和真实语料测试全部通过，没有外部运行时依赖。它故意不做几件事：

- **不测多轮生成忠实度和大模型文风**：这里只验证检索阶段有没有把对的文章和对的段落捞出来、遇到站外问题能不能拦住，不替代 Ragas 或 Promptfoo 去评估大模型改写后的幻觉率。
- **浏览器内置的 256 维嵌入器只用于离线复现**：演示站和 CI 默认带的是基于字符 n-gram 随机投影和双语概念对齐的确定性嵌入器，用来保证无 GPU 无 API Key 时也能稳定跑通 RRF 和拒答行为；真要把适配器（`adapters/cloudflare-pages/chat.ts`）部署到线上接 `@cf/baai/bge-m3`，仍然要用 `WorkersAIEmbedder` 或 `OllamaEmbedder` 实测微调 `0.60` 门槛。
- **没有企业数据源连接器和权限系统**：不接 Slack、Zendesk 或 Confluence，也不做文档级 RBAC 过滤。

## 怎么上手用

**30 秒浏览器试用：** 直接打开[在线演练场](https://liyuk.github.io/static-rag-bench/?lang=zh)（右上角可切 `中文 / EN`），点一下顶部的 6 个问题标签，就能看到 BM25、向量和混合拒答的对比。如果想拿自己的文章试，滑到页面底部的本地工作台，把 `.md`、`.mdx` 或 `.txt` 文件拖进去，所有解析和索引都在浏览器内存完成，不上传服务器。

**本地 CLI 跑自己的语料（需要 Node >= 24）：**

```bash
git clone https://github.com/Liyuk/static-rag-bench.git
cd static-rag-bench
npm ci
npm run check

# 1. 摄取本地 Markdown/MDX 目录，生成 Varint 索引、gzip 体积报告和 SHA-256 同步清单
node ./bin/static-rag-bench.mjs ingest --corpus ./src/content --out ./dist/rag --chunk-size 300 --overlap 60

# 2. 在独立保留集上验证混合检索与 0.60 拒答门槛
node ./bin/static-rag-bench.mjs eval --split holdout --strategy hybrid-rrf --threshold 0.60 --chunk-size 300

# 3. 扫一遍切块长度 x 检索策略 x 拒答阈值的完整矩阵
node ./bin/static-rag-bench.mjs compare --chunk-sizes 300,600,1200 --thresholds 0.45,0.55,0.60,0.65,0.70

# 4. 模拟 Cloudflare Vectorize 免费额度与 AI Search 的月度盈亏线
node ./bin/static-rag-bench.mjs budget --passages 4224 --dims 1024 --monthly-new 100 --monthly-queries 10000
```

如果你手头刚好也有双语静态博客或文档库，拿一批真实读者问题跑一遍 `compare` 和 `budget`，比凭感觉争论“要不要上向量检索”快得多。遇到中文切词边界问题或需要接新的嵌入模型适配器，欢迎去 [GitHub 仓库](https://github.com/Liyuk/static-rag-bench)提 issue 或 PR。

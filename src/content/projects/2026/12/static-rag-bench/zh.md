---
title: "static-rag-bench：在 52 篇真实双语博客上做 RAG 检索消融与拒答实验"
seoTitle: "静态站 RAG 消融与拒答评测：static-rag-bench"
description: "基于 26 篇真实双语博客（52 篇文档、4,224 个 300 字片段），离线对照 BM25、向量与混合检索的拒答门槛和 Cloudflare 免费额度。"
primaryQuery: "静态站 RAG 检索评测"
searchIntent: project
relatedQueries: ["BM25 与向量混合检索对比", "RAG 余弦拒答阈值", "Cloudflare Vectorize 免费额度", "中文双字词静态索引"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/static-rag-bench
websiteUrl: https://liyuk.github.io/static-rag-bench/
highlight: "开源 · 静态站零预算 RAG 评测台"
hero:
  src: /images/projects/static-rag-bench/hero.webp
  alt: "static-rag-bench 实时搜索对比界面，左侧显示关键词搜索、中间显示向量搜索、右侧显示混合搜索与拒答结果，上方带有 6 个日常问题快捷按钮"
  caption: "在线演练场对比页面：点击 6 个真实问题或输入任意查询，即可在浏览器里同时查看 BM25、向量和混合拒答的结果差异。"
draft: false
tags: [ai, algorithms, reproducibility, static-site, typescript, open-source]
translationKey: 2026/12/static-rag-bench
---

之前给博客做站内 AI 助手时，我在[那篇检索实验记录](/writing/2026/10/blog-rag-retrieval-experiment/)里留下了三个一直没补平的方法学漏洞。当时切段长度扫参跑在完整段落上，向量门槛扫参却跑在压缩后的代表片段上，两组数字根本没法放在同一张表里对齐；评测夹具只校验有没有找对文章 URL，不管返回的前三段里到底有没有支撑回答的那句话；更麻烦的是，那个 `0.60` 的余弦拒答门槛是在同一批开发题上反复调出来的，没有留出独立盲测集。

我后来把当时拆出来的摄取、消融矩阵、路由安全检查和 Cloudflare 免费额度计算收进 [static-rag-bench](https://github.com/Liyuk/static-rag-bench)（当前版本 `v1.3.0`，用 Node 24 与 TypeScript 写成，配套的交互式比对界面挂在[在线演练场](https://liyuk.github.io/static-rag-bench/?lang=zh)）。这个项目想回答的不是“大模型会不会组织语言”，而是在真正付费建向量库之前，把切块粒度、词面与向量融合、拒答门槛和边缘存储账本放在同一份真实语料上算清楚。

## 52 篇真实文章上的检索消融与三处翻车点

拿合成的“RAG 写 RAG”文本做测试容易给出虚假的安心感，因为问题和文章共用一套技术词汇。做这版 `v1.3.0` 时，我把语料换成了博客里已经公开发布的 **26 篇双语文章（中英文共 52 篇文档）**——里面既有送礼避坑、日常底妆观察、西海岸生活、东京漫游，也有晋升面试自查、从零搭团队、VLESS + Reality 代理排查和匿名评论系统。按 `300` 字符（标题优先切段）拆成 **`4,224` 个片段**后，再把 48 道真实读者问题（20 道调参题、10 道盲测保留题、8 道站外陷阱题、5 道当前页追问和 5 道标签与短词查询）放进统一网格里重跑了一遍：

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
*同一份 52 篇文章快照下的消融矩阵：把切段从 1,200 字符缩到 300 字符时，片段数增加到近 4 倍，Varint 倒排索引的 gzip 体积只增加了 24.1%。*

这张表里最有意思的分化不在文章找没找对，而在`找对关键段@3` 和站外陷阱题的表现。8 道站外陷阱题（比如问明天纽约会不会下雨，或者站里压根没写过的话题）一跑，纯 BM25 有 **37.5%（3/8）** 会硬凑出看似沾边的文章，因为提问里常带着“知道”“避免”“问题”这类高频字面词；后面只要接一个擅长圆话的生成模型，检索放进来的错片段就会被改写成一条很有说服力的胡编。反过来，纯向量在 `300` 字切段和 `0.60` 门槛下虽然文章级首位命中做到 `100.0%`，`找对关键段@3` 却只有 `46.7%`——长文章里有不少泛泛谈主题的段落余弦分不低，真正写清步骤或依据的那一段反而被挤出前三。把静态 BM25 和向量用 RRF（`k = 60`）合在一起、门槛卡在 `0.60` 时，首位命中维持 `35/35 (100.0%)`、`MRR@5` 为 `1.000`、`找对关键段@3` 回到 `100.0%`，站外误答率也压到 `0.0%`。如果把拒答门槛继续推到 `0.70`，站内首位命中会掉回 `91.4%`，说明 `0.60` 刚好卡在误召和漏召的交界附近。

换到真实文章后，还顺手抓出三个以前在合成文本上很难撞见的检索 bug：

1. **短段落把长段落挤出 BM25 候选**：拿“不知道对方色号和尺码怎么避免送礼踩雷”的英文问题去搜时，`gifting-question-framework` 第 7 段只命中 `gift` 和 `shade` 两个词，但因为段落短，单段 BM25 分数反而压过同时命中 `gift`、`know`、`shade` 的第 10 段；旧代码先取最高分段落再做三词重合检查，结果把整篇文章淘汰，第一名让给了一篇撞中通用词的博客评论文章。改成先筛选满足最小重合词数的候选段落、再比 BM25 分数后才恢复正常。
2. **中文短词和英文缩写的窗口噪声**：6 个字的查询 `化妆怎么选底妆` 在无词典连续双字词切分下会生成 `化妆`、`妆怎`、`么选`、`选底`、`底妆`，其中 `妆怎` 和 `么选` 是跨过停用词的无效窗口，正文里能对上的只有 `化妆` 和 `底妆` 两个词片，被默认的 3 词门槛直接挡死；直到路由层给 12 字以内短查询单独设 `minMatchingTerms = 2`，短词直达才打通。英文 `don't` 切出的 `don` 残片也一并进了查询停用词表。
3. **RRF 同分并列时的标题字母序偏置**：纯 BM25 把通用词文章排第 1、纯向量把正确文章排第 1 时，两篇文章都拿到 `1/(60+1)` 的相同排名分。旧逻辑居然按标题字母序分胜负，改成先比 `vectorScore` 再比 `bm25Score` 后，真语义匹配才稳住首位。

整套索引与评测流程有三个故意压低成本的工程取舍。分词只用连续汉字双字词、轻量英文词干（Porter-light）和技术缩写白名单（保护 `rag`、`rrf`、`bm25`、`kv`、`p95`），不引入 `jieba` 或 `kuromoji` 的多兆词典，既省去 Workers 冷启动开销，也让 `src/corpus/` 和 `src/retrieval/` 不带任何 `node:*` 导入就能直接编成浏览器原生 ESM，保证网页演练场和 CLI 跑的是同一套分词与打分代码。段落验真用夹具里的 `evidenceSubstrings` 和 `relevantHeadingIds` 加上强制的 `split: "dev" | "holdout"` 校验，不接收费大模型裁判——一旦只跑开发集而漏掉保留集，评测命令会直接给出警告。正文则按篇拆进 `/chat-context/*.json`，主索引只留 Varint 倒排表，300 字切段下的 gzip 体积为 `1,215.6 KB`（仅占 Cloudflare Pages `25 MiB` 单文件上限的 `4.6%`）；同时在线路由通过了四组合约检查（`current-page` 6/6、`tag-browse` 3/3、`short-topic` 2/2、`hash-drift-fallback` 2/2），遇到“这篇文章 / this article”指代时先锁当前页面，SHA-256 哈希过期或 503 超时自动回退纯 BM25，同步清单也锁定 `provider/model@dimensions` 指纹，防止换模型后把不同维度或语义空间的向量混写进同一索引。

## Cloudflare 免费额度账本与现成工具怎么分界

把切段细到 `300` 字符、片段数从 `1,095` 翻到 `4,224` 之后，第一个要算的不是效果，而是 Cloudflare Vectorize 免费额度还能撑多久。按真实博客体量——`4,224` 个片段、使用 `1,024` 维的 BGE-M3 向量、加上每月新增 `100` 个片段——代入测算，Vectorize 的存储占用了 `500` 万免费存储维度的 `88.6%`（`4,427,776` 维），每个月依然留出 **`24,972` 次免费向量检索**，这是 Cloudflare AI Search 每月 `1,000` 次免费语义查询上限的 **24.97 倍**。按每月 `10,000` 次检索算，Cloudflare AI Search 超出免费额度后需要约 `$6.75/月`（每千次 `$0.75`），而自建 Vectorize 搭配静态 BM25 回退仍然落在 `$0.00`。

![static-rag-bench 的 Cloudflare 免费额度测算面板，展示 4,224 个 1024 维片段在 Vectorize 存储维度（88.6%）、月查询容量（24,972 次）与 Workers AI Neurons 上的占比，以及与 Cloudflare AI Search 的月费对比曲线](/images/projects/static-rag-bench/budget-estimator.webp)
*在 `$0 Budget Calculator` 页签拖动片段数、向量维度和月查询量，可以直接看出存储维度与月查询额度哪一项先撞线。*

把 2026 年 12 月公开仓库与定价和几类常见工具放在一起对照，各自的适用边界其实分得很清楚。**Pagefind**（MIT / `$0`）做静态 HTML 的 WASM 全文检索非常省心，如果你的站只需要按已知关键词快速跳到对应段落，直接用 Pagefind 就够了，没必要硬上 RAG；它做不到的只是向量语义召回、RRF 融合和余弦拒答门槛。**Orama**（Apache-2.0）定位是嵌入式 JS/TS 检索和 RAG 运行时引擎，用来承接线上搜索没问题，但它不是用来跑切块长度与阈值消融矩阵的测试脚手架，也不会替你核算 Cloudflare Vectorize 的维度配额和 `25 MiB` 单资产红线。**Ragas**（Apache-2.0）偏重生成后的忠实度和答案质量评估，绑在 Python 生态和收费大模型裁判上，覆盖不到汉字双字词切分和静态倒排索引的 gzip 体积。至于托管方案 **Cloudflare AI Search**，文档本来就放在 R2 上、每月语义查询不到 `1,000` 次、又不想维护任何同步脚本时选它最省事；但它把切段边界、拒答阈值和哈希漂移回退都包在了黑盒里，流量一旦上去，成本曲线就和自建 Vectorize 分道扬镳。`static-rag-bench` 补的就是中间这段上线前的算账工作。

## 拖进自己的 Markdown 目录测一次

不想配任何密钥或本地环境时，可以直接打开 GitHub Pages 上的[在线演练场](https://liyuk.github.io/static-rag-bench/?lang=zh)（右上角可切换 `中文 / EN`）。页首放了 6 个来自真实博客和陷阱题的快捷按钮——**送礼避坑**、**博客评论**、**晋升面试**、**VLESS + Reality 代理排查**、**站外防胡编**（比如“明天纽约会下雨吗？”）和**短词直达**（`化妆怎么选底妆`）——点击就能并排对照左栏 BM25、中栏纯向量与右栏混合拒答的排序和分数差异；在站外问题上，右两栏会触发拒答拦截，左栏则如实暴露纯词面检索是怎么被常见字带偏的。滑到页面底部的本地工作台，可以直接拖入你自己的 `.md`、`.mdx` 或 `.txt` 文件：所有 frontmatter 剥离（兼容 Astro YAML、Hugo TOML/JSON、Docusaurus、VitePress）、`heading` / `fixed` / `sliding` 三种切分模式对比和 gzip 体积计算全部通过 `File.text()` 在浏览器内存完成，不上传服务器；点一次重置就能回到 52 篇博客基线。

需要把整套消融和配额模拟放进本地仓库或 CI 流水线（要求 Node `>= 24`）时，可以直接跑 CLI：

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

项目目前以 MIT 协议开源在 `v1.3.0`，Node 24 下 24 项单元、CLI、双语和真实语料测试全部通过，但有几条硬边界需要提前看清：第一，演示站和 CI 默认内置的 `256` 维浏览器嵌入器是基于字符 n-gram 随机投影与双语概念聚类的确定性模拟实现，目的是让任何人在没有 GPU、没有 API Key 的环境下也能离线复现 RRF 和拒答流程；真要把适配器（`adapters/cloudflare-pages/chat.ts`）接到线上 `@cf/baai/bge-m3` 模型，仍然必须用 `WorkersAIEmbedder` 或 `OllamaEmbedder` 实测并重新校准 `0.60` 门槛。第二，这套基准只检验“有没有找对文章和证据段、能不能拦住站外题”，不替代 Ragas 或 Promptfoo 去测多轮对话里大模型的生成忠实度。第三，仓库不做 Slack、Zendesk、Confluence 等企业数据源连接器，也不做文档级 RBAC 权限过滤。如果你手头刚好在维护双语静态站点或文档库，拿一批真实读者提问跑一轮 `compare` 和 `budget`，会比凭直觉争论要不要上向量库省事得多；遇到新的切词边界或需要接入其他嵌入模型，欢迎到 [static-rag-bench 仓库](https://github.com/Liyuk/static-rag-bench)提 issue 或 PR。

---
title: "seo-geo-ledger：把页面合同、GSC 台账与 GEO 证据收进本地账本"
seoTitle: "开源 SEO 与 GEO 工程台账：seo-geo-ledger"
description: "拒绝把搜索与 AI 引用揉成 0–100 虚荣分数：用零依赖 Node 24 + TypeScript 台账连接页面合同、GSC 机会、SRM 实验和可回放证据。"
primaryQuery: "开源 SEO GEO 工程台账"
searchIntent: project
relatedQueries: ["技术 SEO 页面合同检查", "GSC Queries.csv 本地分析", "AI 爬虫 robots.txt 日志对账", "SEO 实验 SRM 检验"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/seo-geo-ledger
hero:
  src: /images/projects/seo-geo-ledger/hero.webp
  alt: "seo-geo-ledger 的 Site Audit 控制台界面，左侧为 5 视图导航栏，右侧展示 48 个抓取 URL、错误与警告计数卡片及可直接复制的 hreflang 修复片段"
  caption: "Site Audit 主视图：用 44 个真实公开发布页面与 3 组标注的 Staging PR 回归夹具演示静态巡检与修复片段生成。"
draft: true
tags: [seo, technical-seo, ai, observability, reliability, metrics, open-source, typescript]
translationKey: 2026/12/seo-geo-ledger
---

[GitHub 仓库](https://github.com/Liyuk/seo-geo-ledger) · [在线 5 视图控制台（中文）](https://liyuk.github.io/seo-geo-ledger/?lang=zh) · [Live 5-View Console (EN)](https://liyuk.github.io/seo-geo-ledger/?lang=en)

写完[技术 SEO 底盘](/writing/2026/08/seo-technical-system/)和[从 SEO 到 GEO 的证据核验](/writing/2026/08/seo-to-geo-engineering/)之后，我回头看自己博客里跑着的那几套脚本，总觉得别扭。`audit-seo.mjs` 和 `seo-signals.mjs` 能拦住博客上线前的元数据事故、把 Search Console 数据写进本地日志，但它们和当前仓库的目录、域名绑死在一起，换个静态站就用不上。

更大的别扭来自外面的工具。一批标榜 GEO 的工具喜欢直接算出一个 `78/100` 的“AI 可见性总分”，或者跑一次模型就亮绿灯说已引用。可只要自己真排查过线上问题就知道，**被提到、被附上链接、引用段落真的支持回答里的主张**，这是三件经常拆开的事——模型完全可能挂着你的文章链接，正文却在给出上一版本的错误步骤；有的审计工具碰到 `robots.txt` 屏蔽页干脆跳过，转头还报告页面过了检查。另一方面，构建期 HTML 与 301 规则、GSC 机会台账、实验分流校验，以及 AI 爬虫日志又常年散在四个工具里各自为政。

于是我把那套工程做法抽出来，参照平时打开 Ahrefs Site Audit、Google Search Console 和 Screaming Frog 的排查流程，做成了零运行时依赖的 Node 24 + TypeScript 工程台账 [seo-geo-ledger](https://github.com/Liyuk/seo-geo-ledger)。

## 系统结构与三个故意反着做的取舍

整套工具把四条检查链路挂到同一组页面路径、版本哈希和查询标识上，对外提供 CLI、只读 `--mcp` 接口，以及一个纯静态的 5 视图本地控制台：

```mermaid
flowchart LR
    A["Static Build (dist/) & 301 CSV"] --> B["Page Contract & Migration Gate (src/audit/)"]
    C["GSC CSV/API & GenAI Aggregates"] --> D["Append-Only Privacy-Guarded Ledger (src/ledger/)"]
    B --> D
    E["Offline Replay / BYOK (N>=3) & Bot Logs"] --> F["Tri-Label GEO Evidence State Machine (src/geo/)"]
    G["Frozen Spec + 4 Lag Timestamps"] --> H["SRM Chi-Square, CUPED & 6-Layer Triage (src/experiments/)"]
    B --> I["CLI, Read-Only MCP & 5-View Console"]
    D --> I
    F --> I
    H --> I
```

做这套账本时，有三处取舍如果按市面常见的做法去写，表面上更好卖，但在工程排查里都会帮倒忙：

**第一，砍掉 `0–100` 复合总分，改用独立分子分母和三层状态机。** 把 Mention、Citation、Claim Support 揉成一个总分，只会让人盯着分数涨跌两分看，掩盖“Citation 有 `76.7%`，但引用段落真能支撑主张的只有 `36.7%`”这种真问题。代码里直接把存在状态拆成 `NotMentioned | Retrieved (Found-in) | Mentioned | Cited`，再独立核对 `ClaimSupported | Contradicted | Unverified | Stale | NotApplicable`。更重要的是审计完整性守卫：凡是被 HTTP `403/429` 拦截或被 `robots.txt` 屏蔽的目标，状态锁死在 `Blocked`、`Excluded` 或 `Unknown`，绝不伪装成 `Pass` 或 `0`。

**第二，用带路径守卫的只增不改 JSONL + 本地控制台，不上 Docker 和 PostgreSQL。** 团队如果要跑全天后台爬虫，自托管 Postgres 更合适；但对个人静态站、文档仓库和本地 Coding Agent 来说太重了。这里用纯 TypeScript 把数据写进 gitignored 目录（代码强制拒绝落盘到 `dist/`、`docs/`、`public/` 或 `content/`），按 `date|page|query` 去重，最新快照覆盖旧行；同时按 Google Search Console 2026 年 12 月 GenAI 接口的特点，把 `ai-overviews`、`ai-mode`、`discover` 隔离进单独表，明确标出 `positionAvailable: false`，绝不替接口编造 `0` 排名。

**第三，实验引擎先把 SRM 卡方检验和版本一致性卡在 CUPED 前面。** 搜索改版有四个错位时间戳（`deployed_at -> crawled_at -> indexed_at -> observed_at`），没重抓重索引前看数据只会制造假阴性；而处理组比例一旦因为 CDN 缓存泄漏歪成 `56.8% / 43.2%`，再漂亮的 CUPED 方差缩减也救不回污染样本。因此 `src/experiments/` 强制先跑协议 SHA-256 冻结校验、Pearson χ² 样本比例检验（`alpha = 0.001`）和版本一致率检查，任一项没过直接锁死 `BlockedBySRM` 并拒绝输出 uplift，同时保留标红的 `hotspot_page` 污染行，不靠静默删数据换显著性。

## 真实页面、标注回归样本与合成遥测的清晰边界

在线 5 视图控制台（`v1.3.0`）把边界划得很清楚，哪些是站上真实数据、哪些是预置示例、哪些会在浏览器里现算，页面上直接写明：

- **Site Audit（真实页面 + 3 组显式标注的 Staging PR 夹具）**：底座直接读取 `liyuk.com` 已公开发布的 **44 个真实双语页面（22 组中英文文章）**和真实的 `public/robots.txt`，再刻意混入 **3 组标有 `Staging PR Fixture` 黄标的回归样本**（缺反向 `en` `hreflang` 回指、68 视觉列超长标题截断、`migrations.csv` 重定向死循环），一共形成 `48` 个扫描 URL。静态巡检引擎真实跑完所有页面，检出 `4` 个 Error、`12` 个 Warning，并直接给出可复制的 `<link rel="alternate">` 或重定向修复片段。
- **Search Performance、AI Crawlers & Citations、Experiments & Drops（捆绑的确定性示例遥测）**：静态托管在 GitHub Pages 上不会偷连真实的 Google Search Console API，也不内置付费大模型 Key。`Search Performance` 里的 `180` 条 12 周查询示例（`19,226` 次点击、`202,517` 次展示、平均 CTR `9.5%`、平均排名 `4.8`）、`AI Crawlers & Citations` 里的 CDN `.jsonl` 访问日志和 AI 引用回放样本，以及 `Experiments & Drops` 里的 `EXP-2026-11A`（`BlockedBySRM`）和 `INC-2026-12-10` 六步掉量排查，全部来自仓库自带的确定性示例夹具，并在右上角标明 `Sample Telemetry`。
- **100% 浏览器本地拖入校验（真实引擎、零上传）**：只要把你自己的原始 HTML、`robots.txt`、`sitemap.xml`、`llms.txt`（仅作 `dist/` 存在性与 canonical 对齐的导航卫生检查，不当成引用开关）、中英文 GSC `Queries.csv` 或 CDN `.jsonl` 访问日志粘贴或拖进页面，底层纯 TypeScript 解析器会直接通过 `File.text()` 在浏览器内存重算所有分桶中位数 CTR、三问可回答性门禁和爬虫策略偏差（比如 `Disallow -> 200` 或 `Allow -> WAF 403/429`），全程不经过任何服务器。

![seo-geo-ledger 的 Search Performance 视图，展示 180 条示例查询的 12 周趋势图、按排名分桶的站内中位数 CTR 基线图与右侧三问可回答性门禁](/images/projects/seo-geo-ledger/ledger-tab.webp)
*Search Performance 视图：不套行业均值，而是先按本站自身排名分桶算出中位数 CTR 基线（例如 Pos 1–3 为 13.4%、Pos 4–7 为 7.8%），再挑出低于一半基线的低 CTR 标题和 Pos 8–20 冲刺词。*

![seo-geo-ledger 的 Experiments & Drops 视图，展示被 SRM 卡方检验阻断的 EXP-2026-11A 红色警戒卡片、四个错位时间戳轨迹与右侧六步流量掉量排查清单](/images/projects/seo-geo-ledger/experiment-timeline.webp)
*Experiments & Drops 视图：左边用四层时间戳和 SRM 门禁拦住分流污染实验，右边在 INC-2026-12-10 掉量排查里保留前两层“已查且无异常”的负向证据，再把根因锁定在第三层漏出的 preview noindex。*

## 为什么不直接把网页贴给 AI 问？

第 5 个视图 `Why Not Just Ask AI?` 正面回答了一个几乎每个工程师都会问的问题：既然现在可以直接把页面或报错丢给 ChatGPT 或 Claude，为什么还要写这么一套确定性审计账本？

答案不是二选一，而是两者分工完全不同：

1. **跨几十上百页的图谱与字节预算，对话模型靠不住。** 检查 48 到 200 个 HTML 页面之间的双向 `hreflang` 回指是否闭合、`migrations.csv` 里有没有两跳链或死循环、或者中文双字节加英文单字节的 `seoTitle` 是不是正好超了 `60` 视觉列（比如 68 列被截断），确定性解析器几毫秒就能扫出精确 URL 和行号，而把整批网页贴进聊天窗口容易漏项或脑补“已通过”。
2. **私有 GSC 日志本地算账，不该传给第三方对话窗口。** 拿 5,000 行 Search Console `Queries.csv` 按 `date|page|query` 去重、算本站各排名段中位数 CTR、过滤掉 `meta keywords` 伪装出来的假覆盖，在浏览器或本机 CLI 里直接算完，既不泄露未公开的流量词表，也不会在算术上漂移。
3. **爬虫日志对账、SRM 卡方检验和 CI 门禁必须能阻断发布。** 把 `robots.txt` 对照 Cloudflare WAF 的 `200 / 403 / 429` 日志，或者在 `χ² = 18.50, p = 1.70e-5` 时用退出码 `1/2` 硬拦下发布和全量推流，这是确定性代码该干的活；等账本输出准确的 JSON 报错或通过只读 `--mcp` 工具把具体问题 URL 递出来之后，再让 Coding Agent 去读上下文、改模板或补 `<link rel="alternate">`，两边才算配合顺手。

## 和现有开源、商业工具的对比

按 2026 年 12 月公开仓库和定价对照过几类常见工具，`seo-geo-ledger` 融合了其中经得起核验的工程做法，同时明确放弃了各自重资产或黑箱的部分：

| 工具 / 产品 | 定位与成本（2026-12） | 这次不直接用它或只借鉴局部的具体约束 |
| --- | --- | --- |
| **Ahrefs Site Audit & Brand Radar** | 商业 SaaS（Brand Radar \$199/月起） | 拥有第三方外链和海量提示词库，但绑定外部索引，无法做构建期 CI 门禁、本地 GSC 隐私账本或声明级证据核验；本工具借鉴了它的严重度分级与 `Found-in`（召回未引）状态 |
| **Screaming Frog SEO Spider** | 桌面爬虫（免费 <=500 URL；\$279/年/人） | 百万级实时抓取和渲染对比极强，但按席位收费且偏桌面交互，不直接作为仓库构建产物门禁，也不包含 GEO 回放和 SRM 实验门禁 |
| **Unlighthouse** | 开源全站 Lighthouse 扫描器（MIT） | 适合测模板级性能与无障碍回归，但依赖无头 Chromium，不查双向 `hreflang`、JSON-LD `@graph`、GSC 台账或 AI 爬虫日志 |
| **geo-seo-claude** | Claude Code GEO 技能包（MIT） | 出提案快，但核心输出是黑箱 `0–100` 总分，公开评测出现过跳过 `robots.txt` 屏蔽页后幻觉报错的情况；本工具只吸收其 `robots.txt` 与 `llms.txt` 导航校验思想 |
| **Elmo / Peec AI** | 开源追踪器（Docker + PG）/ 商业 SaaS（\$95–\$495/月） | Elmo 的原始回答可重算和 MCP 思路很好，但 Docker + Postgres 运行太重；Peec AI 托管方便但事实核查条数受限且日志在云端；本工具坚持零依赖本地优先 |

## 当前状态与明确边界

目前发布为 `v1.3.0`，MIT 开源，Node 24 下通过 `25` 项单元与集成测试、三目标 `tsc --noEmit` 类型检查以及无头 Chromium 全 5 视图交互端到端验证，附带 6 个只读 `--mcp` 工具（`geo_eval_summary`、`geo_robots_check`、`geo_bot_logs_analyze`、`audit_pages_summary`、`ledger_opportunity_summary`、`experiment_gate_check`）。

有三条边界要提前说清：

- **没有内置官方爬虫 IP 库反查**：`geo bot-logs` 会对照 `robots.txt` 和 HTTP 访问日志，但如果日志本身缺少 CDN 或 ASN 校验标记，伪造 User-Agent 的请求仍然需要结合官方 IP 段或反向 DNS 核实。
- **不做消费端网页版 AI 界面的无头爬虫反代**：BYOK 探针走标准模型 API 且强制 `repeat_n >= 3`，需要跟踪网页端特定渲染差异时，仍需把外部合法采集快照导入 `--answers` 离线重放。
- **CLI 与 MCP 严格只读**：故意不提供自动改写正文、修改 `draft` 状态或自动提交平台收录的写入操作，所有修订队列必须由人或独立工作流审阅后改代码。

## 怎么上手用

**30 秒浏览器试跑：** 直接打开[在线 5 视图控制台](https://liyuk.github.io/seo-geo-ledger/?lang=zh)（左下角可切换 `中文 / EN` 与浅色/深色主题），在 `Site Audit` 里点开任一条报错即可复制对应的 HTML 或重定向修复代码。点右上角 **Import Files**，可以直接粘贴或拖入你自己的原始 HTML、`robots.txt`、`sitemap.xml`、`llms.txt`、中英文 GSC `Queries.csv` 或 `.jsonl` 访问日志——全部在浏览器内存完成校验，不上传任何数据；点左下角 **Reset Data** 随时恢复 `liyuk.com` 示例基线。

**本地 CLI 接入构建与台账（需要 Node >= 24）：**

```bash
git clone https://github.com/Liyuk/seo-geo-ledger.git
cd seo-geo-ledger
npm ci
npm run typecheck
npm test

# 1. 构建期页面合同、可选 llms.txt 导航卫生与 301 迁移审计
node ./bin/seo-geo-ledger.mjs audit-pages --dist ./dist --origin https://example.com --migrations ./migrations.csv --json

# 2. 把 GSC Queries.csv 导入 gitignored 的本地台账并生成周报
node ./bin/seo-geo-ledger.mjs ledger ingest --csv ./Queries.csv --date 2026-12-17
node ./bin/seo-geo-ledger.mjs ledger report --dist ./dist --origin https://example.com --out ./.seo-geo-ledger/weekly.md

# 3. 对照 robots.txt 与 CDN 爬虫访问日志，或离线重放 GEO 证据
node ./bin/seo-geo-ledger.mjs geo bot-logs --robots ./dist/robots.txt --logs ./access.jsonl --json
node ./bin/seo-geo-ledger.mjs geo eval --answers ./replay.json --pages ./pages.json --robots ./dist/robots.txt --min-runs 3 --json

# 4. 校验实验 SRM 门禁与六层流量掉量分诊包，或启动只读 MCP 服务
node ./bin/seo-geo-ledger.mjs exp check --spec ./spec.json --observations ./obs.json --events ./events.json --json
node ./bin/seo-geo-ledger.mjs --mcp
```

如果你也在维护静态站点或文档库，与其花时间调一个看不出因果的 `0–100` 可见性分数，不如先拿自己的 `dist/` 和一份 `Queries.csv` 跑一轮合同与分桶基线。遇到新的爬虫规则或 GSC 导出格式差异，欢迎到 [GitHub 仓库](https://github.com/Liyuk/seo-geo-ledger)提 issue 或 PR。

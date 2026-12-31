---
title: "seo-geo-ledger：为什么不直接把网页和报表丢给 AI，而要本地 SEO/GEO 台账"
seoTitle: "开源 SEO 与 GEO 工程台账：seo-geo-ledger"
description: "直接贴给聊天模型会漏掉跨页引用、算不准 60 列标题、还会外传私有词表：用 Node 24 + TypeScript 本地台账收拢页面合同、GSC 信号、SRM 检验与 GEO 证据。"
primaryQuery: "开源 SEO GEO 工程台账"
searchIntent: project
relatedQueries: ["技术 SEO 页面合同检查", "GSC Queries.csv 本地分析", "AI 爬虫 robots.txt 日志对账", "SEO 实验 SRM 检验"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/seo-geo-ledger
websiteUrl: https://liyuk.github.io/seo-geo-ledger/
highlight: "开源 · SEO/GEO 证据台账控制台"
hero:
  src: /images/projects/seo-geo-ledger/hero.webp
  alt: "seo-geo-ledger 的 Site Audit 控制台界面，左侧为 5 视图导航栏，右侧展示 48 个抓取 URL、错误与警告计数卡片及可直接复制的 hreflang 修复片段"
  caption: "Site Audit 主视图：用 44 个真实公开发布页面与 3 组标注的 Staging PR 回归夹具演示静态巡检与修复片段生成。"
draft: false
tags: [seo, technical-seo, ai, observability, reliability, metrics, open-source, typescript]
translationKey: 2026/12/seo-geo-ledger
---

“把网页源码和 GSC 报表直接贴给大模型也能吐出一堆 SEO 建议，为什么还要多维护一套本地工具？”

这是写完[技术 SEO 底盘](/writing/2026/08/seo-technical-system/)和[从 SEO 到 GEO 的证据核验](/writing/2026/08/seo-to-geo-engineering/)之后，我先问自己的问题。如果只看单篇文章的标题顺不顺、有没有漏掉某个小节，直接贴进聊天框确实够用了；我原本跑在博客里的 `audit-seo.mjs` 和 `seo-signals.mjs` 虽然能拦住上线前的元数据事故，却把目录结构和域名写死在当前仓库里，换个静态站就跑不起来。而市面上一批标榜 GEO 的新工具又走向另一个极端：把是否被提到、有没有附链接、引用段落能不能支撑主张揉成一个 `78/100` 的虚荣总分，甚至跳过被 `robots.txt` 屏蔽的页面后照样亮绿灯。

为了把静态页面合同、Search Console 机会台账、AI 爬虫对账和实验分流门禁拆出当前博客、收进同一套可复现账本，我参照平时打开 Ahrefs Site Audit、Google Search Console 和 Screaming Frog 的排查顺序，用 Node 24 与 TypeScript 写了 [seo-geo-ledger](https://github.com/Liyuk/seo-geo-ledger)（`v1.3.0`），并配了一个纯浏览器运行的[五视图控制台](https://liyuk.github.io/seo-geo-ledger/?lang=zh)。

## 五类模型容易猜错或漏算的确定性工作

聊天模型和确定性审计账本不是谁替代谁的关系，而是各自适合管半边。把网页或报表丢进对话框时，模型很擅长给修改措辞提建议，但碰到下面五类需要全量扫描、精确计数、严格去重或卡死门禁的工作，结果很容易飘：

| 检查任务 | 直接把网页和报表丢给 AI | 本地确定性 SEO/GEO 台账 |
| --- | --- | --- |
| **跨页引用与重定向图谱** | 贴进 48 到 200+ 页很容易漏掉缺反向 `hreflang` 的配对页，也容易把 `migrations.csv` 里的两跳链或死循环当成“已配置” | 解析器几毫秒遍历整棵 `dist/` 目录，按 URL 建索引找出所有孤立语言页、失效 canonical 和重定向环，直接生成 `<link rel="alternate">` 修复片段 |
| **60 视觉列标题预算** | 对话模型经常按字符数估算中英混排长度，把中文双字节加英文单字节已经达到 `68` 视觉列的超长标题判成“长度适中” | 按汉字 2 列、ASCII 1 列逐字符累加，卡死 `60` 视觉列红线，把截断风险精确标到对应路由和 `seoTitle` 字段 |
| **私有 GSC 词表与基线** | 把 5,000 行 `Queries.csv` 贴到第三方窗口既外传了未公开的流量词表，也常在去重和按排名算中位数时出现算术漂移 | 在本地或浏览器内存按 `date|page|query` 去重（最新快照覆盖），先算出本站 Pos 1–3（`13.4%`）和 Pos 4–7（`7.8%`）的中位数 CTR 基线，再挑低 CTR 词 |
| **爬虫边界与三态证据** | 询问“AI 为什么没引用我”常跳过 `robots.txt` 屏蔽页直接幻觉通过，或者用一个黑箱 `0–100` 分数掩盖“有链接但主张过时” | 核对 `Disallow -> 200` 与 `Allow -> WAF 403/429`，被拦截目标锁死 `Blocked / Excluded / Unknown`；把存在状态拆出 `Found-in / Cited`，独立核验 `ClaimSupported / Stale` |
| **实验 SRM 检验与 CI 阻断** | 对话里的“建议先别推全”只是一句提醒，管不住一条配置泄漏的 PR 被随手合并上线 | 先核对 SHA-256 冻结协议、四层滞后时间戳和 Pearson `χ²`（`alpha = 0.001`），遇到 `56.8% / 43.2%` 偏斜直接锁死 `BlockedBySRM` 并用退出码 `1/2` 拦停流水线 |

表后面其实还藏着一个数据落盘上的克制选择。做团队后台时大家习惯直接起 Docker 和 PostgreSQL，但对个人静态站、文档仓库和本地 Coding Agent 来说太重了。`seo-geo-ledger` 改用只增不改的本地 JSONL 文件（代码写死路径守卫，拒绝写入 `dist/`、`docs/`、`public/` 或 `content/`，防止把 Search Console 私有查询词意外打包发布出去）；同时对照 Google Search Console 2026 年 12 月 GenAI 接口的口径，把 `ai-overviews`、`ai-mode`、`discover` 单独隔离进分表并明确标注 `positionAvailable: false`，绝不替接口编造 `0` 排名。实验引擎则在做任何 CUPED 方差缩减之前，先把 `deployed_at -> crawled_at -> indexed_at -> observed_at` 四个错位时间戳、版本一致率和卡方检验卡在前面，并且保留标红的 `hotspot_page` 污染行，不靠静默删异常点去换显著性。

## 五视图控制台里哪些是真实巡检，哪些是示例遥测

打开[五视图控制台](https://liyuk.github.io/seo-geo-ledger/?lang=zh)时，页面刻意把“真实巡检”“故意注入的回归夹具”和“预置示例遥测”拆成三种视觉标记写明白，避免把演示数字误读成线上真实流量：

- **Site Audit（真实页面 + 3 组标黄回归夹具）**：底座直接读取 `liyuk.com` 已公开发布的 **44 个真实双语页面（22 组中英文文章）**与真实的 `public/robots.txt`，再刻意混入 **3 组标有 `Staging PR Fixture` 黄标的回归样本**（缺少反向 `en` `hreflang` 回指、超过 `60` 视觉列的 `68` 列超长标题、`migrations.csv` 重定向死循环），一共构成 `48` 个扫描 URL。静态检查器实时扫完这批地址，抓出 `4` 个 Error 与 `12` 个 Warning，点开即可复制对应的 HTML 或重定向修复代码。
- **Search Performance、AI Crawlers & Citations、Experiments & Drops（静态示例遥测）**：托管在 GitHub Pages 上的纯静态页面不会偷连真实的 Google Search Console API，也不内置付费大模型 API Key。`Search Performance` 里的 `180` 条 12 周查询样本（`19,226` 次点击、`202,517` 次展示、平均 CTR `9.5%`、平均排名 `4.8`）、`AI Crawlers & Citations` 里的 CDN `.jsonl` 爬虫日志与 AI 引用回放样本，以及 `Experiments & Drops` 里的 `EXP-2026-11A`（`56.8% / 43.2%`，`χ² = 18.50`，`p = 1.70e-5`，状态锁死 `BlockedBySRM`）和 `INC-2026-12-10` 六层掉量排查，全部来自仓库自带的确定性示例夹具，右上角统一标注 `Sample Telemetry`。
- **Import Files（纯浏览器本地重算）**：只要点击右上角 **Import Files**，把你自己的原始 HTML、`robots.txt`、`sitemap.xml`、`llms.txt`（仅对照 `dist/` 与 canonical 做导航卫生校验，不当作引用开关）、中英文 GSC `Queries.csv` 或 CDN `.jsonl` 访问日志贴进去，底层的纯 TypeScript 解析器（`src/ledger/gsc-core.ts`、`src/audit/llms-core.ts`、`src/geo/robots.ts`、`src/geo/bot-logs.ts`）会直接通过 `File.text()` 在浏览器内存重算分桶基线、三问可回答性门禁和爬虫策略偏差，全程不上传任何文件。

![seo-geo-ledger 的 Search Performance 视图，展示 180 条示例查询的 12 周趋势图、按排名分桶的站内中位数 CTR 基线图与右侧三问可回答性门禁](/images/projects/seo-geo-ledger/ledger-tab.webp)
*Search Performance 视图：不套用行业平均 CTR，而是先按本站自身排名分桶算出中位数基线（Pos 1–3 为 13.4%、Pos 4–7 为 7.8%），再圈出低于一半基线的低点击标题和 Pos 8–20 冲刺词。*

![seo-geo-ledger 的 Experiments & Drops 视图，展示被 SRM 卡方检验阻断的 EXP-2026-11A 红色警戒卡片、四个错位时间戳轨迹与右侧六步流量掉量排查清单](/images/projects/seo-geo-ledger/experiment-timeline.webp)
*Experiments & Drops 视图：左边在重抓重索引完成前拦住分流污染实验，右边在 INC-2026-12-10 掉量排查里保留前两层“已查且无异常”的负向证据，再把根因锁定在第三层漏出的 preview `noindex`。*

2026 年 12 月我对照过几类常见的商业与开源工具，它们各有用武之地，只是卡在和静态站工程流水线不同的位置上。**Ahrefs Site Audit & Brand Radar**（Brand Radar 起价 `$199/月`）拥有外部反向链接库和海量提示词追踪，但我没办法把它塞进 PR 合并前的本地 CI 门禁里，也没法用它跑私有 GSC 词表或声明级证据核验；`seo-geo-ledger` 借鉴的是它的严重度分级和 `Found-in`（召回未引）状态。**Screaming Frog**（`500` URL 内免费，商业许可 `$279/年/人`）在桌面端做百万级实时抓取和渲染对照无可替代，但按席位收费的桌面 GUI 并不顺手接进代码仓库的构建产物校验和实验分流门禁。开源阵营里，**Elmo** 把原始回答可重算和 MCP 接口做得很扎实，不过 Docker 加 PostgreSQL 的运行栈对静态博客太重；而托管的 **Peec AI**（`$95–$495/月`）虽然省了部署，但自助事实核查条数受限且日志留在云端。对于只需要在仓库里守住页面合同、私有日志和实验纪律的个人或小团队来说，把这几环留在本地是最轻的选择。

## 放进构建流水线，而不是再多看一个后台

我不希望这套工具最后变成又一个需要每天点开看的监控面板。更顺手的用法是让确定性代码在 CI 和本地先抓出精确到 URL、字段和行号的报错，再用退出码拦住异常发布；等账本输出结构化 JSON，或者通过 6 个只读 `--mcp` 工具（`geo_eval_summary`、`geo_robots_check`、`geo_bot_logs_analyze`、`audit_pages_summary`、`ledger_opportunity_summary`、`experiment_gate_check`）把故障上下文递给 Coding Agent 之后，让 AI 去读模板、改 `<link rel="alternate">` 或修重定向规则——算账归确定性代码，改代码归语言模型。

如果你只想先拿手里的真实文件跑一轮校验，可以直接在[五视图控制台](https://liyuk.github.io/seo-geo-ledger/?lang=zh)点右上角 **Import Files** 拖入 `Queries.csv`、`robots.txt` 或构建产物 HTML（左下角 **Reset Data** 随时恢复 `liyuk.com` 基线）；要把审计与台账放进本地仓库或 CI（要求 Node `>= 24`），命令如下：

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

`v1.3.0` 目前以 MIT 协议开源，Node 24 下 25 项单元与集成测试、三目标 `tsc --noEmit` 类型检查以及无头 Chromium 全 5 视图交互端到端验证均已通过。使用前需要明确四条边界：第一，纯静态托管的线上控制台不会从浏览器直连 Google Search Console API，也不接入任何付费大模型接口；第二，`geo bot-logs` 只对照 `robots.txt` 与访问日志，不内置官方爬虫 IP 库反查——遇到伪造 User-Agent 的请求，仍要靠上游 CDN 或 ASN 验证标记；第三，CLI 不做消费端网页版 AI 界面的无头爬虫反代，BYOK 探针只走标准 API（强制 `repeat_n >= 3`），网页端渲染快照需合规采集后通过 `--answers` 离线重放；第四，CLI 与 MCP 严格只读，绝不自动改写正文、修改 `draft` 状态或代提交平台收录。源码、测试夹具和 MCP 配置说明都在 [seo-geo-ledger 仓库](https://github.com/Liyuk/seo-geo-ledger)里，遇到新的爬虫规则或 GSC 导出差异欢迎提 issue。

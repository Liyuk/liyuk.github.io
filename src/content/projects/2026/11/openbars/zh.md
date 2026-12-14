---
title: openbars：给量化研究用的本地行情数据层
seoTitle: openbars 免费行情数据工具
description: openbars 在本地采集美股、加密、A 股和港股日线，留存各源原始 K 线并生成带时效和质量标记的规范数据，可通过本地 API、Python、DuckDB 或 Parquet 供回测和选股读取。
primaryQuery: 免费股票历史行情数据
searchIntent: project
relatedQueries:
  - 本地股票历史行情数据库
  - 股票代码复用和历史行情
  - 回测用免费行情数据
createdAt: 2026-11-14
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/openbars
draft: false
tags: [open-source, python, data, time-series]
translationKey: 2026/11/openbars
highlight: "开源 · 本地量化行情层"
hero:
  src: /images/projects/openbars/dashboard-preview.webp
  alt: "OpenBars Dashboard 预览：按市场展示最近 session、数据新鲜度、K 线覆盖和质量标记，使用仓库内的合成样例数据。"
  caption: "OpenBars 静态演示界面，使用仓库内置的 TEST* 合成数据。"
---

最开始做量化回测和选股系统时，我把数据采集、策略和因子放在同一个项目里。后来发现，公开渠道的日线已经够跑不少回测，真正费时间的是数据拿回来之后：来源之间价格对不上、股票代码换过主人、拆股后历史价格没对齐、每日更新漏了交易日。

这些问题会影响所有策略。我花了差不多两个月，把行情获取、校对和清洗从量化系统里拆出来，做成了 [openbars](https://github.com/Liyuk/openbars)。它在本地聚合有免费额度的数据源，保存原始 K 线和整理后的结果，供回测和选股项目重复使用。

## 数据从 provider 到本地 K 线

目前发布版本为 v0.1.0，项目仍处于 pre-alpha。日线采集已覆盖美股、加密、A 股和港股：美股接入 Massive、Alpaca、yfinance；加密接 Binance 和 Coinbase；A 股可选 BaoStock、AKShare 或 Tushare，一次启用一个主源；港股以 yfinance 为主，AKShare 佐证适配器尚未接入 CLI。美股小时线可采集到 raw 层，Twelve Data 只提供小时线。你在配置里选择市场和数据源，填入所需账号或 key；`plan` 会根据来源覆盖和额度列出任务，`run` 再执行。

抓回来之后，openbars 先按 provider 原样保存行情和请求记录，再用稳定的 instrument_id 和带日期范围的代码映射来识别证券，用交易日历区分休市日和真正的数据缺口。同一天如果有多份报价，就按来源优先级、字段能力和容差做对账，选出 canonical 日线，同时记下数据来源、选取原因和质量状态。

```mermaid
flowchart LR
  A["Free market-data providers"] --> B["Quota-aware collection"]
  B --> C["Raw bars and fetch records"]
  C --> D["Identity and calendar normalization"]
  D --> E["Source reconciliation"]
  E --> F["Canonical bars"]
  F --> G["Parquet and DuckDB"]
  G --> H["Python reader or local API"]
  G --> I["DuckDB, pandas, polars, or Parquet"]
```

各 provider 的原始行情分别存入 Parquet，清洗对齐后的数据写到 canonical 规范层；DuckDB 提供查询视图，SQLite 保存任务、断点和配额状态。读取时可以从本地 `openbars serve` 提供的 `/api/v1` 取 JSON，也可以用 Python 的 BarReader、DuckDB SQL，或直接读 Parquet（pandas、polars 都能处理）。`/api/v1/bars` 可选 canonical 或指定 provider 的 raw 数据，`/api/v1/flags` 和 `/api/v1/quota` 分别读取质量标记与额度快照。这样既能用统一序列回测，也能回看某个来源原始交付了什么。

新版界面包括 Dashboard、Chart、Flags 和 Data sources：看覆盖与配额、查看 K 线、筛质量标记，也能按 provider 检查来源说明。截图来自 GitHub Pages 静态演示，使用仓库中的 TEST* 合成数据；本地运行 `openbars serve` 后，同一套只读页面会显示你自己已经采集的数据。

![OpenBars Dashboard 预览：按市场展示最近 session、数据新鲜度、K 线覆盖和质量标记；数据为合成样例](/images/projects/openbars/dashboard-preview.webp)
*Dashboard 预览使用仓库里的 TEST* 合成数据。*

![OpenBars Data sources 预览：展示不同市场的数据最终可用时间，以及 provider 的访问方式和限制](/images/projects/openbars/data-sources-preview.webp)
*Data sources 页中的时间是程序用于标记 provisional 与 final 的规则，具体数据由所选 provider 提供。*

页面按市场显示 provisional/final 阶段：美股到次日 00:00 ET、加密到次日 00:30 UTC、A 股和港股到各自收市后 30 分钟转为 final。代码里已核实 Massive 全市场日线次日 00:00 ET 可取，Alpaca SIP 当日请求截止到当前时间前 16 分钟；其他 provider 按各自接口尽力采集。`freshness` 描述数据时效，`available_at` 标记最早研究时间；`quality flags` 则记录来源分歧、尖峰、缺量、停牌或涨跌停等情况。每天采集后，Dashboard 可以用来检查进度，Flags 页集中查看需要复核的 K 线。

Massive 返回 `DELAYED` 时，OpenBars 会将其标为 `data_not_ready`，不消耗普通失败的重试次数。默认从美东次日 00:15 起每 45 分钟重试，最多 4 次、等待不超过 3.5 小时；`run --until-idle` 等待重试，`--no-wait` 立即退出，由下次定时任务接续。重启后仍按任务记录计算窗口。回补规划会跳过已有未结束任务；相同 K 线重复写入不增加 canonical 版本，运行统计也会按 session 和证券去重。

## 几个设计取舍

**本地优先，不做托管。** 数据目录归使用者，各数据源的 key 自备，openbars 不运营服务器、账号或 API，也不分发行情数据；数据受各 provider 条款约束。代价是每个人都要自己申请 key、自己排定时任务，好处是数据和密钥不用交给任何第三方。

**原始层和规范层都留着。** 只保留一份清洗后的结果，出问题时就没法回头看某个来源原始交付了什么。所以各 provider 的原始 K 线按 Parquet 分片原样追加、不可变，规范层是在此之上选出来的结果；写入用临时文件加原子替换，同键后写者胜，DuckDB 里只有视图，随时可以删掉重建。价格和成交量用定点小数存，不经过二进制浮点。

**整根选 K 线，不拼字段，也不插值。** 每个交易日每个品种，按市场自己的策略从某个来源选一根完整的 K 线，不把一家的价格和另一家的成交量拼在一起；加密按交易所分开保存，绝不合并。缺失的交易日就是缺失，不补；看起来可疑的 K 线只做标记，不删除。这样回测用到的每一根都能追到来源。

**时效、质量、完整性分开说。** `freshness` 只说这根是临时的还是正式的，质量问题由 `flags` 和 `quality_status` 表达，看板上的覆盖只是观察到的覆盖，三者互不替代。

## 三类数据问题怎么处理

**股票代码会被复用。** 公司退市后，同一个 ticker 可能落到另一家公司头上，不同 provider 对代码的记录也不完全一致。openbars 给每只证券分配稳定 ID，并记录每条代码映射的有效日期。查历史行情时按日期解析代码，所以同一个代码前后两家公司的 K 线不会混在一起。

**缺数要对着交易日历看。** 周末和节假日不算缺口，某个交易日少了一根 bar 才是。openbars 按各市场的交易日历计算预期 K 线并安排回补；A 股停牌会保留原始记录，但不会写成一根虚构的 canonical K 线，同时标记停牌、涨停或跌停状态。

**拆股和分红会改变历史口径。** 系统保存公司行动和抓取时间，拆股后能找到需要重抓的旧区间；读取时可按指定日期派生拆股或分红复权，A 股还支持查询时计算前复权、后复权。多源对账按市场自己的策略选出整根 K 线，不把不同来源的价格和成交量拼在一起；冲突会留下记录和标记，回测时能查到来源、备用源填补、尖峰或缺量情况。

最近的代码增加了 R1–R4 修复规则：识别未知证券类型、关闭过期占位映射、规划重复证券合并，以及检查孤立的一日尖峰。规则先生成 plan，默认预览；切到 apply 后也受变更上限约束，修复过程有记录可查。

## 和现有工具、付费数据怎么选

yfinance 适合单次下载；我需要的是把多个来源的历史数据放在一起反复核对，并让回测项目共用。OpenBB 提供更广的 provider 接口和 Python/API 调用方式，数据与额度仍由各 provider 提供，见 [OpenBB 文档](https://docs.openbb.co/odp/python/extensions/providers)。openbars 则负责本地持续采集、留存原始数据并对账，生成可追溯的 canonical 序列；它也接入了 [yfinance](https://github.com/ranaroussi/yfinance)。

免费档足够做回测和日常的日线研究，差别主要在请求频率、历史长度和时效。Massive Basic 免费，包含美股 EOD、每分钟 5 次请求和约两年历史，付费档在此基础上增加历史和延迟数据、实时数据；Alpaca 免费档提供 IEX 实时行情，通过 API 取到的数据延迟 15 分钟，付费档覆盖所有美国交易所。两者适合先从美股日线开始，按历史长度和时效再升级。套餐和价格会变，以 [Massive](https://massive.com/pricing?product=stocks) 与 [Alpaca](https://alpaca.markets/data) 的定价页为准。

A 股目前可选 BaoStock、AKShare 和 Tushare：前两者无需 token，Tushare 的约 120 积分档提供未复权日线，通常在交易日 15 到 17 点更新；财务、复权、分钟数据需要另外的积分或权限。港股日线使用 yfinance，AKShare 可提供佐证；加密日线来自 Binance 或 Coinbase，各交易所序列分开保存。各 provider 的粒度、历史范围、额度和使用条款整理在 [OpenBars 数据源说明](https://github.com/Liyuk/openbars/blob/main/DATA_SOURCES.zh-CN.md)。

付费计划提供更高额度、更长历史或实时覆盖。商业使用要看 provider 自己的授权条款，个人计划和商业计划授权不同，见 [Massive Business](https://massive.com/business)。openbars 以 Apache-2.0 开源，只负责采集和整理，行情需用自己的 provider 账号获取。

## 现在做到哪一步，不做什么

目前是 v0.1.0，pre-alpha，API 随时可能变化。日线可以跑通美股、加密、A 股和港股；美股小时线可以采集到 raw 层；港股的 AKShare 佐证适配器还没接进 CLI；其他非日线粒度仍在路线图里。没有验证过的数据源只能尽力而为，不做承诺。

它不是交易终端、下单系统，不处理逐笔和实时行情，也不是回测框架，回测由读取这份数据的其他项目来做。`openbars serve` 是本机只读界面，默认只绑回环地址，不抓取也不写库；绑到非回环地址需要显式确认，而且没有内置鉴权和 TLS，要对外暴露得自己做网络隔离或反向代理。

## 我怎么用它

用 `openbars init` 生成配置，再用 `openbars plan` 预览任务和请求预算；`run` 采集，`backfill` 补历史，`status` 看任务和 checkpoint，`verify` 输出各市场的覆盖与数据一致性报告。将 `run` 放进 cron、systemd timer 或 macOS LaunchAgent，就能按市场的 final 时间安排每日更新。读取可选 `openbars serve` 的本机只读界面与 `/api/v1` JSON API，也可以用 Python BarReader、DuckDB、pandas、polars 或直接读取 Parquet。

每次 `run` 或 `backfill` 结束，OpenBars 都会在 `_status/` 留下本次、最近一次运行和各市场 session 的结果，`openbars status --json` 可输出最近一轮；要接自己的通知或自动化，可以配置 webhook，状态 JSON 会带 HMAC-SHA256 签名发送，投递结果也会写回状态文档。

我会用它做多市场日线回测、策略筛选和选股条件验证。做因子时，再把财务、公告或宏观数据接到同一套研究流程里。项目用统一代码处理来源选择、证券身份、交易日历、复权和质量标记，行情则留在自己的机器上。

把数据层拆出来之后，策略能复用同一份经过校验、可追溯来源的行情。

## 欢迎一起做

openbars 目前由我维护。欢迎带着真实行情案例提 issue，也欢迎补充 provider、测试和文档；直接去 [GitHub 仓库](https://github.com/Liyuk/openbars)开 issue 或 PR 就行。

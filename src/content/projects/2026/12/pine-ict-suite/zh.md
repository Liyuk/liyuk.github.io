---
title: "pine-ict-suite：5 指标解耦的 ICT/SMC Pine Script v6 套件"
seoTitle: "pine-ict-suite：5 指标解耦 ICT/SMC Pine Script v6 套件"
description: "基于 Pine Script v6 的 5 指标解耦式 ICT/SMC TradingView 标注套件：收盘确认与高周期 [1] 防重绘状态机、ATR 跨市场归一化、交互式网页 Demo 与双语 Wiki。"
primaryQuery: "ICT SMC Pine Script v6 防重绘指标套件"
searchIntent: project
relatedQueries: ["TradingView ICT 订单块 流动性 指标", "Pine Script v6 500 对象限制 解耦", "Stop Hunt Turtle Soup 状态机", "SMC 多周期无重绘实现"]
createdAt: 2026-12-24
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/pine-ict-suite
websiteUrl: https://liyuk.github.io/pine-ict-suite/
draft: false
tags: [open-source, engineering, systems-design, algorithms, data, risk-management]
translationKey: 2026/12/pine-ict-suite
highlight: "开源 · 交互式 Demo"
hero:
  src: /images/projects/pine-ict-suite/hero-zh.webp
  alt: "pine-ict-suite 交互式在线 Demo 截图，展示黄金（GC=F）日线 365 根 K 线上叠加的 BOS、CHoCH、TS/SH、OB、RTO、OTE、AMD 与多周期关键位标注。"
  caption: "v1.0.0 在线 Demo 实拍（黄金 GC=F 日线 365 根快照，TradingView lightweight-charts 驱动）。"
takeaways:
  - "把 ICT/SMC 全盘面标注拆成 5 个独立的 Pine Script v6 指标，每个脚本独享 500 线/框/标签额度，避免单脚本撞上限和 100+ 参数堆积。"
  - "所有结构、订单块、止损猎杀与 AMD 阶段转换都只在 barstate.isconfirmed 收盘后落盘，高周期数据统一用 [1] 偏移配合 lookahead_on 防止重绘。"
  - "用 ATR(14) 比例替代原书的外汇固定点数，并拆开全周期独立 AMD 与仅限 ≤1H 的日内时段箱体，方便外汇、黄金、加密与美股指期货复用。"
  - "内置基于 TradingView lightweight-charts 的网页交互 Demo（365 根真实历史 K 线快照），不打开 TradingView 也能逐个开关模块查看标注效果。"
---

[GitHub 仓库](https://github.com/Liyuk/pine-ict-suite) · [交互式在线 Demo](https://liyuk.github.io/pine-ict-suite/zh/demo/) · [双语在线 Wiki](https://liyuk.github.io/pine-ict-suite/zh/) · [v1.0.0 发布说明](https://github.com/Liyuk/pine-ict-suite/releases/tag/v1.0.0)

把 ICT / SMC（Inner Circle Trader / Smart Money Concepts）的一整套价格行为概念——市场结构、订单块、流动性、止损猎杀、AMD、时段箱体和跨品种背离——放进 TradingView 看盘时，最先撞上的通常不是“概念不够多”，而是图面失控、参数堆成墙，以及最致命的**盘中重绘**：未收盘时画出来的突破标签，等 K 线收完又缩回去了。

[pine-ict-suite](https://github.com/Liyuk/pine-ict-suite) 就是为了把这套标注规则变成可检查、可复盘、不会事后改口的 Pine Script v6 工具而写的。它的思想骨架蒸馏自 *Market Structure And Powerful Setups: Forex Market Price Action*（WADE_FX_SETUPS，153 页），但在落地时按 TradingView 的运行时约束和跨市场习惯做了重写：不追求“一个脚本包打天下”，而是拆成 **5 个职责独立、口径统一、严格收盘确认的叠加式指标**。

## 为什么不写成一个大而全的脚本

做 TradingView 指标时，面前通常有三条路：

1. **单脚本全量集成**：安装一次就能打开全部功能，但 Pine Script 单个脚本默认受 `500` 条线、`500` 个框和 `500` 个标签的对象上限约束。结构线、历史 OB（Order Block）、EQH/EQL、时段箱体、止损猎杀和 HTF 投射全挤在一起，几百根 K 线之后就会互相挤掉旧对象，设置面板也会膨胀到上百个输入框，在 4H 图上开启 intrabar 运算还容易超时。
2. **直接套用现成通用指标（如 LuxAlgo SMC）**：上手最快，但命名与状态机口径和原书的 `SMS`（失败摆动）、双口径 `SH`（Stop Hunt）、`50% / OTE`、`LRB / LRS` 以及 `AMD` 组合对不上，遇到需要调整过滤条件或核对确认时机时很难改到点子上。
3. **5 指标解耦套件（当前方案）**：每个模块独立编译、各自独享 `500 / 500 / 500` 对象额度，按周期和交易风格按需挂载。

这个选型也有明确代价：如果用户希望在同一张图里同时挂载全部 5 个脚本，就需要 **TradingView Essential 及以上套餐**（单图支持 `≥5` 个指标）。但换回来的是更清爽的参数面板、更可控的垃圾回收（GC）边界，以及日内和波段看盘时可以自由开关组合。

```mermaid
flowchart LR
    A["Market Bars + HTF [1] (Closed Only)"] --> B["01 Structure, OB, RTO & OTE"]
    A --> C["02 Liquidity, Key Levels & Stop Hunt"]
    A --> D["03 Standalone AMD (All TF)"]
    A --> E["04 SMT Divergence (Pair Symbol)"]
    A --> F["05 Sessions & Killzones (<= 1H)"]
    B --> G["barstate.isconfirmed State Machines"]
    C --> G
    D --> G
    E --> G
    F --> G
    G --> H["TradingView Chart (500 Objects per Script)"]
    G -. "JS Mirror of v1.0.0 Logic" .-> I["Static Demo (lightweight-charts, 365 Bars)"]
```

## 五个模块怎么分工

最初的技术方案是 4 个指标，到 `v1.0.0` 发布时把原先捆绑在一起的 AMD 和时段箱体拆开了，形成现在 5 个职责互不重叠的模块：

| 模块 | 源码文件 | 适用周期 | 状态面板位置 | 负责标注什么 |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `indicators/01_ICT_Structure_OB_OTE.pine` | 全周期常驻 | 右上角 | `BOS/CHoCH`（或 `BMS`）、`SMS` 失败摆动、OB、`RTO`、`OTE`、`LRB/LRS` 与 HTF 方向/OB 投射 |
| **02** | `indicators/02_ICT_Liquidity_SH.pine` | 全周期常驻 | 右下角（雷达） | `PDH/PDL`、`PWH/PWL`、`PMH/PML`、`D.O`、`EQH/EQL`、`BSL/SSL` 与两阶段 Stop Hunt |
| **03** | `indicators/03_ICT_AMD.pine` | 全周期通用 | 右下角 | 脱离亚盘时钟的 `A → M → D✓` 三阶段状态机 |
| **04** | `indicators/04_ICT_SMT_Divergence.pine` | 全周期按需 | 左下角 | 主图与相关标的的摆动高低点背离（含正/负相关防误配提醒） |
| **05** | `indicators/05_ICT_Sessions.pine` | 仅 `≤1H` | 顶部居中（默认关） | 亚洲盘、伦敦开盘、纽约开盘时段箱体与边界延伸 |

## 核心原理与四处关键改造

把纸面教材里的示意图翻译成能长期挂在图上的代码，最容易出问题的地方往往是“规则太松满屏噪音”和“跨周期偷看未来数据”。下面四处改造是这套套件和简单概念复刻最大的区别。

### 1. 防重绘：收盘确认与高周期 `[1]` 偏移

所有核心状态转换都包在 `barstate.isconfirmed` 里，未收盘的实时 K 线最多显示淡色的临时提示（例如 `BMS (Live)`），收盘没越过结构位就自动消失，不会把事后确认伪装成当时已知。

跨周期读取（如 `PDH/PDL`、`PWH/PWL`、`PMH/PML` 以及 `01` 的 HTF 状态）统一使用已完成的前一根高周期 K 线 `[1]` 配合 `barmerge.lookahead_on`：

```pine
[pdh, pdl] = request.security(syminfo.tickerid, "D", [high[1], low[1]], gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_on)
[pwh, pwl] = request.security(syminfo.tickerid, "W", [high[1], low[1]], gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_on)
[pmh, pml] = request.security(syminfo.tickerid, "M", [high[1], low[1]], gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_on)
```

需要区分两件事：**摆动点确认**和 **BMS 突破确认**是分开的。用于比较的摆动高低点必须等右侧确认 K 线收完才算数，这个延迟发生在摆动点形成阶段；一旦摆动点确立，后续价格收盘越过它的那根 K 线就会立刻落盘标注 `BMS/BOS`，不再额外多等一根回撤 K 线。

### 2. 订单块过滤、精炼与 Pending OB

原书把订单块定义为“触发突破推进之前最后一根反向 K 线”，如果照字面画图，震荡市里会冒出大量毫无力道的假框。`01` 在这里加了三层工程处理：

- **位移/FVG 硬过滤（`requireDispOb`）**：默认要求推进段出现 `≥ 1.1×ATR` 的实体推进或 FVG 缺口，滤掉软绵绵的突破前 K 线。想对照原书纯几何口径时可以手动关掉。
- **超大 OB 自动精炼（`refineLargeOb`）**：遇到宽幅震荡柱（宽度 `> 1.5×ATR`），自动取近端 50% 作为更紧凑的关注区间；区间口径默认 `Body Only`，同时也保留了原书的 `Open to Extreme` 与 `Full Candle`。
- **前瞻 Pending OB 与生命周期回收**：在尚未完成 BOS、但已出现 `≥ 1.1×ATR` 位移时先画虚线 `OB? [Pending]`，突破后自动转正；已确认 OB 按 `Fresh → RTO → Inval` 流转，默认每侧最多保留 `1` 个活跃框，超过 `20×ATR` 距离或 `250` 根 K 线年龄就自动回收，避免旧框把图面填满。

### 3. ATR 归一化与两阶段 Stop Hunt 引擎

原书很多经验值都是外汇固定点数（比如亚盘 20–40 pips、扫损 5–20 pips），换到黄金、`BTCUSDT` 或纳指期货上立刻失效。`02` 把容差和最小扫损距离全部改成 `ATR(14)` 比例（如 EQH/EQL 容差 `0.15×ATR`、最小扫损 `0.10×ATR`），不同波动率品种切过去可以直接用。

同时 `02` 用 `autoHtfLayers` 自动按图表周期裁剪关键位：低于 `1H` 时不画 `PWH/PWL`（`chartSec >= 3600` 才显示），低于 `4H` 时不画 `PMH/PML`（`chartSec >= 14400` 才显示），防止 15m 日内图被周线、月线撑变形。

Stop Hunt 引擎则把原书里分散在两处的口径合成了一个两阶段状态机：价格扫过关键流动性位后，如果在 `reclaimBars`（默认 `3` 根）窗口内收回内侧，并通过影线占比（`≥ 35%`）或放量（`≥ 20-SMA`）过滤，先标 **Stage 1** 快速收回 `TS▲ / TS▼`（Turtle Soup）；如果随后在观察窗口内打出反向内部结构突破，升级为 **Stage 2** `SH + iBMS`，并按 `showShSlRef` 在扫损极值处自动画一条 `SH SL` 参考线，被打穿后自动清除。

### 4. AMD 周期解耦与 SMT 跨品种背离

很多现成脚本把 AMD 死死绑在亚盘/伦敦盘时钟上，导致 4H 波段或 7×24 加密市场很难用。原书其实明确写过 A 阶段不一定发生在亚盘，所以 `v1.0.0` 把 `03_ICT_AMD.pine` 彻底拆了出来，在 4H、1H、15m、5m 上都能独立跑“紧致盘整 `A` → 扫边界 `M` → 反向突破 `D✓`”；`05_ICT_Sessions.pine` 则内置 `timeframe <= 1H` 守卫，专心画日内时段箱体，切到高周期自动隐藏。

`04_ICT_SMT_Divergence.pine` 则是原书未系统展开、但实盘常用的跨品种补充模块。除了对齐摆动高低点比较背离外，它还加了一个小防呆：如果主图拿黄金或欧系货币去对比美元指数 `TVC:DXY`，却忘了把相关性方向切成 `Inverse`，左下角面板会弹出橙色 `OK (Check Inverse!)` 提示。

## 怎么上手使用

### 1. 导入 TradingView 与挂载组合

打开 TradingView 的 **Pine Editor**，依次新建 5 个脚本，分别粘贴 [`indicators/`](https://github.com/Liyuk/pine-ict-suite/tree/main/indicators) 下的 `.pine` 源码（或直接从 [v1.0.0 Release](https://github.com/Liyuk/pine-ict-suite/releases/tag/v1.0.0) 下载），保存并 **Add to chart**。建议存成 **Chart Indicator Template**：

- **4H / 日线看大方向**：挂载 `01 + 02 + 03`（按需加 `04`），不开 `05`。
- **15m / 5m 日内找入场**：挂载 `01 + 02 + 03 + 05`（按需加 `04`），`01` 会自动投射 `1H/4H` 方向与最近 HTF OB。

> **一个小避坑提示**：`02` 的流动性雷达面板和 `03` 的 AMD 状态面板默认都在右下角（`bottom_right`）。同时打开时，在其中任意一个脚本设置里关掉状态面板开关即可避免重叠。

### 2. 常见品种参数速查

- **外汇（EURUSD / GBPUSD）**：基本保持默认即可（`05` 默认 `GMT+2` 对应原书时段，`04` 默认对比 `FX:GBPUSD`）。
- **黄金（XAUUSD）**：`04` 对比标的改成 `OANDA:XAGUSD`（`Positive`）或 `TVC:DXY`（`Inverse`）。
- **加密货币（BTCUSDT 永续）**：`04` 对比标的改成 `BYBIT:ETHUSDT.P` 或 `BINANCE:ETHUSDT`（`Positive`）；波动剧烈时把 `01` 的 `Max Active OBs per Side` 保持为 `1`。
- **美股指期货（NQ1!）**：`04` 对比标的改成 `CME_MINI:ES1!`（`Positive`）；`05` 时区可调成 `America/New_York`，把 NYO 窗口设为 `0930-1130`。

### 3. 免开 TradingView 的交互式网页 Demo

因为 Pine Script v6 运行时只能在 TradingView 云端执行，没法直接嵌进静态网页，仓库用 TradingView 开源的 **`lightweight-charts`** 配合纯 JavaScript 忠实复刻了 `v1.0.0` 核心算法，搭载 365 根真实历史 K 线快照（黄金 `GC=F` 日线、`BTC/USDT` 4H、`BTC/USDT` 15m）做成 [在线 Demo](https://liyuk.github.io/pine-ict-suite/zh/demo/)，支持缩放拖拽和单独开关 `01–05` 模块，用来先看清每个标签是怎么画出来的很方便。

## 当前状态与边界

- **验证进度**：`v1.0.0` 已通过本地静态检查、防重绘结构核对与网页 Demo 复刻；TradingView 云端编译与 Bar Replay 实盘回放验收待完成（`pending_verification`，见仓库 [实盘验收清单](https://github.com/Liyuk/pine-ict-suite/blob/main/docs/guides/verification-checklist.zh.md)）。
- **适用边界**：套件只对公开 OHLCV 价格结构与波动率做可视化标注，不读取真实订单簿、仓位或实际止损分布，也不接入经济日历或自动下单；默认 `ATR` 倍数与确认窗口是用来降噪的工程起点，不是投资建议。
- **免 TradingView 槽位试跑**：如果手头没有多余的 TradingView 指标槽位，也可以在 [Sidechair](https://sidechair.trading/?ref=cr-kun-li-e3acfa) 的浏览器 Pine 编辑器里直接粘贴试跑这些 v6 脚本*（Partner 推广链接：通过该链接订阅可能会为作者带来分成，不会增加你的额外费用）*。

## 参考文献

1. WADE_FX_SETUPS. *Market Structure And Powerful Setups: Forex Market Price Action*（全书 153 页，第三方版权材料，未随仓库分发）。
2. `pine-ict-suite`：[原书理论蒸馏与个人理解调整](https://github.com/Liyuk/pine-ict-suite/blob/main/docs/theory/source-book-and-adaptations.zh.md)（逐章对照与量化改造清单）。
3. TradingView Pine Script v6 文档：[Other timeframes and data（多周期与防重绘）](https://www.tradingview.com/pine-script-docs/faq/other-data-and-timeframes/)。
4. TradingView Pine Script v6 文档：[Sessions（时段与时区）](https://www.tradingview.com/pine-script-docs/concepts/sessions/)。
5. TradingView Pine Script v6 文档：[Lines and boxes（对象数量上限）](https://www.tradingview.com/pine-script-docs/visuals/lines-and-boxes/)。

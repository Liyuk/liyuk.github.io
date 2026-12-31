---
title: "pine-ict-suite: Modular 5-Indicator ICT/SMC Suite in Pine Script v6"
seoTitle: "pine-ict-suite: 5-Indicator ICT/SMC Pine Script v6 Suite"
description: "A modular 5-indicator ICT/SMC suite for TradingView in Pine Script v6: bar-close state machines, [1] HTF anti-repainting, ATR normalization, live web demo, and bilingual Wiki."
primaryQuery: "ICT SMC Pine Script v6 non-repainting indicators"
searchIntent: project
relatedQueries: ["TradingView ICT order block liquidity suite", "Pine Script v6 500 object limit modular", "Stop Hunt Turtle Soup state machine", "Multi-timeframe non-repainting SMC Pine"]
createdAt: 2026-12-24
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/pine-ict-suite
websiteUrl: https://liyuk.github.io/pine-ict-suite/
draft: false
tags: [open-source, engineering, systems-design, algorithms, data, risk-management]
translationKey: 2026/12/pine-ict-suite
highlight: "Open source · Interactive Demo"
hero:
  src: /images/projects/pine-ict-suite/hero.webp
  alt: "Interactive web demo of pine-ict-suite showing BOS, CHoCH, TS/SH, OB, RTO, OTE, AMD, and multi-timeframe key levels overlaid on 365 daily bars of Gold (GC=F)."
  caption: "v1.0.0 interactive demo snapshot (365 daily bars of GC=F rendered with TradingView lightweight-charts)."
takeaways:
  - "Splits ICT/SMC charting into 5 independent Pine Script v6 indicators so each script gets its own 500 line/box/label quota instead of hitting limits inside one monolith."
  - "Commits structure, order block, stop hunt, and AMD transitions only on barstate.isconfirmed, and pulls higher-timeframe values with [1] offset plus lookahead_on to prevent repainting."
  - "Replaces fixed forex pip rules with ATR(14) ratios and decouples all-timeframe AMD from intraday-only (<=1H) session boxes for reuse across FX, gold, crypto, and index futures."
  - "Ships a browser-based interactive demo powered by TradingView lightweight-charts over 365 real historical bars so you can toggle modules 01–05 without opening TradingView."
---

[GitHub Repo](https://github.com/Liyuk/pine-ict-suite) · [Interactive Web Demo](https://liyuk.github.io/pine-ict-suite/demo/) · [Bilingual Wiki](https://liyuk.github.io/pine-ict-suite/) · [v1.0.0 Release](https://github.com/Liyuk/pine-ict-suite/releases/tag/v1.0.0)

Put the full ICT / SMC (Inner Circle Trader / Smart Money Concepts) playbook—market structure, order blocks, liquidity, stop hunts, AMD, session boxes, and inter-market divergence—onto a TradingView chart and the first thing that breaks is rarely a missing concept. It is chart clutter, a wall of inputs, and the worst offender of all: **intrabar repainting**, where a breakout label flashes before the bar closes and vanishes afterward.

[pine-ict-suite](https://github.com/Liyuk/pine-ict-suite) turns those annotation rules into inspectable, replay-safe Pine Script v6 tools that do not rewrite history. Its conceptual backbone is distilled from *Market Structure And Powerful Setups: Forex Market Price Action* (WADE_FX_SETUPS, 153 pages), then rewritten around TradingView's runtime limits and multi-asset use: instead of cramming everything into one script, it splits the suite into **5 decoupled overlay indicators that share one bar-close definition**.

## Why 5 separate indicators instead of one monolith

When building this on TradingView, there are three realistic paths:

1. **One all-in-one script**: single install, easy to click once, but Pine Script caps each indicator at `500` lines, `500` boxes, and `500` labels. Once structure breaks, historical order blocks (OBs), EQH/EQL levels, session boxes, stop hunts, and HTF projections compete inside one quota, older drawings quietly get evicted after a few hundred bars, the settings dialog balloons past a hundred inputs, and intrabar calculations on 4H charts risk timing out.
2. **Off-the-shelf SMC indicators (such as LuxAlgo SMC)**: fastest start, but their labels and state machines diverge from the source book's `SMS` (failure swing), dual-stage `SH` (Stop Hunt), `50% / OTE`, `LRB / LRS`, and `AMD` definitions—making it awkward to tune filters or audit confirmation timing.
3. **5-indicator decoupled suite (chosen)**: each module compiles independently with its own `500 / 500 / 500` object budget, toggled by timeframe and trading style.

The trade-off is straightforward: running all 5 modules simultaneously on one chart requires **TradingView Essential or higher** (`≥5` indicators per layout). In return, settings stay short, object garbage collection stays predictable, and swing vs. intraday layouts only load what they actually need.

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

## How the five modules divide the work

The original design note started with 4 indicators. By `v1.0.0`, AMD and intraday sessions were split apart so each module owns one clear job:

| Module | Source File | Timeframe | Status Panel | Scope |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `indicators/01_ICT_Structure_OB_OTE.pine` | Always on | Top-right | `BOS/CHoCH` (or `BMS`), `SMS` failure swings, OBs, `RTO`, `OTE`, `LRB/LRS`, and HTF direction/OB projection |
| **02** | `indicators/02_ICT_Liquidity_SH.pine` | Always on | Bottom-right (radar) | `PDH/PDL`, `PWH/PWL`, `PMH/PML`, `D.O`, `EQH/EQL`, `BSL/SSL`, and two-stage Stop Hunt |
| **03** | `indicators/03_ICT_AMD.pine` | All TFs | Bottom-right | Clock-independent `A → M → D✓` three-phase state machine |
| **04** | `indicators/04_ICT_SMT_Divergence.pine` | On demand | Bottom-left | Swing divergence against a paired symbol (with inverse-correlation guardrails) |
| **05** | `indicators/05_ICT_Sessions.pine` | `≤1H` only | Top-center (off by default) | Asian, London Open, and New York Open boxes and range extensions |

## Core mechanics and four engineering adaptations

Translating diagram-based textbook setups into code that stays readable on live charts breaks down in two places: loose rules that drown the screen in noise, and higher-timeframe calls that peek into the future. These four choices separate the suite from a literal translation of the book.

### 1. Anti-repainting: bar-close confirmation and `[1]` HTF offset

Every persistent state transition runs inside `barstate.isconfirmed`. An unclosed live candle may display a faded tentative marker (such as `BMS (Live)`), which disappears if price pulls back before the close—never presenting hindsight as fact.

Higher-timeframe lookups (`PDH/PDL`, `PWH/PWL`, `PMH/PML`, and HTF state in `01`) consistently read the previously completed higher-timeframe bar (`[1]`) with `barmerge.lookahead_on`:

```pine
[pdh, pdl] = request.security(syminfo.tickerid, "D", [high[1], low[1]], gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_on)
[pwh, pwl] = request.security(syminfo.tickerid, "W", [high[1], low[1]], gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_on)
[pmh, pml] = request.security(syminfo.tickerid, "M", [high[1], low[1]], gaps=barmerge.gaps_off, lookahead=barmerge.lookahead_on)
```

One nuance matters here: **swing confirmation** and **BMS breakout confirmation** are separate steps. Reference swing highs and lows must wait for their right-hand confirmation bars to close; once a swing point exists, the candle that closes beyond it marks `BMS/BOS` immediately on that breakout bar—no extra pullback candle required.

### 2. Order block filtering, refinement, and Pending OB

Taken literally ("the last opposite candle before the move that broke structure"), order blocks flood choppy ranges with low-quality boxes. `01` adds three layers of pruning:

- **Displacement/FVG gate (`requireDispOb`)**: defaults to requiring either a `≥ 1.1×ATR` body displacement or an FVG gap inside the impulse leg. Toggle it off if you want raw geometric OBs.
- **Large-OB refinement (`refineLargeOb`)**: when an OB spans more than `1.5×ATR`, the box automatically trims to its proximal 50%. The default zone mode is `Body Only`, while `Open to Extreme` (source-book style) and `Full Candle` remain selectable.
- **Pending OB and bounded lifecycle**: before BOS finishes, a `≥ 1.1×ATR` displacement candle already draws a dashed `OB? [Pending]` that promotes once structure breaks. Confirmed OBs move through `Fresh → RTO → Inval`, capped by default at `1` active box per side and garbage-collected beyond `20×ATR` distance or `250` bars of age.

### 3. ATR normalization and the two-stage Stop Hunt engine

The source book quotes fixed forex pip ranges (20–40 pips for Asia, 5–20 pips for sweeps) that fall apart on gold, `BTCUSDT`, or Nasdaq futures. `02` normalizes tolerances and minimum sweep distances to `ATR(14)` ratios (for instance, `0.15×ATR` for EQH/EQL tolerance and `0.10×ATR` for minimum sweep), so switching instruments requires no manual pip math.

`02` also enables `autoHtfLayers` to keep intraday axes sane: `PWH/PWL` stay hidden below `1H` (`chartSec >= 3600` to show), and `PMH/PML` stay hidden below `4H` (`chartSec >= 14400` to show).

For stop hunts, `02` merges two separate textbook setups into one two-stage engine. When price sweeps a liquidity level, reclaims inside within `reclaimBars` (default `3`), and passes the wick (`≥ 35%`) or volume (`≥ 20-SMA`) quality check, it marks **Stage 1** `TS▲ / TS▼` (Turtle Soup). If an opposing internal break follows inside the watch window, it promotes to **Stage 2** `SH + iBMS` and draws an automatic `SH SL` reference line via `showShSlRef` at the sweep extreme, clearing it once broken.

### 4. Standalone AMD and SMT divergence

Many off-the-shelf scripts hard-wire AMD to Asian/London clock hours, which breaks down on 4H swings or 24/7 crypto markets. The source book itself notes that accumulation does not always happen during the Asian session, so `v1.0.0` separates `03_ICT_AMD.pine` to run `A → M → D✓` independently on 4H, 1H, 15m, and 5m charts, while `05_ICT_Sessions.pine` enforces a `timeframe <= 1H` guard and focuses strictly on intraday session boxes.

`04_ICT_SMT_Divergence.pine` adds cross-symbol divergence—a practical module the source book only touches lightly. Beyond aligning confirmed swing highs and lows, it includes a simple sanity check: if you compare gold or FX majors against `TVC:DXY` without switching correlation direction to `Inverse`, the bottom-left panel warns `OK (Check Inverse!)` in orange.

## Getting started

### 1. Import into TradingView and pick a layout

Open TradingView's **Pine Editor**, create 5 scripts, paste the files from [`indicators/`](https://github.com/Liyuk/pine-ict-suite/tree/main/indicators) (or download them from the [v1.0.0 Release](https://github.com/Liyuk/pine-ict-suite/releases/tag/v1.0.0)), save each one, and click **Add to chart**. Save your layouts as **Chart Indicator Templates**:

- **4H / Daily bias**: load `01 + 02 + 03` (add `04` as needed); leave `05` off.
- **15m / 5m intraday execution**: load `01 + 02 + 03 + 05` (add `04` as needed); `01` automatically projects `1H/4H` bias and the nearest HTF OB.

> **Panel overlap tip**: both `02`'s liquidity radar and `03`'s AMD status panel default to `bottom_right`. When running both together, hide the status panel on whichever script matters less for that chart.

### 2. Quick settings by market

- **FX (`EURUSD` / `GBPUSD`)**: defaults work out of the box (`05` uses `GMT+2` matching the source book; `04` compares against `FX:GBPUSD`).
- **Gold (`XAUUSD`)**: point `04` at `OANDA:XAGUSD` (`Positive`) or `TVC:DXY` (`Inverse`).
- **Crypto (`BTCUSDT` perp)**: point `04` at `BYBIT:ETHUSDT.P` or `BINANCE:ETHUSDT` (`Positive`); keep `Max Active OBs per Side` at `1` during high-volatility sessions.
- **Equity index futures (`NQ1!`)**: point `04` at `CME_MINI:ES1!` (`Positive`); set `05` timezone to `America/New_York` and NYO to `0930-1130`.

### 3. Browser-based interactive demo

Because Pine Script v6 only executes on TradingView's servers, the repo pairs TradingView's open-source **`lightweight-charts`** with a plain JavaScript mirror of the `v1.0.0` rules over 365 real historical bars (gold `GC=F` daily, `BTC/USDT` 4H, and `BTC/USDT` 15m). Open the [live demo](https://liyuk.github.io/pine-ict-suite/demo/) to pan, zoom, and toggle modules `01–05` individually before pasting anything into TradingView.

## Current status and boundaries

- **Verification status**: `v1.0.0` passes local static checks, anti-repainting structural review, and the JS-mirrored web demo. Cloud compilation in TradingView Pine Editor and live Bar Replay verification remain `pending_verification` (see the repo's [verification checklist](https://github.com/Liyuk/pine-ict-suite/blob/main/docs/guides/verification-checklist.md)).
- **Scope**: the suite visualizes public OHLCV price structure and volatility only. It does not read order books, live positioning, or real stop-loss clusters, and it does not fetch economic calendars or place orders; default `ATR` multipliers and lookback windows are noise-reduction baselines, not investment advice.
- **Alternative Pine v6 runner**: if you are short on TradingView indicator slots, you can also paste and test-run these v6 scripts in [Sidechair](https://sidechair.trading/?ref=cr-kun-li-e3acfa)'s browser Pine editor *(partner link — I may earn a commission at no extra cost to you)*.

## References

1. WADE_FX_SETUPS. *Market Structure And Powerful Setups: Forex Market Price Action* (153 pages; third-party copyrighted material, not redistributed in the repository).
2. `pine-ict-suite`: [Source Book Distillation & Adaptations](https://github.com/Liyuk/pine-ict-suite/blob/main/docs/theory/source-book-and-adaptations.md) (chapter-by-chapter mapping and engineering changes).
3. TradingView Pine Script v6 Docs: [Other timeframes and data](https://www.tradingview.com/pine-script-docs/faq/other-data-and-timeframes/).
4. TradingView Pine Script v6 Docs: [Sessions](https://www.tradingview.com/pine-script-docs/concepts/sessions/).
5. TradingView Pine Script v6 Docs: [Lines and boxes](https://www.tradingview.com/pine-script-docs/visuals/lines-and-boxes/).

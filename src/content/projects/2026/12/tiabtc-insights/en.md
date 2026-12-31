---
title: "tiabtc-insights: Turning Three Years of Daily BTC Videos into a Structured Dataset"
seoTitle: "tiabtc-insights: A 3-Year Structured BTC Video Dataset"
description: "A public structured dataset built from 762 daily @tiabtc BTC analysis videos (2024–2026), featuring 3,554 deduplicated trade plans, full macro-bias labels, and an interactive candlestick browser."
primaryQuery: "structured BTC analysis video corpus"
searchIntent: project
relatedQueries: ["YouTube BTC video data cleaning", "structured trade plan levels", "GitHub Pages candlestick data browser", "video macro bias labeling"]
createdAt: 2026-12-24
publishedAt: 2026-12-24
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/tiabtc-insights
websiteUrl: https://liyuk.github.io/tiabtc-insights/
highlight: "Open source · 762-video structured dataset"
hero:
  src: /images/projects/tiabtc-insights/hero.webp
  alt: "The tiabtc-insights interactive candlestick browser showing plan filters on the left, a 1H chart with publish markers and reference levels in the center, and structure details with a video timestamp link on the right"
  caption: "Default GitHub Pages view: cleaned daily plan levels overlaid on 1D/4H/1H candles, paired with the day's macro bias and a one-click jump back to the original video timestamp."
draft: false
tags: [open-source, data, python, reproducibility, time-series, provenance]
translationKey: 2026/12/tiabtc-insights
---

The YouTube channel [@tiabtc](https://www.youtube.com/@tiabtc/videos) publishes BTC technical analysis almost every day, but three years of context ended up scattered across spoken commentary, chart lines, and rolling follow-ups. The same level might be called a range high one day and a flip line the next, making it tedious to review past calls or turn them into program-ready data.

[`tiabtc-insights`](https://github.com/Liyuk/tiabtc-insights) solves that problem as an open-source data curation project. It turns daily videos from 2024 through 2026 into a clean, verifiable **public structured dataset**, paired with an [interactive browser](https://liyuk.github.io/tiabtc-insights/) you can open straight in your browser. The scope stays deliberately narrow: it is strictly a data-cleaning and corpus project, with no strategy engine and no investment advice.

## What's inside the dataset

| Dimension | Scope & coverage |
| --- | --- |
| Timeframe & videos | 2024–2026 / 762 BTC analysis videos (100% coverage) |
| Cleaned trade plans | 3,554 deduplicated plans across 10 price-action labels |
| Video-level macro bias | All 762 videos labeled (no low-confidence gaps) |
| Market data alignment | 3 years of Bybit perpetual and Binance spot 15m candles aligned |

The 10 price-action labels are purely descriptive tags for search and downstream modeling. On the long side, they cover breakdown reclaims, support pullbacks, key-level reclaims, breakouts, and follow-through expectations after sweep-and-reclaims. On the short side, they capture resistance rejections and breakdown continuations. The rest track range fades, exit and take-profit management, and—largest of all—macro bias and "no-trade" filters. That structure makes it easy to inspect individual levels while also isolating when the analyst chose to sit out.

## Interactive chart browser and highlights

You do not need to clone the repo to explore the data. Opening [GitHub Pages](https://liyuk.github.io/tiabtc-insights/) puts all cleaned plan levels directly onto three years of `1D / 4H / 1H` BTC candlesticks, with filters for year, category, and keyword. Selecting any plan displays its structural levels, that day's macro bias, and a one-click link to jump straight to the matching second in the original YouTube video.

By default, the chart stays clean and plots only the extracted levels and publish timestamp; if you want to compare them against a simple mechanical baseline, you can toggle on the optional `1H` reference backtest. Beyond the main chart, the site includes a completeness inventory and a brief, objective empirical appendix. Its core takeaway is straightforward: applying patterns mechanically without video context rarely clears trading costs, and most of the difference comes from macro direction and no-trade filtering. Confirmed observations and falsified ideas sit side by side for downstream researchers to cross-check.

## Quick start and project boundaries

The repository uses `reports/canonical/manifest.json` as its single entry point, listing paths and checksums for the core files so scripts can load them cleanly:

```python
import json

manifest = json.load(open("reports/canonical/manifest.json", encoding="utf-8"))
plans = [json.loads(line) for line in open("reports/canonical/trade_plans_cleaned.jsonl", encoding="utf-8")]
bias = [json.loads(line) for line in open("reports/canonical/video_macro_bias_762.jsonl", encoding="utf-8")]
print(len(manifest["files"]), len(plans), len(bias))
```

For full ingestion details, see `docs/DATA_SOURCE_GUIDE.md` in the repository. Three clear boundaries apply:

- **No fabricated prices**: The original videos rarely state explicit numeric stop-loss or target prices, so those fields remain honestly empty.
- **No raw source redistribution**: The public repo ships only structured derived data, public market candles, and outbound video timestamp links—not original screenshots or full transcripts.
- **Research reference only**: Copyright in the original videos belongs to [@tiabtc](https://www.youtube.com/@tiabtc/videos); everything here is strictly for quantitative research, feature engineering, and review.

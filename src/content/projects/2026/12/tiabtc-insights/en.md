---
title: "tiabtc-insights: A Public Cleaning Corpus of Three Years of Daily BTC Videos"
seoTitle: "Structured BTC Video Corpus: tiabtc-insights"
description: "A public cleaning corpus of 762 @tiabtc BTC videos from 2024-01-02 to 2026-12-22: 3,653 plan cards reduced to 3,554 unique representatives, full macro-bias coverage, and a GitHub Pages data browser."
primaryQuery: "structured BTC analysis video corpus"
searchIntent: project
relatedQueries: ["YouTube BTC video data cleaning", "structured trade plan levels", "GitHub Pages candlestick data browser", "video macro bias labeling"]
createdAt: 2026-12-24
publishedAt: 2026-12-24
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/tiabtc-insights
websiteUrl: https://liyuk.github.io/tiabtc-insights/
highlight: "Open source · 762-video structured corpus"
hero:
  src: /images/projects/tiabtc-insights/hero.webp
  alt: "The tiabtc-insights trade-plan candlestick browser, with a 2026 F4 (short on resistance rejection) plan list on the left, a 1H chart with the publish marker and trigger line in the center, and the selected plan's structure and cleaning status on the right"
  caption: "The default GitHub Pages view overlays cleaned plan levels on 1D/4H/1H candles. The selected row is an F4 (short on resistance rejection) plan from TB-513, with trigger 96,777."
draft: true
tags: [open-source, data, python, reproducibility, time-series, provenance]
translationKey: 2026/12/tiabtc-insights
---

The YouTube channel [@tiabtc](https://www.youtube.com/@tiabtc/videos) posts BTC technical analysis almost every day. The usable details sit in spoken commentary, horizontal lines on the chart, and updates that continue across days: the same resistance may be called a range high today and a flip line tomorrow, and stop or target prices are often left as direction without a number. Checking or reusing three years of that material, or handing it to a downstream script, is hard if the only source is the video itself.

[`tiabtc-insights`](https://github.com/Liyuk/tiabtc-insights) turns that material into a **public data-cleaning and structured-corpus project**. The window is 2024-01-02 through 2026-12-22 (UTC). Delivery order is fixed: completeness of the cleaned data first, then visualization of the trade plans, with empirical notes kept in an appendix. The repository ships cleaned structured data and public candles, and stops at the corpus layer. The site and README both state that the contents are for quantitative research, feature engineering, and model retraining only, and are not investment advice.

## Cleaning coverage and completeness

The window contains **762/762** BTC videos, a **100%** coverage rate. The yearly split is 256 videos in 2024, 256 in 2025, and 250 in 2026. Six non-BTC videos in the same window were skipped; the list is in `index/skipped_videos.json`. The earliest item is `TB-001` (2024-01-02) and the latest is `TB-762` (2026-12-22).

There are **3,653** raw plan cards. After cleaning, **3,554** unique deduplicated representatives remain: **52** `setup_representative` duplicate conflicts and **17** hard direction/family conflicts were repaired, and **30** take-profit-only items were marked explicitly. Downstream jobs read this main table from `reports/canonical/trade_plans_cleaned.jsonl`.

Video-level macro bias is also **762/762 (100%)**. After rule extraction and existing F8 (macro bias and no-trade filter) plans covered most rows, **78** low-confidence videos were patched with the Grok CLI. The final table has `confidence=low` at **0**. The machine-readable file is `reports/canonical/video_macro_bias_762.jsonl`.

Market alignment uses two public 15-minute candle sets: **105,312** Bybit USDT perpetual bars and **105,317** Binance spot bars. The shared window is **105,312** bars, aligned at **100.0%** on millisecond timestamps. Backtests use the Bybit perpetual series as the primary market; the spot series is kept for comparison and basis work.

Family labels are an objective classification only:

| Family | Raw count | Dedup representatives | Share |
| --- | ---: | ---: | ---: |
| F1 (long after a breakdown reclaim) | 519 | 508 | 14.21% |
| F2 (long on a support pullback) | 376 | 371 | 10.29% |
| F3 (long after reclaiming a key level) | 106 | 102 | 2.90% |
| F4 (short on resistance rejection) | 607 | 580 | 16.62% |
| F5 (range fade) | 20 | 19 | 0.55% |
| F6 (short on breakdown continuation) | 301 | 291 | 8.24% |
| F7 (exit and take-profit management) | 69 | 69 | 1.89% |
| F8 (macro bias and no-trade filter) | 1,390 | 1,350 | 38.05% |
| F9 (long with a breakout) | 231 | 230 | 6.32% |
| F10 (follow-through after a sweep-and-reclaim) | 34 | 34 | 0.93% |

Raw counts use cleaned `family_clean` and sum to 3,653. Dedup representatives use `rep_clean=True` and sum to 3,554.

Known limits are published as they stand. `dataset/records.jsonl` has 762 rows; the first **617** (`TB-001` through `TB-617`) keep metadata only. Full video-level extraction covers `TB-618` through `TB-762`, 145 rows. The plan cards themselves are already fully present in `trade_plans`, so those 617 incomplete records are not the plan source. The original videos omitted a numeric stop in **99.86%** of plan cards (5 of 3,653 disclosed a stop) and omitted a numeric target in **89.68%** (377 disclosed a target). Missing fields stay empty.

Putting the original screenshots and full transcripts in the public repository would make manual review more direct, but copyright, size, and redistribution limits rule that path out. The public repository therefore keeps structured derived data, public candles, and outbound links to the exact YouTube timestamps.

## Canonical entry point and public-repo boundary

Downstream projects read the final inventory from `reports/canonical/manifest.json`. That file records layer, byte size, row count, and SHA-256 for 10 core paths, so scripts do not have to guess which copy is final. The cleaned plan table, the 762-row macro-bias table, the level-preference spec, and the mining catalog all hang off this entry point.

The public repository excludes three local trees through `.gitignore`: `raw/` (original video screenshots and full transcripts), `pipeline/annotations/` (5,020 contact sheets and batch annotation files), and `pipeline/legacy/`. The integrity check is `python3 -B pipeline/scripts/verify_repo.py .`. A pre-push scan of public files found zero hits for key, token, and email patterns.

Numbering is also fixed to time order: `chrono_id` runs from `TB-001` to `TB-762` by ascending `published_at_utc`, and file stems use `{chrono_id}_{YYYY-MM-DD}_{video_id}`. Cross-version comparison uses `video_id`.

## Interactive data browser

[GitHub Pages](https://liyuk.github.io/tiabtc-insights/) presents the same cleaned corpus as a three-tab board. The default tab is the first one.

Tab 1 is the trade-plan candlestick browser. The dark board uses TradingView Lightweight Charts to draw Bybit perpetual 1D / 4H / 1H candles. By default it overlays only cleaned levels and the video publish time; spoken stop and target prices are drawn only when a number exists. The optional "overlay 1H mechanical reference backtest" checkbox adds that mechanical view. The left column filters by year, family, and keyword. The right column shows structure, cleaning status, the day's F8 (macro bias and no-trade filter), and a link back to the original video at the matching timestamp.

Tab 2 is the completeness and asset inventory: coverage and cleaning stats, known limits, the F1 (long after a breakdown reclaim) through F10 (follow-through after a sweep-and-reclaim) dictionary above, and 22 Tier 4 data assets. Tab 3 is the empirical appendix. It lists the Tier 1-3 records and marks them as reference only.

## Empirical notes in the appendix

On top of the cleaned data, the repository also keeps a **79**-entry catalog: 9 Tier 1 findings that stand on their own, 20 Tier 2 findings that hold only under stated conditions, 28 Tier 3 falsifications, and 22 Tier 4 data assets. The index is `reports/canonical/mining_catalog.json`.

One appendix result is worth stating on its own. A video-free mechanical sweep of 72-hour highs and lows does not show stable positive expectancy after costs on any of the four timeframes. Under the funding-rate convention, 15m is -0.060R (n=563), 1H is -0.100R (n=535), 4H is -0.087R (n=493), and 1D is -0.157R (n=187). Relative to that baseline, the increment comes mainly from macro bias and the no-trade filter, rather than from the sweep geometry itself. Confirmed and falsified entries sit side by side so other projects can reuse them as features or retraining references. The pages do not present those entries as an executable strategy.

A local read can start from the canonical inventory:

```python
import json

manifest = json.load(open("reports/canonical/manifest.json", encoding="utf-8"))
plans = [json.loads(line) for line in open("reports/canonical/trade_plans_cleaned.jsonl", encoding="utf-8")]
bias = [json.loads(line) for line in open("reports/canonical/video_macro_bias_762.jsonl", encoding="utf-8")]
print(len(manifest["files"]), len(plans), len(bias))
```

The field dictionary is `docs/SCHEMA.md` in the repository, and the downstream ingest notes are in `docs/DATA_SOURCE_GUIDE.md`. Copyright in the original videos remains with [@tiabtc](https://www.youtube.com/@tiabtc/videos); board links point to the public videos and the matching timestamps.

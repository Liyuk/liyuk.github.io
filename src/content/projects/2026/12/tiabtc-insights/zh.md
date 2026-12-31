---
title: "tiabtc-insights：把 3 年 BTC 日更视频变成可查、可复现的结构化数据集"
seoTitle: "tiabtc-insights：3 年 BTC 视频结构化数据集"
description: "将 YouTube 频道 @tiabtc 2024–2026 年的 762 条 BTC 分析视频整理为公开结构化数据集，包含 3,554 条去重交易计划、完整宏观偏向标注与在线 K 线浏览器。"
primaryQuery: "BTC 分析视频结构化语料"
searchIntent: project
relatedQueries: ["YouTube BTC 视频数据清洗", "交易计划点位结构化", "GitHub Pages K 线数据浏览器", "视频宏观偏向标注"]
createdAt: 2026-12-24
publishedAt: 2026-12-24
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/tiabtc-insights
websiteUrl: https://liyuk.github.io/tiabtc-insights/
highlight: "开源 · 762 条视频结构化数据集"
hero:
  src: /images/projects/tiabtc-insights/hero.webp
  alt: "tiabtc-insights 在线 K 线浏览器界面，左侧按年份与类型筛选交易计划，中间在 1H K 线上叠加发布时刻与参考价位，右侧展示结构信息与原视频跳转入口"
  caption: "GitHub Pages 默认视图：在 1D/4H/1H K 线上查看清洗后的每日计划点位，右侧可查看当日宏观偏向并一键跳回原视频对应时间。"
draft: false
tags: [open-source, data, python, reproducibility, time-series, provenance]
translationKey: 2026/12/tiabtc-insights
---

YouTube 频道 [@tiabtc](https://www.youtube.com/@tiabtc/videos) 几乎每天都会更新 BTC 技术分析，但过去三年的内容分散在口播、图上画线和跨日更新里。同一个关键位今天叫“上沿”，明天可能变成“互换线”，想按时间回看复盘，或者把这些经验整理出来交给程序使用，单靠翻视频效率很低。

[`tiabtc-insights`](https://github.com/Liyuk/tiabtc-insights) 就是为了解决这个问题而做的开源整理项目。它把 2024 到 2026 年间的日更视频清洗成一套干净、可核对的**公开结构化数据集**，并配了一个打开就能看盘的[在线交互浏览器](https://liyuk.github.io/tiabtc-insights/)。项目定位很克制：只做数据清洗与语料沉淀，不包含实盘或策略引擎，也不构成任何投资建议。

## 数据集里有什么

| 维度 | 规模与覆盖 |
| --- | --- |
| 覆盖周期与视频数 | 2024–2026 年 / 762 条 BTC 分析视频（100% 覆盖） |
| 清洗去重后的交易计划 | 3,554 条唯一计划，归入 10 类价格行为标签 |
| 视频级宏观偏向 | 762 条全覆盖（无低置信度留白） |
| 行情对齐 | 3 年 Bybit 永续与 Binance 现货 15m K 线完整对齐 |

这 10 类价格行为标签只做客观分类，方便检索和后续建模，大致覆盖了日更分析里最常见的几类情境：多头侧包括跌破收回做多、回踩支撑做多、站回关键位做多、突破顺势做多以及扫低收回后的延续预期；空头侧包括阻力受阻做空与跌破延续做空；此外还有区间高抛低吸、出场与止盈管理，以及占比最高的宏观偏向与“不做过滤”。同一套标签既能按方向看具体点位，也能把“什么时候适合观望”单独拉出来对照。

## 在线看盘浏览器与核心亮点

如果你不想先拉仓库跑代码，直接打开 [GitHub Pages](https://liyuk.github.io/tiabtc-insights/) 就能浏览全部结果。默认首页把清洗后的计划点位直接叠在 3 年 `1D / 4H / 1H` BTC K 线上，支持按年份、类型和关键词筛选；点开任意一条计划，右侧会展示对应的结构位、当日宏观偏向，还能一键跳回 YouTube 原视频的对应秒数核对原话。

页面默认保持克制，只画纯粹的清洗点位和发布时刻；如果想对照一下机械规则的表现，也可以手动打开 `1H` 参考回测的开关。除了主看板，站点还附带了数据完备性清单，以及一份简短的客观实证附录。附录里最值得注意的观察很朴素：脱离视频语境、纯机械地套用扫位形态，扣掉交易成本后很难跑出稳定优势；真正拉开差异的，主要是宏观方向判断与“不做过滤”。因此附录把站得住的观察和证伪的坑并列存放，方便下游研究交叉验证。

## 快速接入与项目边界

仓库以 `reports/canonical/manifest.json` 作为统一入口，登记了核心数据文件的路径与校验信息，方便脚本直接加载：

```python
import json

manifest = json.load(open("reports/canonical/manifest.json", encoding="utf-8"))
plans = [json.loads(line) for line in open("reports/canonical/trade_plans_cleaned.jsonl", encoding="utf-8")]
bias = [json.loads(line) for line in open("reports/canonical/video_macro_bias_762.jsonl", encoding="utf-8")]
print(len(manifest["files"]), len(plans), len(bias))
```

更完整的接入说明可参考仓库内的 `docs/DATA_SOURCE_GUIDE.md`。在使用前也有三个明确边界：

- **缺失价位不编造**：原视频本身很少给出具体的数字止损和目标价，数据集中如实留空，不做人工补全。
- **不分发原始素材**：公开仓库仅包含结构化衍生数据、公开行情和原视频时间链接，不包含原视频截图和逐字稿全文。
- **仅作研究参考**：原视频版权归 [@tiabtc](https://www.youtube.com/@tiabtc/videos) 所有，项目全部内容仅供量化研究、特征工程与复盘参考。

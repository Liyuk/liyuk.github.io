---
title: "tiabtc-insights：3 年 BTC 日更视频的公开清洗与结构化语料"
seoTitle: "BTC 视频结构化语料：tiabtc-insights"
description: "把 @tiabtc 在 2024-01-02 至 2026-12-22 的 762 条 BTC 分析视频洗成可核对语料：3,653 条计划卡去重为 3,554 条代表，宏观偏向全覆盖，并提供 GitHub Pages 数据浏览器。"
primaryQuery: "BTC 分析视频结构化语料"
searchIntent: project
relatedQueries: ["YouTube BTC 视频数据清洗", "交易计划点位结构化", "GitHub Pages K 线数据浏览器", "视频宏观偏向标注"]
createdAt: 2026-12-24
publishedAt: 2026-12-24
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/tiabtc-insights
websiteUrl: https://liyuk.github.io/tiabtc-insights/
highlight: "开源 · 762 条视频结构化语料"
hero:
  src: /images/projects/tiabtc-insights/hero.webp
  alt: "tiabtc-insights 交易计划 K 线浏览器首页，左侧为 2026 年 F4（阻力受阻做空）计划列表，中间是带发布时刻与触发水平线的 1H K 线，右侧显示选中计划的结构位与清洗状态"
  caption: "GitHub Pages 默认首页：清洗后的计划点位叠在 1D/4H/1H K 线上。图中选中 TB-513 的一条 F4（阻力受阻做空）计划，触发价 96,777。"
draft: true
tags: [open-source, data, python, reproducibility, time-series, provenance]
translationKey: 2026/12/tiabtc-insights
---

YouTube 频道 [@tiabtc](https://www.youtube.com/@tiabtc/videos) 几乎按日更新 BTC 技术分析。关键信息分散在口播、图上水平线和跨日连续更新里：同一条阻力可能今天叫“上沿”、明天改口成“互换线”，止损和目标价又经常只说方向、不报数字。要把三年材料拿来核对、复用或交给下游脚本，靠回看视频和手工摘录很难对齐日期、价位和家族标签。

[`tiabtc-insights`](https://github.com/Liyuk/tiabtc-insights) 把这件事收成一个**公开数据清洗与结构化语料项目**。时间窗是 2024-01-02 至 2026-12-22（UTC）。交付顺序固定为：数据完备性，然后是交易计划可视化，实证记录放在附录。仓库提供清洗后的结构化数据和公开 K 线，范围停在语料层。页面和 README 都写明：内容仅供量化研究、特征工程与模型再训练参考，不构成任何投资建议。

## 数据清洗与完备性

窗口内 BTC 视频 **762/762**，覆盖率 **100%**。年份分布是 2024 年 256 条、2025 年 256 条、2026 年 250 条。同一窗口里另有 **6** 条非 BTC 视频被跳过，清单在 `index/skipped_videos.json`。最早一条是 `TB-001`（2024-01-02），最新一条是 `TB-762`（2026-12-22）。

原始计划卡 **3,653** 条。清洗后留下 **3,554** 条唯一去重代表：修复 **52** 条 `setup_representative` 重复冲突、**17** 条方向/家族硬冲突，并显式标出 **30** 条纯止盈项。下游固定从 `reports/canonical/trade_plans_cleaned.jsonl` 读这张主表。

视频级宏观偏向同样做到 **762/762（100%）**。规则抽取和既有 F8（宏观偏向与不做过滤）计划覆盖大部分条目后，仍有 **78** 条低置信度视频交给 Grok CLI 精补；终版表里 `confidence=low` 为 **0**。机器可读结果在 `reports/canonical/video_macro_bias_762.jsonl`。

行情对齐用两套公开 15 分钟 K 线：Bybit USDT 永续 **105,312** 根，Binance 现货 **105,317** 根。共同窗口 **105,312** 根，对齐率 **100.0%**，按毫秒时间戳对齐。回测主行情走 Bybit 永续；现货序列留给对照和基差研究。

家族标签只做客观分类，不在这里下交易结论：

| 家族 | 原始条数 | 去重代表 | 占比 |
| --- | ---: | ---: | ---: |
| F1（跌破收回做多） | 519 | 508 | 14.21% |
| F2（回踩支撑做多） | 376 | 371 | 10.29% |
| F3（站回关键位做多） | 106 | 102 | 2.90% |
| F4（阻力受阻做空） | 607 | 580 | 16.62% |
| F5（区间高抛低吸） | 20 | 19 | 0.55% |
| F6（跌破延续做空） | 301 | 291 | 8.24% |
| F7（出场/止盈管理） | 69 | 69 | 1.89% |
| F8（宏观偏向与不做过滤） | 1,390 | 1,350 | 38.05% |
| F9（突破顺势做多） | 231 | 230 | 6.32% |
| F10（扫低收回后的后续预期） | 34 | 34 | 0.93% |

原始条数按清洗后的 `family_clean` 计，合计 3,653；去重代表按 `rep_clean=True` 计，合计 3,554。

已知边界按原样公开。`dataset/records.jsonl` 共 762 行，前 **617** 条（`TB-001`～`TB-617`）只保留元信息；完整视频级抽取覆盖 `TB-618`～`TB-762` 共 145 条。计划卡本身已经全部进入 `trade_plans`，不依赖这 617 条残缺记录。原视频 **99.86%** 未报止损价（3,653 条里只有 5 条给出数字）、**89.68%** 未报目标价（377 条给出数字）。缺失字段如实留空。

如果把原始截图和逐字稿全文一并放进公开仓，人工复核会更直接，但原视频版权、体积和再分发边界都不适合这条路径。公开仓因此只保留结构化衍生数据、公开 K 线，以及指向 YouTube 原视频精确秒数的外链。

## 工程入口与公开仓边界

下游项目固定从 `reports/canonical/manifest.json` 读取终版清单。这份文件给 10 个核心路径登记了层、字节数、行数和 SHA-256，避免各脚本各自猜测“哪一份才是终版”。清洗后计划主表、762 条宏观偏向、结构位规范和挖掘目录都挂在这个入口下面。

公开仓用 `.gitignore` 排除三类本地材料：`raw/`（原始视频截图与逐字稿全文）、`pipeline/annotations/`（5,020 张拼图及批次标注）和 `pipeline/legacy/`。完整性校验脚本是 `python3 -B pipeline/scripts/verify_repo.py .`。推送前对公开文件做敏感信息扫描，密钥、令牌和邮箱模式为零命中。

编号规则也按时间固定：`chrono_id` 从 `TB-001` 到 `TB-762`，按 `published_at_utc` 升序；文件名前缀统一为 `{chrono_id}_{YYYY-MM-DD}_{video_id}`。跨版本对照以 `video_id` 为准。

## 交互式数据浏览器

[GitHub Pages](https://liyuk.github.io/tiabtc-insights/) 把同一套清洗结果做成三页看板，默认打开第一页。

第一页是「交易计划 K 线浏览器」。深色看板用 TradingView Lightweight Charts 画 Bybit 永续的 1D / 4H / 1H K 线。默认只叠加清洗后的点位和视频发布时刻；原话止损、目标价有数字才画。需要对照机械口径时，再勾选「叠加 1H 机械口径参考回测」。左侧可按年份、家族和关键词筛选，右侧给出结构位、清洗状态、当日 F8（宏观偏向与不做过滤），以及跳回原视频对应秒数的链接。

第二页是「数据完备性与资产清单」：覆盖与清洗统计、已知边界、上面这张 F1（跌破收回做多）至 F10（扫低收回后的后续预期）分类词典，以及 22 项 Tier 4 数据资产。第三页是「实证参考（附录）」，列出 Tier 1–3 记录，并标明这些条目只作参考。

## 附录里的实证记录

基于上述清洗数据，仓库另整理了 **79** 条总图谱：Tier 1 独立成立 9 条、Tier 2 条件成立 20 条、Tier 3 证伪避坑 28 条、Tier 4 数据资产 22 条。索引在 `reports/canonical/mining_catalog.json`。

附录里一条需要单独记住的客观结果是：脱离视频、按 72 小时前高前低做纯机械扫位，扣费后四个周期都没有稳定正期望。资金费率口径下，15m 为 -0.060R（n=563），1H 为 -0.100R（n=535），4H 为 -0.087R（n=493），1D 为 -0.157R（n=187）。相对这条基线，增量主要来自宏观偏向与不做过滤，而不是扫位几何本身。证真条目和证伪条目并列存放，供其他项目做特征或再训练时对照，页面不把它们写成可执行策略。

本地读取可以从权威清单开始：

```python
import json

manifest = json.load(open("reports/canonical/manifest.json", encoding="utf-8"))
plans = [json.loads(line) for line in open("reports/canonical/trade_plans_cleaned.jsonl", encoding="utf-8")]
bias = [json.loads(line) for line in open("reports/canonical/video_macro_bias_762.jsonl", encoding="utf-8")]
print(len(manifest["files"]), len(plans), len(bias))
```

字段字典见仓库内 `docs/SCHEMA.md`，下游接入说明见 `docs/DATA_SOURCE_GUIDE.md`。原视频版权归 [@tiabtc](https://www.youtube.com/@tiabtc/videos)；看板里的视频链接指向原公开视频及对应时间戳。

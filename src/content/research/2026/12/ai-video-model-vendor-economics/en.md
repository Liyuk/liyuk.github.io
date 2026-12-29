---
title: "Even the Shovel Sellers Are Bleeding: 2026 Video-Model Vendor Profitability, Dumbbell Moats, and Self-Hosting Break-Evens"
seoTitle: "2026 Video-Model Vendor Economics: Margins, Moats & TCO"
description: "An audit of 2026 Q1–Q4 disclosures across 10 major video-generation model vendors, comparing inference COGS against R&D depreciation, dumbbell-shaped moats, closed vs. open-weights Elo gaps, and monthly TCO break-evens across self-hosting, APIs, and subscription pools."
createdAt: 2026-12-29
publishedAt: 2026-12-29
version: v1.0
status: working-paper
repositoryUrl: https://github.com/Liyuk/liyuk.github.io
locale: en
translationStatus: reviewed
draft: false
tags: [ai, engineering, workflow, quality, research]
translationKey: 2026/12/ai-video-model-vendor-economics
primaryQuery: "AI video model vendor profitability and self-hosting TCO 2026"
searchIntent: compare
relatedQueries:
  - "Kling MiniMax Seedance revenue and gross margin comparison"
  - "video generation model inference COGS vs training cost"
  - "open-weights Wan 2.2 LTX-2.5 vs closed flagship Elo gap"
  - "4x RTX 5090 self-hosting vs API vs subscription break-even"
citationUrls:
  - https://www.prnewswire.com/apac/zh/news-releases/2026-302855082.html
  - https://ir.kuaishou.com/zh-hans/news-releases/news-release-details/kuaishoukejifabu2026niandisanjiduweijingshenhecaiwuyeji/
  - https://www.alibabagroup.com/zh-HK/document-2060147792046718976
  - https://www.solidlabs.com/blog/veo-3-pricing
  - https://pixverse.blog/zh/blog/seedance-2-6-release/
  - https://lumalabs.ai/pricing
  - https://www.wireflow.ai/blog/luma-ai-pricing
  - https://github.com/Tencent-Hunyuan/HunyuanVideo
  - https://github.com/ModelTC/LightX2V/blob/main/README_zh.md
  - https://xerj.org/compare/wan-vs-hunyuan-vs-ltx-video-2026
  - https://pdf.dfcfw.com/pdf/H3_AP202607301827488941_1.pdf
  - https://artificialanalysis.ai/video/leaderboard/text-to-video
  - https://www.tryspecter.com/revenue-valuation/runway
  - https://clinkbill.com/arr-leaderboard/luma
  - https://www.spheron.network/blog/ai-video-generation-gpu-guide/
  - https://fal.ai/learn/serverless/best-gpu-for-video-generation-inference
  - https://caifuhao.eastmoney.com/news/20261120102314098634310
  - https://www.globaldatacenterhub.com/p/alphabet-q3-2026-earnings-google-cloud-ai-capex
  - https://www.ithome.com/0/994/680.htm
  - https://m.36kr.com/p/3993831882291969
  - https://www.forbesafrica.com/current-affairs/2025/11/12/openai-could-be-blowing-as-much-as-15-million-per-day-on-silly-sora-videos
  - https://kenerateai.com/blogs/why-did-sora-shut-down
  - https://36kr.com/p/4132654785307137
  - https://m.36kr.com/p/4103348203952009
  - https://finance.ifeng.com/c/8z9WLvcwHGC
  - https://techcrunch.com/2026/07/13/video-generation-startup-pixverse-raises-439m-valuation-soars-past-2b/
  - https://m.36kr.com/p/3947480095430272
  - https://news.qq.com/rain/a/20261208A09KKW00
  - https://ltx.io/blog/ai-video-generation-cost
---

## Abstract

> **The takeaway for downstream drama founders and procurement leads**: **Under optimized-cluster assumptions, flagship upstream inference margins turn positive—yet quarterly retraining and compute depreciation still weigh on parent-company income statements.** Industry observations suggest pure video-model lead times are compressing (an inferred **3–6 months**). Do not bet a studio on a single closed vendor; check your monthly output break-even first and control costs through hybrid routing.

This working paper is the **upstream companion** to [Cheaper Video Won't Save AI Micro-Dramas: Zero-Infrastructure Solo Baseline, Full-Cost Accounting, and Platform Settlement Scenarios](/en/research/2026/12/ai-anime-industrial-pipeline-economics/). The downstream paper examines production, user acquisition, settlement, and break-even economics for AI micro-dramas. This paper audits Q1–Q4 2026 disclosures across 10 major video-generation model vendors around four core propositions:

- **P1 (Profitability anomaly)** (Public Disclosure / Scenario Assumption): Under optimized-cluster assumptions, loaded 1080p inference COGS is modeled at roughly **\$0.006–\$0.015/sec**, implying **75%–90%** single-call gross margin on flagship APIs (*unaudited; sensitive to utilization and throughput*). Yet parent companies still absorb heavy R&D and depreciation (Kuaishou posted its first quarterly operating loss of **-¥635M** in Q3; MiniMax reported **17.9%** blended gross margin in 2026H1; Alibaba logged **-¥79.142B** in six-month free cash flow—note that group losses alone do not prove standalone video-division losses).
- **P2 (Dumbbell moat)** (Industry Observation / Inference): Compressed launch waves (six flagship releases inside nine days, Dec 8–16) suggest pure-model lead times are narrowing (an inferred `3–6 months`, *pending historical leaderboard catch-up curves*). Single-point tools face squeezing from native model capabilities and multi-model canvases (Higgsfield / LibTV), pushing durable profit pools toward **top-layer closed-loop ecosystems and compliance** and **bottom-layer low-cost silicon and cloud depreciation**.
- **P3 (Open-weights gap)** (Third-Party Tracking): Leading open-weights models (`Wan 2.2`, `HunyuanVideo 1.5`, `LTX-2.5`, open-weights `MiniMax H3`) trail closed flagships by roughly **150–250 Elo** on Artificial Analysis (*often translated in industry commentary as several months, though regression evidence is lacking*) and stay capped at **5–10 seconds** per clip. Still, `LightX2V` drops hardware entry to `8 GB` VRAM, setting a 720p cost floor.
- **P4 (Three-tier procurement break-evens)** (Scenario Model): Recomputing full TCO per finished, usable 1080p minute from Appendix B, **`<110 min/mo`** favors web subscription pools (`¥156–¥276/min`) or Fast APIs (`¥186–¥207/min`); **`110–500 min/mo`** sees a local `4×RTX 5090` rig undercut Fast APIs at **`~109 min/mo`** and beat subscription pools at **`~136–140 min/mo`** (`¥40–¥144/min`; `73 min/mo` undercuts only the priciest flagship API); **`>500 min/mo`** favors stepped multi-node self-hosting capped at `592 min/node/mo` (`~¥34–¥68/min`) plus enterprise API annual commits.

**Evidence standards and FX baseline**: Cross-currency conversions use `1 USD = 6.706 CNY`. **Notation**: square brackets `[1]` denote numbered references exclusively; parenthetical evidence labels such as `(Official Disclosure)`, `(Third-Party Tracking)`, `(Media Report)`, and `(Scenario Estimate)` mark source tiers exclusively. Because most vendors do not break out standalone video-model net margins or single-run training bills, estimation boundaries are documented in Appendices A and B.

**Keywords:** video generation models; inference unit economics; Kuaishou Kling; MiniMax; ByteDance Seedance; dumbbell moat; open-weights video models; self-hosting TCO

---

## 1. Financial and Market-Share Panorama of 10 Video-Model Vendors (2026 Q1–Q4)

2026 marked the shift from "hundred-model hype" to financial reckoning: Q1 brought commercial demand via Kling 3.0 and Seedance 2.0, Q2–Q3 saw independent labs raise at 26–50× ARR multiples, and Q4 earnings plus December price wars dragged scrutiny squarely back to profit quality and parent-company endurance.

### 1.1 Ten-Vendor Comparison Matrix

| Vendor & Core Products | 2026 Revenue / ARR Trajectory | Market Share (Explicit Denominator) | Standalone Margin / Profit | Parent-Company Drag & Capital Moves |
| :--- | :--- | :--- | :--- | :--- |
| **ByteDance** (*Seedance* 2.0/2.5/2.6, *Jimeng* / Dreamina, BytePlus) | Standalone undisclosed; (Media Estimate) total LLM ARR >¥50B; implied Volcano Engine video run-rate ~**¥17.1–21.4B** (wide error band) | (DataEye H1) **69%** of domestic AI drama/comic-drama video-model revenue (>¥20B pool) | Undisclosed; (Exec Disclosure) retired \$30 rec chips; video uses 1.4% of inference tokens / 10% of compute | Volcano pulls back pure GPU IaaS; Dec reshuffle puts CEO Liang Rubo over Seed Model and Zhi Ying over CapCut/Hongguo/Fanqie |
| **Kuaishou** (*Kling* 3.0/4.0/4.5) | (Official Disclosure) FY2025 ~¥1.1B; 2026Q1 **>¥650M**, Q2 **>¥850M**, H1 **>¥1.5B**; Q3 omitted revenue & ARR for first time [1, 2] | (Third-Party Tracking) DataEye H1 **17%** of domestic AI drama model revenue (#2; *note: some secondary articles cite 14%*); Q1 ~80% overseas, API 60% / subs 40% | (Media Report) pro-forma simulation: 2024 net loss ~¥500M, 2025 ~**¥1.9B**; 2026 inference margin reportedly positive | (Official Disclosure) Q3 gross margin fell to **48.2%**, first operating loss **-¥635M**, depreciation doubled to **¥1.946B**; planned **+¥11B** 2026 Kling compute; ¥19.8B raise carries 2031 8% simple-interest redemption [2, 17] |
| **Alibaba** (*Wan* 2.2/3.0, *HappyWan*, Alibaba Cloud) | Standalone undisclosed; (Official) AI Cloud quarterly rev **¥60.973B** (+53%), external customers +64% [3] | Within DataEye's remaining 14%; `Wan 2.2` holds **20,898** GitHub stars (#1 open-weights) | Undisclosed; HappyWan Dec API launch capped concurrency at 5 with 500-deep queues | (Official) Halfway through 3-year ¥380B Capex plan; Apr–Sep FCF **-¥79.142B** (Q3 `-¥34.472B`); invested in Shengshu, PixVerse & Kling [3] |
| **Google** (*Veo* 3.1, *Gemini Omni* 1.2, *Flow*) | Standalone undisclosed; (Official) Google Cloud Q3 rev **\$30.7B** (+103%, **36.2%** operating margin) [18] | Core global commercial API; Gemini API moved to Omni 1.2 Flash while Veo 3.1 stayed on Cloud [4] | Undisclosed; custom TPUs support **\$0.03–\$0.60/s** price tiering | (Official) Q2 Capex \$44.92B (FCF **-\$5.86B**), Q3 Capex \$51.4B (FCF **-\$9.1B**); share buybacks paused [18] |
| **MiniMax** (*Hailuo AI*, open-weights *H3*) | (Interim Filing) 2026H1 rev **\$116.6M** (+283%); B2B open platform **63.4%** (~80% on Aug ARR run-rate) [19, 20] | (Media) Open-weights H3 crossed **200M global downloads** in 4 months post-Aug release | (Interim Filing) Blended gross margin **17.9%**, R&D **\$296.9M**, IFRS net loss \$358M, adj. loss **\$293M** [19] | Listed in 2026; pivoted from C-end companion apps toward full-modality B2B platform and open-weights acquisition |
| **Shengshu Tech** (*Vidu* Q1/Q4/S1, *Motus*) | 2026 undisclosed; hit \$20M ARR 8 months after launch (mid-2025) | Within DataEye's 14%; strong in multi-subject anime consistency | Undisclosed; Q4 launched ¥0.09/s entry floor to capture trial traffic | Three 2026 rounds (Jul \$500M led by Alibaba Cloud), valuation **>\$2B**; reportedly prepping 2027 HK IPO [27] |
| **PixVerse / Aishi Tech** (*PixVerse* V6/V7, *R1*) | 2026 undisclosed; Oct 2025 ARR >\$40M; >150M global users in 2026 | (Media) ~80% revenue from consumer subs (mostly overseas), 20% API | Undisclosed; early claim that subs covered most costs, current net unverified | Mar–Jul raised **\$439M** (Alibaba-led C+), valuation **>\$2B** [26] |
| **Runway** (*Gen-4.5*, *Aleph 2.0*, *GWM-1*) | (Confirmed) ARR grew from \$96M (late 2025) to **\$200M** in Sep 2026 (Specter est. \$164–250M) [13] | 60M+ creators and 95% of the Fortune 100 | Retired Unlimited plan on Sep 1, moving to credit-capped Max (\$95/mo) | \$315M Series E (**\$5.3B** valuation, 26.5× ARR); Lionsgate stake in Jun; faces YouTube scraping suit |
| **Luma AI** (*Ray 3.2*, Luma App) | Official undisclosed; (Third-Party) Sacra est. ARR ~**\$80M** [14] | Targets 16-bit HDR/EXR pro post-production; 30M+ registered users | Removed permanent free tier on public pricing page; Plus starts at \$30/mo [6] | **\$900M** led by Saudi Humain (>\$4B valuation), tied to sovereign supercomputing clusters |
| **OpenAI** (*Sora / Sora 2*, **shut down**) | (Appfigures) Standalone app lifetime IAP revenue only **\$2.1M** [22] | Shutdown announced Mar 24, app Apr 26, API Sep 24; share = 0 | Deep losses; est. peak **\$15M/day** burn (WSJ est. \$1M/day; neither confirmed) [21] | Disney \$1B deal collapsed; team pivoted to robotics world simulation amid pre-IPO loss cutting |

### 1.2 Three Core Financial Anomalies

1. **Kuaishou Q3 is the anatomy lesson for asset-heavy standalone video models**: When online marketing (`-11.1%`) and livestreaming (`-19.0%`) decelerated, Kling's upfront compute and R&D (**¥5.178B** R&D, `+41.9%`; admin `+127.6%` to `¥1.566B`; depreciation doubled to `¥1.946B`) pushed the group to its first quarterly operating loss (**`-¥635M`**). Worse, Beijing Kling's ¥19.802B raise sits on the balance sheet as a **¥15.359B redeemable financial liability** (8% simple-interest put option if un-listed by Oct 30, 2031; max exposure **¥27.72B**), pushing toward an early-2027 Hong Kong IPO [2, 17].
2. **Cloud giants absorb negative FCF through infrastructure multipliers**: Alphabet (Q2/Q3 FCF `-\$5.86B` / `-\$9.1B`) and Alibaba (six-month FCF `-¥79.142B`) take cash-flow hits, yet Google Cloud (`36.2%` op margin) and Alibaba Cloud (external rev `+64%`) convert compute Capex into high-margin infrastructure revenue. Pure model labs without cloud bases (e.g., MiniMax) face `+283%` revenue growth alongside `17.9%` blended gross margin and R&D running `2.5×` revenue [3, 18, 19].
3. **OpenAI Sora disproved free consumer "AI video feeds"**: Sora 2 peaked near 3.33M monthly downloads, yet weak social graphs sank 30-day retention to **1%**. Generating one 10-second clip required ~**40 GPU-minutes** (~`\$1.30`). At current compute prices, only paid commercial workflows (micro-dramas, ads, post-production, enterprise APIs) can carry the inference bill [21, 22].

![Figure 1: Scissors gap between positive inference gross margin and R&D/depreciation cash drain across major 2026 video-model vendors](./images/vendor-financial-scissors-en.svg)

### 1.3 Q1–Q4 Commercial Trajectories, Pricing Shifts, and Revenue Mix of Five Core Vendors

The overview table captures a year-end snapshot. Tracing Q1–Q4 chronologically shows five very different survival paths across launch cadence, pricing shifts, and B2B/B2C revenue mix:

| Vendor | 2026 Q1–Q4 Key Cadence | Pricing & Billing Shifts | Revenue & Customer-Mix Profile |
| :--- | :--- | :--- | :--- |
| **ByteDance** (*Seedance* / *Jimeng* / BytePlus) | Q1 Feb Seedance 2.0 native 4K → Q3 Jul–Aug 2.5 → Q4 Dec 8 Zhi Ying consolidates CapCut/Hongguo/Fanqie; Dec 16 Liang Rubo takes Seed Model & launches 2.6 | BytePlus 1080p list price rose to **\$0.603/s** (~6%–15% above 2.5), refusing a pure floor race at the flagship tier [5] | IDC H1 Volcano MaaS ~**89%** non-LLM, >50% overseas; DataEye H1 domestic AI drama share **69%** [11]; *Jimeng* cross-hosts rivals HappyWan & Kling 4.5 to lock the entry layer [28] |
| **Kuaishou Kling** (*Kling* 3.0 / 4.0 / 4.5 Preview) | Q1 Feb 3.0, Mar ARR near **\$500M** (Q1 `>¥650M`) → Q2 `>¥850M` (H1 `>¥1.5B`) [1] → Q3 ¥19.802B raise (\$18B val.) and first omission of quarterly disclosure [2, 17] → Q4 Nov 4.0, Dec 14 4.5 Preview (45s) | Domestic promo memberships implied **¥0.57/s** for volume; overseas API held premium **\$0.175/s** (~¥1.17/s) [25] | Q1 ~**80%** overseas revenue; enterprise API **60%** / subs **40%**; carries 2031 8% simple-interest redemption exposure (up to ¥27.72B) |
| **MiniMax** (*Hailuo AI* / open-weights *H3*) | Completed IPO → H1 group rev **\$116.6M** (`+283.1%`, exceeding FY2025 `\$79M`) → Early Aug open-sourced H3 (**>200M** global downloads in 4 mo) [19, 20] | Uses open-weights H3 + low-cost API for acquisition rather than relying on C-end subscriptions to cover depreciation | Rapid pivot to B2B: H1 open platform surged **703.1%** to `\$73.929M` (**63.4%**, ~**80%** of Aug ARR); consumer (*Talkie* + *Hailuo*) `\$42.64M` (36.6%) |
| **Runway** (*Gen-4.5* / *Aleph 2.0* / *GWM-1*) | Feb Series E `\$315M` (**\$5.3B** val., 26.5× Sep ARR) → Apr ARR **\$100M** → Jun Lionsgate stake, Adobe/DaVinci integration → Sep confirmed **\$200M** ARR (co-CEO forecast \$450M YE; Specter Dec est. `\$164–\$250M`) [13] | **Sep 1**: retired Unlimited plan, moving to credit-capped Max (`\$95/mo`) to plug heavy-user margin leakage | 60M+ creators & **95%** of Fortune 100; cross-hosts Kling 4.0 & Seedance 2.0 Pro to defend enterprise seats; Dec court ruling allows YouTube scraping suit to proceed |
| **OpenAI** (*Sora / Sora 2*, shut down) | Nov 2025 peak **3.33M** downloads, Dec IAP peak `\$540K` → Jan 2026 IAP `\$367K`, Feb downloads **-66%** to 1.13M, 30-day retention **1%** → Mar 24 sunset announced, Apr 26 App/Web closed, Sep 24 API retired [22] | Free consumer social video feed failed to convert; commercial monetization approached zero | Lifetime IAP only **\$2.1M**; Disney `\$1B` investment & 200+ IP deal collapsed; pre-IPO loss cutting pushed team to robotics world simulation (*Spud*) [21, 22] |

These five trajectories point to the same structural split: **ByteDance and Kuaishou monetize commercial APIs and domestic micro-drama volume; Runway defends margins via enterprise workflows and retiring Unlimited plans; MiniMax trades open-weights H3 for B2B platform scale; and Sora—attempting to build a free consumer social video feed—was the first to exit under unsustainable inference compute costs.**

---

## 2. Training R&D and Inference Unit Economics

Video models burn far more compute than LLMs because they jointly model four-dimensional spacetime (3D pixels + frames) plus synchronized audio. Under standard attention, one 45-second 1080p clip (1,080–1,125 frames) requires roughly **20×** the inference compute of a 5-second 720p clip.

### 2.1 Three Rigid Annual R&D Blocks and Income-Statement Reconciliation

- **Pre-training clusters and quarterly retraining depreciation**: As of Sep–Oct 2026, median on-demand cloud H100 pricing held at **\$3.39/GPU-hr** (+11% YoY), while 1-year commits rebounded from **\$1.70/GPU-hr** (Oct 2025) to **\$2.35/GPU-hr** (Mar 2026). Building an 8×H100 node takes **\$222K–\$383K** Capex plus **\$6,800–\$18,900/mo** power and colocation [15]. Industry multimodal benchmarks (Industry Benchmark Estimate) place single-run 70B–120B foundation training at **\$7M–\$30M** (including 2–3× experimentation and failed-run overhead), while frontier 175B+ models enter the **\$79M–\$490M** band. Layered on 24–36 month GPU depreciation and 3–6 month refresh cycles, those costs surface directly in Kuaishou's **¥5.178B** quarterly R&D (`+41.9%`) and near-doubled **¥1.946B** depreciation [2, 17].
- **Licensed/synthetic video data and 100× cleaning pipelines**: Pre-training ingestion—scraping, deduplication, OCR frame extraction, reward-model quality scoring, and AV alignment—often processes **100×+** the volume of the final training set. Because tokenization pipelines differ across labs, generic third-party pre-annotation vendors faltered in 2025–2026H1, forcing leaders to build heavy internal cleaning plants. Synthetic video generation and licensed IP (e.g., Disney's aborted `\$1B` deal and Runway's YouTube scraping lawsuit) turn data from "free crawls" into explicit high-ticket Capex.
- **RLHF / reward models and elite equity-linked talent**: Complex physics, micro-expressions, and aesthetic alignment require continuous human preference labeling and visual/physics reward models. Even lean labs (Runway ~**382** staff, +82% vs. 2024) carry steep cash and stock-based compensation for kernel and spacetime-VAE engineers—Kuaishou's Kling share-participation plan drove quarterly group admin expenses up **127.6%** to **¥1.566B** [2].

#### Why 75%–90% Inference Margin Still Ends in Deep Net Losses (Scenario Reconciliation)

The table below bridges a hypothetical standalone commercial video-model vendor generating **¥1.5B–¥2.0B** (~`\$220M–\$300M`) in annual revenue without an owned cloud base or retired-chip arbitrage—showing how strong single-call inference margin reconciles with deep operating losses:

| P&L Bridge Line | % of Annual Rev (Scenario Band) | Annualized Amount (at ¥1.75B Midpoint) | Accounting & Operating Meaning |
| :--- | :---: | :---: | :--- |
| **Total revenue** | `100%` | ¥1.75B | Blended commercial API + creator subscription revenue |
| Less: Direct inference compute & egress (distilled stack) | `-15% ~ -25%` | -¥0.26B ~ -¥0.44B | Variable COGS at full utilization—source of "positive inference margin" |
| **= Ideal full-load inference gross profit** | **`+75% ~ +85%`** | **¥1.31B ~ ¥1.49B** | Widely cited headline metric (*excludes idle troughs & depreciation*) |
| Less: Off-peak idle burn & inference cluster depreciation | `-20% ~ -30%` | -¥0.35B ~ -¥0.53B | Unutilized GPU-hours at 65% utilization + 24–36 mo hardware depreciation |
| Less: Quarterly retraining + 100× cleaning + RLHF/licensing | `-55% ~ -85%` | -¥0.96B ~ -¥1.49B | 3–6 month refresh cadence forces continuous retraining before payback |
| Less: Core R&D payroll/SBC & channel/payment fees | `-25% ~ -40%` | -¥0.44B ~ -¥0.70B | Equity retention, app-store/payment takes, and enterprise sales |
| **= Full-basis operating margin (Scenario)** | **`-25% ~ -70%`** | **-¥0.44B ~ -¥1.23B** | Even before redeemable-liability interest, standalone labs remain loss-making |

### 2.2 Four Cost-Reduction Stacks and Profitability Across Per-Second Pricing Tiers

Vendors pushed 1080p pricing into **\$0.05–\$0.15/sec** despite flat-to-rising H100 rents via four engineering layers:

1. **Step and CFG distillation**: Dual-distillation frameworks like `LightX2V` compress 40–50 denoising steps to 4–8 steps and eliminate double forward passes, yielding **10–20×** single-GPU speedups [9].
2. **Sparse MoE activation**: Models like `Wan 2.2` split high-noise layout experts from low-noise detail experts, adding capacity without scaling inference FLOPs linearly.
3. **Low-precision quantization and high-ratio VAE**: Production stacks run FP8 (`W8A8`, `~1.48×` faster) or NVFP4, SageAttention/FlashAttention, and 32× spacetime VAEs.
4. **ByteDance's non-HBM retired-chip arbitrage**: On Dec 16, CEO Liang Rubo disclosed that video generation does not depend on HBM, allowing ByteDance to interconnect five-year-old retired search/recommendation chips (**\$30/unit**, ~¥201) for Seedance inference while saving top GPUs for LLMs [23, 24].

**Profitability by price tier**:

- **Official flagship & standard APIs (\$0.12–\$0.60/sec, ¥0.8–¥4.0/sec)**: **Modeled as positive inference margin** (Scenario Assumption, unaudited). Seedance 2.6 (BytePlus 1080p `\$0.603/s` [5], ~**15%** above 2.5, proving flagship compute is not falling uniformly) holds wide headroom on \$30 retired silicon. Assuming a loaded H100 optimized COGS near **\$0.015/s**, HappyWan (`\$0.20/s`), Kling 4.5 overseas API (`\$0.175/s`), PixVerse V7 (`\$0.142/s`), and Runway Gen-4.5 (`\$0.12/s`) map to **75%–90%** single-call gross margins [25]—*note that realized margin depends heavily on utilization, idle troughs, and depreciation allocation, and neither \$30 chip cost nor group losses directly prove audited standalone video COGS*.
- **Entry floors & promo memberships (\$0.03–\$0.09/sec)**: **Razor-thin to subsidized**. Vidu Q4 (¥0.09/s), Veo 3.1 Lite (`\$0.03/s` [4]), and 720p promo bundles (¥0.075–¥0.09/s) sit near or below standard cloud cost lines. Subscription plans also suffer heavy-user adverse selection—the trigger behind Runway dropping Unlimited and Luma removing its free tier [6, 7].
- **Full-income-statement trap**: Positive inference margin does not make a lab profitable—45-second single-shot clips inflate attention quadratically (HappyWan capped API concurrency at 5), and quarterly retraining plus depreciation absorb gross profit.

![Figure 2: Four-generation inference COGS collapse and December 2026 1080p video-model pricing spectrum](./images/inference-cogs-and-pricing-spectrum-en.svg)

---

## 3. Moat Strength and the "Dumbbell-Shaped" Industry Structure

2026 disproved the idea that a single video-model weight set guarantees a durable monopoly:

- **Narrowing lead times (`3–6 months` order of magnitude)** (Industry Observation / Inference): Inside nine days (Dec 8–16), **six flagship models launched back to back** (HappyWan, FLUX 3.1 Video, Kling 4.5 Preview, Seedance 2.6, Muse Video 2, PixVerse V7). Architectural convergence hints that pure-model leads are hard to hold (*exact lead months still require historical leaderboard catch-up curves*).
- **Point tools squeezed from both sides**: Native model inference absorbs character locks, multi-shot continuity, and audio, while multi-model canvases flatten switching costs—**Higgsfield** (approaching \$15B valuation) and **LibTV** (\$3.2B) bundle competing models in one workspace, and giants themselves cross-host rivals (Dreamina hosts HappyWan & Kling 4.5; Runway hosts Kling & Seedance; Luma hosts Kling/Veo/Seedance) [28]. Aggregators carry their own upstream risk (LibTV spends ~90% of COGS buying upstream APIs).
- **Durable moats sit at the two ends of the dumbbell**:
  - **Top layer (strongest leverage)**: Closed-loop IP–tool–distribution–ad-buying stacks (ByteDance: Fanqie + Dreamina + CapCut + Hongguo + Douyin), high-ACV workflow lock-in (Runway inside Adobe/DaVinci across 95% of Fortune 100; Higgsfield tied to ad ROI), and compliance indemnification.
  - **Bottom layer (structural cost moat)**: ByteDance's \$30 retired-chip arbitrage, Google's custom TPUs (36.2% Cloud margin), and Alibaba Cloud's equity-tied compute ecosystem [3, 18, 24].

![Figure 3: Dumbbell-shaped video-model moat structure and monthly output procurement breakpoints](./images/vendor-moat-economics-en.svg)

---

## 4. Closed Flagships vs. Open-Weights Contenders: Real Gaps and Arbitrage Routing

First, a frequent market mix-up: as of December 2026, Alibaba's **`Wan 3.0` and `HappyWan` are closed hosted services**; its open-weights flagship remains Apache-2.0 **`Wan 2.2`** (alongside `HunyuanVideo 1.5`, `LTX-2.3/2.5`, and open-weights `MiniMax H3`).

| Dimension | Closed Flagships (Seedance 2.6 / Kling 4.5 / HappyWan / Veo 3.1) | Open-Weights Leaders (Wan 2.2 / HunyuanVideo 1.5 / LTX-2.5 / H3 Open) | Commercial Takeaway |
| :--- | :--- | :--- | :--- |
| **Blind quality (AA Arena)** | Dec v2.1 top 5 all closed; Oct leaders `Wan 3.0` 1,156 Elo, `Seedance 2.5` 1,143 Elo [12] | Oct `LTX-2.5` 943–946 Elo, `LTX-2.3 Pro` 892 Elo; `H3` open closest to mid-upper closed [12] | Trails by ~**150–250 Elo** (*often viewed as 6–9 months*); complex physics still favors closed |
| **Single-shot duration** | Native **30–45 sec** + up to 70 multimodal refs | Mostly **5–10 sec**; longer shots need sliding-window stitching | Narrative micro-dramas rely on closed long-sequence stability to cut waste |
| **Audio sync & specs** | Multilingual dialogue + 4K/60fps up to 16-bit HDR/EXR | `LTX-2.3/2.5` & `H3` include native AV; `Wan 2.2` / `HunyuanVideo` usually dub separately | Gap narrowing, though nuanced lip-sync favors closed |
| **Control & custom IP** | Prompt/reference only; no weight fine-tuning | **Open advantage**: ComfyUI + LoRA, confidential local runs (note `HunyuanVideo` excludes EU/UK/KR commercial use [8]) | Essential for locked anime IPs and sensitive brand assets |
| **Hardware & speed** | Zero local hardware; pay per second | With `LightX2V`, **`8 GB` VRAM** runs 14B 720p; `RTX 5090` renders 5s in ~4s [9] | Consumer GPUs have broken the low-end inference cost floor |

**Open-weights arbitrage pressures closed pricing**: Higgsfield reports routing **>40%** of agent tasks to open or in-house weights, reserving heavy closed APIs for difficult shots [28]. Closed labs defend pricing behind four walls: **first-pass yield** (cutting retries from 20–50× to 1–3× [29]), **30–45s continuity and 4K/HDR**, **enterprise compliance & No-Train guarantees** [6], and **owned distribution tilt**.

---

## 5. Self-Hosting vs. APIs vs. Subscription Pools: Full TCO and Monthly Break-Evens

Evaluating procurement requires **full TCO per finished, usable 1080p commercial minute** (fixed depreciation/lease, ops labor, retry multiplier, idle capacity, and queue friction):

| Team Profile | Monthly Usable 1080p Output | Optimal Path & Recomputed TCO (Scenario Estimate) | Key Breakpoints & Architecture |
| :--- | :---: | :--- | :--- |
| **Light studio / solo creator / ads** | **`< 110 min/mo`** | Web subscription pool (**¥156–¥276/min**) or Fast API (**¥186–¥207/min**) | At `70 min/mo` local 4×5090 costs **¥288/min**; at `100 min/mo`, **¥202/min** (`73 min` only beats flagship API). Skip self-hosting |
| **Mid-size micro-drama team / MCN** | **`110–500 min/mo`** | Local `4×RTX 5090` single node (**¥40–¥144/min**; `110–140 min` still slightly above sub pool, clearly cheapest from `140 min`+); cloud H100 breaks even at `170–252 min/mo` | Beats Fast API at **`~109 min/mo`**, beats sub pool at **`~136–140 min/mo`**. Standard stack: **70%–80% open + 20%–30% flagship hybrid routing** |
| **Large comic-drama factory / platform** | **`> 500 min/mo`** | Stepped local pool capped at `592 min/node/mo` (**~¥34–¥68/min**, ~¥34 at full single node) or annual cloud H100 (**¥86–¥140/min**) | Web pools fail on queue & risk limits; pair multi-node open clusters with enterprise API commits |

*Note: Full 5-option parameters and step-expansion math appear in Appendix B.*

![Figure 4: Continuous monthly TCO crossover curves across five 1080p video procurement options](./images/tco-monthly-crossover-curves-en.svg)

### 5.2 Six Engineering Failure Modes: APIs vs. Self-Hosting and the "Real Delivery Bill"

Appendix B's paper TCO curves capture only explicit GPU rent, depreciation, ops labor, and baseline friction. Inside daily micro-drama or ad-delivery pipelines, the three paths fail in distinct operational ways:

| Engineering Failure Mode | Official / Aggregator API | Web Subscription Pool | Local / Cloud Self-Hosting (Open) |
| :--- | :--- | :--- | :--- |
| **1. Cold starts & elastic queues** | Mature APIs scale smoothly, but launch windows clog fast (e.g., Alibaba HappyWan capped concurrency at **5** with **500-deep** queues) | Severe peak-hour queues; non-programmable; cannot commit to SLAs | Cold-loading 14B weights + LoRAs takes **20–90 sec**; keeping weights resident lowers off-peak utilization |
| **2. Tail latency (P95/P99) & timeouts** | 45s single-shot clips scale attention quadratically; request timeouts can trigger **double billing** and retry storms | Frequent web disconnects; opaque job state | Multi-GPU concurrency suffers OOMs and CPU–GPU offload jitter; one bad card stalls a batch |
| **3. Rate limits & account bans** | Requires annual enterprise commits to lock high concurrency | Output **`>500 min/mo`** triggers queue gridlock and ban risk (Appendix B adds `¥40/min` friction) | Hard-capped by owned GPUs; zero third-party bans, though bursts queue locally |
| **4. False-positive moderation** | Black-box filters flag action scenes, period weapons, and close-ups; some APIs bill rejected calls and break schedules | Moderation blocks compound account throttling and slow appeals | **Zero cloud false positives**, but 100% of legal and pre-broadcast compliance shifts to the studio |
| **5. Silent model drift** | Hot updates or deprecations (e.g., Google retiring Veo 3/3.1 from Gemini API in Jun/Oct for Omni 1.2 Flash [4]) break face/style continuity mid-season | Web UI silently flips to newer versions; hard to pin prior builds | **Pin weight hashes and seeds for 100% reproducibility**; studio absorbs upgrade & ComfyUI maintenance |
| **6. Auditability & license scope** | Enterprise APIs offer SLAs and **No-Train guarantees**, subject to cross-border data review | Consumer paid apps may still train on user assets (explicit in Luma's terms [6]) | `HunyuanVideo` community license **excludes EU, UK, and South Korea commercial use** [8]; studios must retain prompt, weight-hash, and license provenance logs |

#### Hidden Surcharges: From "Paper Compute TCO" to "Real Delivery TCO" (Scenario Estimate)

- **Official / aggregator API**: Add **`+8%–18%`** contingency on top of paper rates for moderation-triggered reruns, rate-limit delays, and version-drift rework.
- **Web subscription pool**: Add **`+10%–20%`** below `500 min/mo` (manual multi-account juggling and peak queues); above `500 min/mo`, beyond the `¥40+/min` friction, pools cease to be viable primary infrastructure.
- **Local / cloud self-hosting (open)**: Add **`+15%–25%`** contingency for off-peak idle time, VRAM fragmentation, OOM retries, on-call ops, and self-managed compliance review.

Mature studios rarely pick one side exclusively. They run **dual-active hybrid routing**: local open weights lock fixed IP characters and style (zero drift, zero false positives), backed by at least two closed APIs for hard action/emotion shots and burst overflow.

---

## 6. 2027 Outlook, Valuation Sensitivity, and Exits for Independent Labs

### 6.1 Three Structural Shifts for 2027 (Including US–China Token Divergence)

1. **Domestic "two leaders + one cloud" consolidation**: ByteDance Seedance (69%) + Kuaishou Kling (17%) hold **86%** of domestic AI drama model revenue [11], backed by Alibaba Cloud's equity network—squeezing mid-tier low-price vendors caught between floor pricing, quarterly retraining burn, and rising compliance costs toward exit or M&A.
2. **2027 public-market reckoning**: Primary markets priced leading independent labs at **26–50× ARR** in 2026—Kling (`\$18B` ≈ `36×` Mar `\$500M` ARR, carrying up to `¥27.72B` 2031 redemption exposure [2, 17]), Runway (`\$5.3B` ≈ `26.5×` Sep `\$200M` ARR [13]), Luma (`>\$4B` ≈ `50×` est. `\$80M` ARR [14]), plus Shengshu and PixVerse (`>\$2B` each [26, 27]). Public-market listings will test blended gross margins, annual enterprise retention, and R&D-to-revenue inflection points.
3. **US–China token-mix divergence**: Late-2026 industry tracking estimates **~55%** of China's AI token consumption flows into micro-dramas and video generation, versus **~58%** of US token consumption flowing into software coding and scientific research. Expect China to lead long-sequence storytelling, cost compression, and short-drama monetization, while North America concentrates on enterprise marketing automation, Hollywood HDR/EXR post-production, and embodied world models.

### 6.2 2027 Valuation & IPO Sensitivity Matrix (Scenario Model)

Anchored on a hypothetical 2027 IPO-candidate standalone video-model lab (**`\$300M`** base annual revenue, **`\$150M`** annualized training compute + cluster depreciation Capex), the table maps reasonable public-market `EV/Sales` multiples and Capex payback periods across three cases:

| Scenario | YoY Rev Growth | Blended Gross Margin | Implied `EV/Sales` | Implied Public EV | Static Capex Payback (vs. 2–3 yr HW life) | vs. 2026 Primary `26–50× ARR` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Bull (High enterprise NRR + chip deflation)** | `80%–100%` | `55%–65%` | `12×–18×` | **`\$3.6B–\$5.4B`** | `1.8–2.5 yrs` (inside HW life) | Modest upside or largely digested |
| **Base (Oligopoly squeeze + 3–6 mo refresh)** | `40%–60%` | `30%–45%` | `6×–10×` | **`\$1.8B–\$3.0B`** | `3.5–5.5 yrs` (**exceeds HW life**) | **50%–75% valuation reset / haircut** |
| **Bear (Price war + open weights drain low-end)** | `<25%` | `15%–25%` (near MiniMax H1 `17.9%` [19]) | `2×–4×` | **`\$0.6B–\$1.2B`** | **Cannot pay back inside HW life** | Triggers put-option pressure or cloud M&A |

*Note: Static Capex payback is approximated as `(Base Revenue × Blended Gross Margin) / Annualized Capex` (excluding R&D payroll and SG&A), so true operating-cash payback is longer. Public-market IPO diligence will look past peak monthly run-rates to audit four metrics: **blended gross-margin slope**, **enterprise net revenue retention (NRR)**, **unsubsidized repeat purchases**, and **the timeline to R&D-to-revenue break-even**.*

### 6.3 Standalone Viability Assessment and Four Strategic Paths for Independent Labs

Without a mass distribution ecosystem or cloud base, "train a general foundation model + sell subs/APIs" exposes labs to a recurring capital cycle in which prior-generation training investments are not fully amortized before the next retraining wave. Four strategic paths remain viable:

- **Move up to world models & embodied AI** (Sora team → `Spud`, Runway `GWM-1`, Shengshu `Motus`, PixVerse `R1`);
- **Lock into high-ACV pro post-production** (Runway in Hollywood/enterprise; Luma 16-bit HDR/EXR);
- **Trade equity for sovereign/cloud compute parity** (Luma + Humain; Shengshu/PixVerse + Alibaba Cloud);
- **Use open weights to fuel full-modality B2B or high-ROI apps** (MiniMax B2B platform; Higgsfield ad-ROI layer).

### 6.4 Limitations

Outside Kuaishou and MiniMax, vendors do not disclose standalone video-model margins or single-run training bills. The P&L reconciliation bridge, engineering delivery surcharges, and 2027 valuation sensitivity matrix are explicitly bounded `(Scenario Model)` exercises. TCO breakpoints assume late-2026 public hardware and retry rates; benchmark your own shot list before committing to hardware Capex.

> **Read the downstream companion**: Once you pick a model procurement path, how do production, user acquisition, platform settlement, and 9 pieces of industrial infrastructure pencil out? Continue to [Cheaper Video Won't Save AI Micro-Dramas: Zero-Infrastructure Solo Baseline, Full-Cost Accounting, and Platform Settlement Scenarios](/en/research/2026/12/ai-anime-industrial-pipeline-economics/).

---

## Structured Appendices (Disclosure Notes & Derivations)

<details>
<summary><b>Appendix A: 2026 Q1–Q4 Disclosure Tiers and Audit Notes (10 Vendors)</b></summary>

| Subject | Source Tier | Original Disclosure Scope & Limits |
| :--- | :--- | :--- |
| **ByteDance Seedance** | (Exec Disclosure) + (DataEye) + (Media Back-Calc) | "89% non-LLM MaaS revenue," "video uses 1.4% tokens / 10% compute," and "\$30 retired rec chips" are executive or third-party disclosures; the ¥17.1–21.4B global run-rate assumes all non-LLM MaaS is video and 50%–60% overseas—treat as wide-band estimate, not official revenue. |
| **Kuaishou Kling** | (Official Filing) + (Media Pro-Forma) | Q1 (>¥650M), Q2 (>¥850M), H1 (>¥1.5B), Q3 group margin 48.2% / loss -¥635M / depreciation ¥1.946B / R&D ¥5.178B are official filings; "2025 loss ~¥1.9B" is a reported restructuring simulation, not audited segment profit; the ¥19.802B raise sits as a ¥15.359B redeemable liability with an 8% simple-interest put before Oct 30, 2031. |
| **MiniMax** | (Interim Filing) | 2026H1 rev \$116.6M (+283.1%: B2B \$73.929M = 63.4%, consumer \$42.64M), gross profit \$20.813M (17.9%), R&D \$296.9M, IFRS net loss \$358M, adj. loss \$293M; >\$800M Aug ARR was management earnings-call commentary. |
| **Alibaba / Alphabet** | (Official Filing) | Alibaba AI Cloud Q rev ¥60.973B (+53%), Apr–Sep FCF -¥79.142B (Q3 -¥34.472B); Alphabet Q2 Capex \$44.92B (FCF -\$5.86B), Q3 Capex \$51.4B (FCF -\$9.1B), Cloud Q3 \$30.7B (36.2% op margin). |
| **OpenAI Sora** | (Third-Party) + (Media / Bank Est.) | Appfigures lifetime IAP ~\$2.1M; daily operating and inference cost estimates diverge between WSJ (\$1M/day) and Forbes/Cantor Fitzgerald (\$15M/day), neither confirmed by OpenAI. |

</details>

<details>
<summary><b>Appendix B: Five-Option 1080p Per-Minute TCO Formula and Breakpoint Math</b></summary>

General formula:

$$\text{TCO}_{\text{min}}(Q) = \frac{F_{\text{cluster/depr}} + F_{\text{ops/mgmt}}}{Q} + 60 \times m_{\text{retry}} \times p_{\text{sec}} + c_{\text{friction}}$$

where $Q$ is monthly usable 1080p minutes (CNY basis, `1 USD = 6.706 CNY`):

| Option | Fixed Monthly Cost $F$ | Retry Mult. $m$ | Eff. Cost/sec $p$ | Variable (¥/min) | Capacity / Friction Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **A1 Cloud H100 self-host** | ¥45,000 (GPU ¥18K + MLOps ¥25K + storage ¥2K) | `7.0×` | 15 GPU-s / out-s | Card-amortized | ~267 usable min/GPU/mo (65% util.) |
| **A2 Local `4×RTX 5090`** | ¥20,167 (¥160K/24m depr ¥6,667 + power/colo ¥1,500 + 0.5 FTE ¥12K) | `7.0×` | 25 GPU-s / out-s | Card-amortized | ~592 usable min/node/mo (60% util.) |
| **B1 Flagship official API** | ¥1,000 (API maintenance) | `4.0×` | ¥1.10/s | **¥264.0** | No hard cap |
| **B2 Fast / aggregator API** | ¥500 (API maintenance) | `5.5×` | ¥0.55/s | **¥181.5** | No hard cap |
| **C Web subscription pool** | ¥3,000 (multi-account ops) | `6.0×` | ¥0.35/s | **¥126.0** | `>500 min/mo`: +**¥40/min** queue/ban friction |

Step-expansion math for `A2` ($\text{TCO}_{A2}(Q) = \lceil Q/592 \rceil \times 20{,}167 / Q$, excluding minor marginal electricity):
- `A2` vs `B1` flagship API: `(20,167 - 1,000) / 264 = 72.6 ≈` **`73 min/mo`** (*undercuts only the priciest API*).
- `A2` vs `B2` Fast API: `(20,167 - 500) / 181.5 = 108.4 ≈` **`109 min/mo`**.
- `A2` vs `C` Web pool: `(20,167 - 3,000) / 126 = 136.2 ≈` **`136–140 min/mo`**.
- `A1` vs `B1`/`B2`: crosses around **`170–252 min/mo`** depending on node stepping.

| Monthly Usable 1080p ($Q$) | `A2` Local 4×5090 (stepped) | `B1` Flagship API | `B2` Fast API | `C` Web Pool (>500 +¥40) | Lowest-Cost Path |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `70 min` (1 node) | ¥288 | ¥278 | ¥189 | **¥169** | `C` Web Pool (or `B2`) |
| `100 min` (1 node) | ¥202 | ¥274 | ¥187 | **¥156** | `C` Web Pool (or `B2`) |
| `140 min` (1 node) | **¥144** | ¥271 | ¥185 | ¥147 | **`A2` Local `4×RTX 5090`** |
| `250 min` (1 node) | **¥81** | ¥268 | ¥184 | ¥138 | **`A2` Local `4×RTX 5090`** |
| `500 min` (1 node) | **¥40** | ¥266 | ¥183 | ¥132 | **`A2` Local `4×RTX 5090`** |
| `1,000 min` (2 nodes) | **¥40** | ¥265 | ¥182 | ¥169 | **`A2` Multi-node** (600–1,000 min: ~`¥40–¥68/min`) |

#### Four-Generation 1080p Inference COGS Anchor (Baseline Estimate)

| Generation | Compute / Hardware Profile | Loaded 1080p COGS Est. (USD/s) |
| :--- | :--- | :---: |
| Unoptimized diffusion (early `Wan 2.1` 720p) | ~132 GPU-s / video-s (Spheron benchmark) [15] | Far above commercial viability |
| `Sora 2` (bank breakdown: 40 GPU-min per 10s) | ~240 GPU-s / video-s (~\$1.30 / 10s) [21] | ~\$0.130/s (higher with idle) |
| Optimized H100 stack (MoE + 8-step + FP8) | 65% util. + \$0.003/s storage & egress | **~\$0.015/s** (~¥0.10/s) |
| Extreme distillation + ByteDance \$30 chip | 4/8-step + NVFP4 + retired rec silicon [24] | **~\$0.006/s** (~¥0.04/s) |

</details>

<details>
<summary><b>Appendix C: Open-Weights VRAM, Licensing, and Acceleration Benchmarks</b></summary>

| Open-Weights Model | License / Territory Restrictions | Native Length & Audio | Consumer Acceleration (incl. `LightX2V`) [9, 10] |
| :--- | :--- | :--- | :--- |
| **`Wan 2.2` (14B MoE)** | Apache-2.0 (free commercial use) | 5s 720p; typically dub separately | 4-step dual distill + FP8/NVFP4 + 3-tier offload runs 480p/720p in **`8 GB VRAM + 16 GB RAM`** |
| **`HunyuanVideo 1.5`** | Community license (**excludes EU, UK, South Korea commercial use** [8]) | 5–10s; typically dub separately | Mature ComfyUI / LoRA ecosystem for unrestricted regions |
| **`LTX-2.3 / 2.5`** | Base Apache-2.0; LTX-2 revenue-threshold license | 5–10s; **native AV + 4K/50fps** | `RTX 5090 (32 GB)` renders 5s `LTX-2.3` in ~**4 sec** (near real-time); Oct AA v2.0: 943–946 Elo |
| **`MiniMax H3` Open** | Open weights (>200M downloads in 4 mo) | Native audio supported | Ranked 3 pts behind #1 on Aug AA audio-T2V leaderboard |

*Note*: Both `Wan 3.0` and `HappyWan` remain **closed hosted APIs/platforms** as of December 2026.

</details>

---

## References

All sources below map 1:1 with frontmatter `citationUrls`:

1. PR Newswire: *Kuaishou Announces Second Quarter and Interim 2026 Unaudited Results*, [prnewswire.com](https://www.prnewswire.com/apac/zh/news-releases/2026-302855082.html)
2. Kuaishou IR: *Third Quarter 2026 Unaudited Financial Results*, [ir.kuaishou.com](https://ir.kuaishou.com/zh-hans/news-releases/news-release-details/kuaishoukejifabu2026niandisanjiduweijingshenhecaiwuyeji/)
3. Alibaba Group: *September Quarter 2026 Results*, [alibabagroup.com](https://www.alibabagroup.com/zh-HK/document-2060147792046718976)
4. SolidLabs: `Google Veo 3.1 / Gemini Omni 1.2 Flash Pricing (Dec 2026)`, [solidlabs.com](https://www.solidlabs.com/blog/veo-3-pricing)
5. PixVerse Blog: *Seedance 2.6 Release, Pricing & Access*, [pixverse.blog](https://pixverse.blog/zh/blog/seedance-2-6-release/)
6. Luma AI: `Pricing & Terms`, [lumalabs.ai](https://lumalabs.ai/pricing)
7. Wireflow: `Luma AI Pricing Analysis`, [wireflow.ai](https://www.wireflow.ai/blog/luma-ai-pricing)
8. Tencent-Hunyuan: `HunyuanVideo` GitHub repo & license, [github.com](https://github.com/Tencent-Hunyuan/HunyuanVideo)
9. ModelTC: `LightX2V` open video acceleration README, [github.com](https://github.com/ModelTC/LightX2V/blob/main/README_zh.md)
10. XERJ: `Wan 2.2 vs HunyuanVideo vs LTX-Video (2026)`, [xerj.org](https://xerj.org/compare/wan-vs-hunyuan-vs-ltx-video-2026)
11. Eastmoney / DataEye: *2026H1 AI Drama & Comic-Drama Industry Report*, [pdf.dfcfw.com](https://pdf.dfcfw.com/pdf/H3_AP202607301827488941_1.pdf)
12. Artificial Analysis: `Video Arena Leaderboard (Text to Video)`, [artificialanalysis.ai](https://artificialanalysis.ai/video/leaderboard/text-to-video)
13. Specter: `Runway Revenue & Valuation Tracking`, [tryspecter.com](https://www.tryspecter.com/revenue-valuation/runway)
14. Clink: `Luma AI ARR Leaderboard Estimate`, [clinkbill.com](https://clinkbill.com/arr-leaderboard/luma)
15. Spheron: `AI Video Generation GPU Guide (2026)`, [spheron.network](https://www.spheron.network/blog/ai-video-generation-gpu-guide/)
16. Fal.ai: `Best GPU for Video Generation Inference`, [fal.ai](https://fal.ai/learn/serverless/best-gpu-for-video-generation-inference)
17. Eastmoney Wealth: *Kuaishou 2026Q3 Footnotes Breakdown (Kling Redemption Clause & Depreciation)*, [caifuhao.eastmoney.com](https://caifuhao.eastmoney.com/news/20261120102314098634310)
18. Global Data Center Hub: `Alphabet Q3 2026 Earnings: Google Cloud & AI Capex`, [globaldatacenterhub.com](https://www.globaldatacenterhub.com/p/alphabet-q3-2026-earnings-google-cloud-ai-capex)
19. IT Home: *MiniMax 2026 Interim Results*, [ithome.com](https://www.ithome.com/0/994/680.htm)
20. 36Kr: *MiniMax 2026H1 Earnings Analysis*, [m.36kr.com](https://m.36kr.com/p/3993831882291969)
21. Forbes Africa: `OpenAI Could Be Blowing as Much as $15M/Day on Sora`, [forbesafrica.com](https://www.forbesafrica.com/current-affairs/2025/11/12/openai-could-be-blowing-as-much-as-15-million-per-day-on-silly-sora-videos)
22. Kenerate AI: `Why Did Sora Shut Down? The Full Timeline (2026)`, [kenerateai.com](https://kenerateai.com/blogs/why-did-sora-shut-down)
23. 36Kr: *Late-2026 Nine-Day Launch Wave & Video-Model Competition*, [36kr.com](https://36kr.com/p/4132654785307137)
24. 36Kr: *ByteDance's \$30 Retired Rec Chips & Kling Loss Review*, [m.36kr.com](https://m.36kr.com/p/4103348203952009)
25. Ifeng Finance: *Kling 4.5 Sparks the AI Video Price War*, [finance.ifeng.com](https://finance.ifeng.com/c/8z9WLvcwHGC)
26. TechCrunch: `Video generation startup PixVerse raises $439M, valuation soars past $2B`, [techcrunch.com](https://techcrunch.com/2026/07/13/video-generation-startup-pixverse-raises-439m-valuation-soars-past-2b/)
27. 36Kr: *Shengshu Tech Funding & HK IPO Prep*, [m.36kr.com](https://m.36kr.com/p/3947480095430272)
28. Tencent News: *Higgsfield \$15B Valuation & LibTV Aggregator Analysis*, [news.qq.com](https://news.qq.com/rain/a/20261208A09KKW00)
29. LTX: `AI Video Generation Cost Per Minute (2026)`, [ltx.io](https://ltx.io/blog/ai-video-generation-cost)

---
title: "home-ledger-harness：本地家庭账本与超市 SKU 物价雷达"
seoTitle: "本地家庭记账工具 home-ledger-harness：小票对账与物价雷达"
description: "本地优先的开源家庭账本与超市物价雷达：AI Agent 解析小票照片与口头支出，Python 标准库执行 $0.00 对账和三阶梯成本汇总，打包单文件 HTML 看板。"
primaryQuery: "本地家庭记账工具 小票 SKU 对账"
searchIntent: project
relatedQueries: ["不绑银行卡的家庭记账方案", "超市小票单品价格追踪", "AI Agent 本地记账工作流", "开源家庭账本对比"]
createdAt: 2026-12-13
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/home-ledger-harness
draft: false
tags: [open-source, coding-agent, python, typescript, privacy, everyday-life]
translationKey: 2026/12/home-ledger-harness
websiteUrl: https://liyuk.github.io/home-ledger-harness/
highlight: "开源 · 在线合成数据 Demo"
hero:
  src: /images/projects/home-ledger-harness/tab1-overview-v1.webp
  alt: "Home Ledger Harness 总账与大头看板，展示顶栏外观与分享按钮、年份与月份筛选条、四项现金流卡片及月度总账对账表。"
  caption: "v1.0.0 合成演示截图（2026.07–2026.12，164 张小票与 601 条商品明细，Seed = 20261213）。"
---

[GitHub 仓库](https://github.com/Liyuk/home-ledger-harness) · [在线体验 6 个月合成数据 Demo](https://liyuk.github.io/home-ledger-harness/) · [v1.0.0 发布说明](https://github.com/Liyuk/home-ledger-harness/releases/tag/v1.0.0)

银行流水能告诉你某天在某家店刷了多少钱，却看不出小票里哪些菜涨了价、哪些是娃的日用品、哪些是一次性耐用品。做净资产的 Maybe Finance（现在由社区分支 Sure 维护）、做信封预算的 Actual Budget、全功能自托管的 Firefly III，还有纯文本复式记账工具 Beancount + Fava，各自在账户和账目层已经很成熟，但一碰到“超市小票单品比价”和“家庭固定生活底盘核算”，两边还是接不上。为了把这两件事合在同一个本地流程里，我做了 [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness)。

拿几张小票照片放进目录，这套工作流就能在本地跑出自己家的看板，不用预先设计一套完整软件；后面想加减图表或筛选条件，直接让身边的 AI Coding Agent 改代码就行。下面的示例和数字全部来自仓库内置的 6 个月西雅图合成演示数据（[demo_data 说明](https://github.com/Liyuk/home-ledger-harness/blob/main/demo_data/README.md)，固定随机种子 `Seed = 20261213`，不含任何个人隐私数据）。

## 银行流水和手工记账各缺了一块

家庭记账工具往往让人在两条都不顺手的路之间二选一：

1. 商业 SaaS 和自动银行同步工具（如 Monarch、YNAB）一年通常要 \$100 以上，需要把银行和信用卡凭据交给 Plaid 这类聚合商，银行一轮换 MFA 就容易断连。即便同步正常，账单也只留下一行商户流水，比如 `2026-10-14 · COSTCO WHSE · -$248.63`，你还是分不清里面多少是涨价的三文鱼、多少是尿不湿、又有多少是一次性买的露营帐篷或降噪耳机。
2. 手工表格或纯文本复式记账要对着热敏纸小票敲 `KS ORG EGGS 24CT`、`WILD SOCKEYE FILLET` 这种缩写，还得手工拆税费和满减折扣，40 行明细敲几周通常就停了。

`home-ledger-harness` 把记账改成了本地运行的 AI Agent 工作流。超市小票照片和促销海报直接放进 `inbox/`，没有纸质小票的日常零碎支出就在对话里口头记一笔（`VERBAL_ENTRY`），覆盖 10 大生活服务分类（21 个子类），包括超市生鲜 8 类、外食、油费、车保保养、育儿教育、医疗药房（`FSA/HSA`）、机酒与玩乐票务、服饰、理发美容、宠物医疗和人情送礼。

之后由手头的 AI Coding Agent（Antigravity、Claude Code、Cursor、Codex 等）先读 [AGENTS.md](https://github.com/Liyuk/home-ledger-harness/blob/main/AGENTS.md)，负责看图识字、还原商品缩写、统一门店名称并写进结构化 JSON。算术和校验全部交给确定性的 Python 标准库脚本 [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py)，强制做 `$0.00` 逐笔对平、税费分摊、耐用品剥离和周期摊销，并通过 `--data-dir` 与 `--out-html` 把开源代码和本地私有账本目录分开。最后由 [`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) 把严格模式的 TypeScript 前端打包成单个离线 HTML，配合 `serve.sh` 在本地重建后约 2.5 秒自动刷新页面。

```mermaid
flowchart LR
    A["Receipt Photos, Flyers & Verbal Notes (inbox/ or VERBAL_ENTRY)"] --> B["Stage 1: VLM / Chat Extraction (10 Pillars, $/lb, Tax, JSON Schema)"]
    B --> C["Stage 2: core.py Gate ($0.00 Reconciliation & Amortization)"]
    C -- "Mismatch or Ambiguous (<5%)" --> D["Escalate to Strong Vision Pass or User Check"]
    D --> C
    C -- "100% Reconciled" --> E["Local Private JSON Ledger (--data-dir or data/)"]
    E --> F["build_site.py (Strict TS Compile & Single-File HTML)"]
    F --> G["Local 3-Tab Dashboard (serve.sh 2.5s Live Reload)"]
```

## 用 6 个月西雅图合成数据跑一遍

为了在不暴露个人数据的情况下把整套流程跑通，仓库内置了可复现的合成数据生成器 [`generate_demo_data.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/generate_demo_data.py)（`Seed = 20261213`）。虚拟家庭 Jordan & Taylor 住在西雅图东区（Seattle / Eastside, WA），家里有两位成人、一名 3 岁幼儿、一只宠物和两台车；数据覆盖 `2026-07` 到 `2026-12` 共 6 个月、164 张小票、601 条商品明细和 22 个白名单 SKU，全部通过 `$0.00` 对账。前 3 个月模拟还没整理账单时的花费习惯，后 3 个月模拟 9 月底复盘后调整订阅和采购渠道的变化。

### Tab 1 总账与大头：优化前后 6 个月对照

![Home Ledger Harness 总账与大头看板，展示顶栏外观与分享按钮、年份与月份筛选条、四项现金流卡片及月度总账对账表](/images/projects/home-ledger-harness/tab1-overview-v1.webp)
*配图来自 `v1.0.0` 合成演示截图（`2026.07`–`2026.12` 共 164 张小票、601 条商品明细，`Seed = 20261213`）。*

在 **Tab 1（总账与大头）** 里，所有数字由小票明细和固定支出配置汇总而来。月份条上方加了跨年筛选栏（[`overview.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/tabs/overview.ts) 中的 `年份` 选项，支持切换 `全部年份` 或单一年份），账本记满一年后月度对账表依然能按年收拢查看：

| 阶段 | 月份 | 固定月付扣款 | 常规日常变动（超市+日用+外食） | 一次性耐用品 / 旅行专项 | 完整口径月总成本（含 \$280 预付摊销） |
|---|---|---:|---:|---:|---:|
| 优化前 | `2026-07` | \$5,895.00 | \$1,788.16 | \$307.60（REI 帐篷含税） | \$8,270.76 |
| 优化前 | `2026-08` | \$5,900.00 | \$1,760.76 | \$208.37（升降桌）+ \$395.00（奥林匹克国家公园） | \$8,544.13 |
| 优化前 | `2026-09` | \$5,907.00 | \$1,842.05 | \$0.00 | \$8,029.05 |
| 优化后 | `2026-10` | \$5,830.00 | \$1,196.19 | \$625.00（温哥华 3 日亲子游） | \$7,931.19 |
| 优化后 | `2026-11` | \$5,842.00 | \$1,379.77 | \$362.72（降噪耳机含税） | \$7,864.49 |
| 优化后 | `2026-12` | \$5,831.00 | \$1,082.82 | \$1,042.08（凤凰城 3 晚探亲机酒+植物园） | \$8,235.90 |

9 月底复盘后，这组数据没有假设家庭大幅压低生活标准，而是只改了三处漏洞：

先是停掉忘取消和重复的订阅，每月少花 \$85（一年 \$1,020）：`Forgotten Boutique Fitness App`（\$49/月）和 `Overlapping Cloud & Streaming Bundle`（\$36/月）的 `effective_to` 设到 `2026-09` 后停止计入。接着调整采购和加油路线，把高价精品超市（PCC / QFC）的常规肉蛋切回 Costco，两台车加油从街边 Shell/Chevron（\$4.69–\$4.99/gal）改去顺路的 Costco Gas（\$3.89–\$4.19/gal），同时少买深夜便利店零食、重复囤货和临时外食；理发、宠物看诊、汽车保养、游泳课、送礼以及 `FSA/HSA` 药房支出则靠小票或 `VERBAL_ENTRY` 归入对应子类。

大件、出游和特殊冲销记录单独剥离出去，避免拉歪月均基线：7 月的 REI 2 人帐篷（\$307.60，按华州 10.25% 税率分摊税费）、11 月的降噪耳机（\$362.72），以及 8 月奥林匹克国家公园（\$395.00）、10 月温哥华（\$625.00）和 12 月凤凰城探亲（\$1,042.08）三次出游都进了独立专项桶。12 月数据还用来验证三类清洗标记：`cancelled_pair`（同日买退抵消）、`special_excluded`（跨月网购独立退款隔离）和 `duplicate_merged`（刷卡副联去重）。每月自动划转 \$800 的应急高息储蓄（`Emergency HYSA Reserve`）则标记 `include_in_local_cashflow: false`，不算进日常消费。

按这组数据算下来，常规日常变动开支从前三个月（`Jul–Sep`）月均 \$1,797/月（\$1,788 / \$1,761 / \$1,842）降到后三个月（`Oct–Dec`）月均 \$1,220/月（\$1,196 / \$1,380 / \$1,083）；常规月度现金流（固定实付加常规日常变动）从 \$7,698/月 降到 \$7,054/月，每月少花约 \$644，折合一年约 \$7,700。

### Tab 2 日常开销与超市：门店分工、`$/lb` 曲线与外食旅行

![Home Ledger Harness 日常开销与超市看板，展示 5 个子视图入口、72 次采购总评与 5 家主力门店画像卡片](/images/projects/home-ledger-harness/tab2-grocery-v1.webp)
*日常开销与超市页包含 5 个子视图，首屏给出 5 家主力门店的采购次数、均单花费与主力品类分布。*

**Tab 2（日常开销与超市）**分成 5 个子视图：`超市比价与攻略`、`通胀与菜价雷达`、`补货 · 宠物 · 质保`、`饮食优化 & 会员`、`全量小票与明细库`，把银行账单看不到的具体商品和单价摊出来。其中 `补货 · 宠物 · 质保`（[`restock.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/tabs/restock.ts)）顶部还做了一份出门买菜前用的速查清单，把复购补货提醒、白名单常态基准价和首选门店汇到一块，能按门店过滤、在本地 `localStorage` 里保留勾选进度，并按门店分组一键复制还没买的项目。

门店分工上，Costco 承担肉禽海鲜、24 枚有机鸡蛋和育儿大件（均单 \$249.31，6 个月立减优惠省下 \$112.50）；Trader Joe's 承担小份乳制品、酸种吐司和连续 6 个月保持 \$0.99 的有机胡萝卜；Uwajimaya 承担亚洲绿叶菜、鲜香菇和有机嫩豆腐。季节性 `$/lb` 曲线上的每个点都能反查回具体小票号和原始小票行文本：野生红三文鱼排在 7–8 月产季低至约 \$11.99/lb，冬季涨到约 \$15.49/lb（`+29%`）；华州蜜脆苹果夏季约 \$2.89/lb，10 月本地丰收季降到约 \$1.49/lb（`-48%`）；上海青苗从夏季约 \$1.69/lb 涨到冬季约 \$2.55/lb（`+51%`）；Costco 24 枚有机散养鸡蛋 6 个月一直是 \$8.99（`0.0%` 波动），刚好作为对照组锚点。白名单价格库只围绕家里常买且认可的 22 个 SKU 维护跨店常态价，用来过滤后续的超市海报。

`饮食优化`子页还接通了外食监控和机酒票务汇总。外食部分自动汇总所有 `receipt_type === "dining"` 小票（演示中共 32 顿、\$1,801.68），按单顿金额分档，支持切换 `÷3`（三口之家）或 `÷2`（成人）人均估算，演示中日常外食从优化前 \$363.77/月 降到优化后 \$138.46/月（`-61.9%`）。机酒与玩乐票务部分归集 `road_trip` 和 `entertainment / 玩乐票务` 明细，涵盖 Alaska Airlines SEA–PHX 三人往返机票（\$540）、三次出游共 6 晚酒店、沿途油费与渡轮，以及 Woodland Park Zoo、Museum of Flight、Olympic National Park、Vancouver Aquarium、Phoenix Zoo 等门票，合计 \$2,186.08，与总账里的旅行专项对得上。

### Tab 3 基础大开销：三阶梯总账与 What-If 模拟

![Home Ledger Harness 基础大开销看板，展示家庭开销三阶梯总览卡片与月度固定成本汇总](/images/projects/home-ledger-harness/tab3-cashflow-v1.webp)
*基础大开销页把每月实付固定账单、半年/年付预缴摊销与一次性专项拆成三阶梯。*

半年付车险、年付手机套餐、车牌年检和偶发大件混在一起时，很多家庭很难算清每月真实花销。**Tab 3** 用三阶梯总账把这几笔钱拆开：

1. **第 1 阶梯 · 纯月度现金流（约 \$7,051/月）**：每月实际从账户扣出的固定账单（\$5,831）加上常规日常变动开支（\$1,220），剔除半年付和年付预缴的波动。
2. **第 2 阶梯 · 完整常态成本（约 \$7,331/月）**：第 1 阶梯加上中长期预付账单月均摊销（\$280/月，由双车半年全险 \$1,260/6mo、华州双车年审 \$420/yr 与双线年付手机 \$420/yr 折算），反映家庭月均常态开销。
3. **第 3 阶梯 · 独立专项桶（已录合计 \$2,940.77）**：一次性耐用品（\$878.69）和 3 次家庭出游（\$2,062.08）单独成桶并保留保修与行程记录，不混进第 1、2 阶梯的日常基线。

页面按支付人拆分了固定账单（Jordan \$3,468/月，占 56.8%；Taylor \$2,643/月，占 43.2%，分别区分每月实付与预付摊销），并在浏览器内带了一个 **What-If 模拟器**：勾选或取消任意订阅项，三阶梯总账的月度和年度节省额就会跟着重算。

## 和现有开源、商业方案怎么选

动手写代码前，我对照 2025–2026 年公开仓库与产品形态，把 7 类主流开源与商业家庭记账方案按同样几项条件做过对比：

| 项目 / 产品 | 定位与热度 | 数据输入方式 | 数据颗粒度 | 部署与运维 | 隐私边界 | AI 结合方式 | 主要局限 |
|---|---|---|---|---|---|---|---|
| **Firefly III**（AGPL-3.0） | 全功能自托管复式财务管家（GitHub ~24k+ Stars） | CSV / MT940 / CAMT 导入、API、手动录入 | 商户/账户流水级（支持手动拆账，无原生 SKU 单价追踪） | 中偏高：PHP + MySQL/MariaDB/PG，常需 Docker Compose | 100% 自托管，需自管服务端安全与备份 | 原生无 OCR，需外接社区工具或 n8n | 运维重，超市长小票手动拆单费力 |
| **Actual Budget**（MIT） | Local-First 信封预算工具（GitHub ~25k–30k+ Stars） | SimpleFIN / GoCardless 桥接或 CSV/QFX 导入 | 商户/分类预算级（围绕信封分配） | 中：桌面端可单机跑 SQLite，多端同步需自托管 Node.js CRDT 服务 | 本地 SQLite + CRDT，支持端到端加密 | 原生无小票 OCR，社区用 `actual-ai` 做流水分类 | 绑定信封预算习惯，缺单品物价雷达 |
| **Beancount + Fava**（GPL-2.0 / MIT） | 工程师纯文本复式记账标准（~6.3k + ~2.6k Stars） | Python `beangulp` 解析银行 CSV/OFX 或手写 `.beancount` | 会计科目级（严谨的多币种、持仓成本与税务追踪） | 低至中，但会计语法学习曲线陡 | 纯本地文本配 Git，易长期保存 | 常见做法用 `smart_importer` 或 LLM OCR 转语法 | 把 40 行超市小票拆成借贷平衡分录很繁琐 |
| **Maybe → Sure**（AGPL-3.0） | 净资产与财富看板（原 `maybe-finance/maybe` ~54.2k Stars 已归档；社区接棒 `we-promise/sure` ~16k–19.5k+ Stars） | 银行连接器（Plaid / SimpleFIN 等）或 CSV 导入 | 账户/资产净值级（银行卡、投资组合、房贷、净资产曲线） | 高：Ruby on Rails + Hotwire + PostgreSQL 全栈容器 | 自托管私有；开启银行同步仍依赖外部聚合接口 | 社区有 `sure-mcp-server` 等外围实验 | 偏资产仪表盘，不解决买菜比价与消费结构 |
| **ezBookkeeping**（MIT） | 轻量自托管记账应用（GitHub ~6k+ Stars） | Web/PWA 手动记账，导入 CSV/Excel/OFX/Beancount 等 | 交易/分类级（收支、转账、图片附件、交易地图） | 低（容器级）：Go 后端（~30MB 内存）+ Vue 3 + SQLite/MySQL/PG | 自托管私有，支持 2FA / Passkeys / OIDC | 提供官方 MCP Server 与 Agent Skills | 仍是传统数据库后台 + 表单模式，缺单位成本与三阶梯摊销 |
| **AI Receipt Trackers**（如 BiteSpend、GroceryTracker Pro） | 移动端 AI 小票与买菜比价 SaaS | 手机拍照 / PDF 上传，云端 OCR 解析 | SKU 单品级（逐行品名、跨店历史比价、个人通胀率） | 零门槛，应用商店下载即用 | 需注册账号并把小票上传到厂商云端 | 产品核心即云端 Vision OCR 与品名归一化 | 闭源订阅且有扫描限额；只管买菜不管房租保险，易成孤岛 |
| **商业 SaaS**（Monarch / YNAB） | 北美商业个人财务工具（Monarch ~\$99.99/yr；YNAB ~\$109/yr） | Plaid / MX / Finicity 自动拉取银行与投资账户 | 商户交易级 / 净资产级（很少到 SKU） | 零门槛（云端 SaaS + 原生 App） | 财务流水托管给第三方银行聚合商 | 订阅识别、分类预测、基础问答 | 贵、Plaid 常因 MFA 断连，大卖场混杂消费仍是黑盒 |
| **`home-ledger-harness`**（MIT） | AI-Harness-Native 本地家庭账本与 SKU 物价雷达 | 小票照片 / 海报丢进 `inbox/`，或口头记账，由 AI Agent 两级解析 | SKU 单品 + `$/lb` / `$/gal` + 账单级 `$0.00` 对账 | 无后端服务：零 Docker、零数据库，Python 标准库生成单文件 HTML | 100% Local-First：`data/`、`inbox/`、`outputs/` 默认 gitignore | Agent 即操作员：`AGENTS.md` + JSON Schema + Python 门禁 | 刻意不做自动绑卡同步、证券持仓净值与报税报表 |

谁不适合用 `home-ledger-harness` 也很清楚：

- 如果你需要自动同步十几张信用卡、支票账户和券商持仓，不想拍照也不想管流水录入，直接用 **Monarch Money**、**Actual Budget**（配合 SimpleFIN/GoCardless）或 **Sure** 更省事。
- 如果你需要严格的复式借贷、资产负债表、多币种汇兑损益和报税审计，**Beancount + Fava** 或 **Firefly III** 是更合适的工具。
- 如果你很少去大型商超采购、日常多为单笔小额扫码支付，且平时不用本地 AI Coding Agent，**ezBookkeeping** 或常规手机记账 App 会顺手得多。

`home-ledger-harness` 面向的是重视本地隐私、常去商超采买、想同时看清菜价变化和家庭固定开销底盘，并且平时习惯让 AI Coding Agent 帮忙跑脚本改文件的人。

## 顺着本地 JSON 还能接什么

账本底层是一组有 Schema 约束的本地 JSON 文件，加新功能大多只需要在 `AGENTS.md` 里补充规则，再在前端加一个视图就能用起来。

**白名单反向过滤超市海报（Reverse Flyer Filtering）。** 平时逛超市海报是从几百个打折商品里挑，很容易顺手买回不需要的凑单品。仓库现在内置了纯 Python 3 标准库脚本 [`filter_flyer.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/filter_flyer.py) 和 25 条合成样例 [`sample_weekly_flyer.txt`](https://github.com/Liyuk/home-ledger-harness/blob/main/demo_data/sample_weekly_flyer.txt)：AI Agent 可以直接检索常去门店的本周线上特价（Flipp、Costco 优惠册、超市 Weekly Ad），或读取放进 `inbox/` 的海报图片和促销邮件，整理成 `门店 | 商品 | 价格 | 单位 | 促销说明` 格式并通过 `--stdin` 传给脚本，也可以直接跑本地文件或 `--demo`。脚本用 `whitelist_prices.json` 过滤掉约 70%–95% 的无关品项（内置样例从 25 条里过滤掉 18 条，过滤率 72.0%），再把命中的条目对照 `household_actual` 常态价算差价：低于基准价 97% 标为 `REAL DEAL`，高于 105% 标为 `FAKE SALE`，其余标为 `NORMAL`。

```bash
python3 app/scripts/filter_flyer.py --demo
```

**单引擎与外部私有数据解耦。** 自托管工具一旦自己改了几行代码，个人账本就容易和程序代码混在同一个仓库里，既不敢 `git push`，同步上游也麻烦。`home-ledger-harness` 把开源引擎（`core.py`、`build_site.py`、`export_csv.py`、`filter_flyer.py`、`app/web/src/`）和个人数据分开，真账本可以放在仓库外部的独立目录里，靠命令行参数指向：

```bash
python3 app/scripts/core.py --data-dir /path/to/private/data
python3 app/scripts/export_csv.py --data-dir /path/to/private/data --out-dir /path/to/private/outputs
python3 app/scripts/build_site.py --data-dir /path/to/private/data --out-html /path/to/private/outputs/index.html
```

**本地菜价与隐私分层。** 如果未来要让多户家庭交换附近超市的实测物价，架构上也需要划清两层边界。第 1 层只留在本机：原始小票照片、房租房贷、育儿费用、支付人分摊、卡号尾号和月总支出都留在 gitignored 的本地目录里，不上传；第 2 层才是可选导出的脱敏公共价格信号，只保留类似 `("981", "Costco", "Wild Pacific Sockeye Salmon", 13.49, "2026-10")` 的五元组 `(metro_zip3, store_brand, canonical_sku, unit_price_usd, YYYY-MM)`，不带任何家庭身份信息。

## 为什么只用 Python 标准库和无框架 TypeScript

个人长期自用的小工具常死在两件事上：半年后依赖升级全挂（Dependency Rot），或者让 AI 改几行前端时把账目口径算乱。项目在技术栈上故意写得很薄。

**后端只用 Python 3 标准库。** [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py)、[`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) 与 [`filter_flyer.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/filter_flyer.py) 没有任何第三方 pip 依赖，macOS 和 Linux 克隆下来就能直接跑。小票行项目加总校验 `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)`（仅对极少数多税项分摊舍入容忍 `$0.01` 误差）、耐用品税费分摊以及固定账单的 `effective_from / effective_to` 区间切片全部写在确定性 Python 函数和不变量断言里，不让概率模型替你做加减法。

**前端用严格模式、无框架的纯 TypeScript。** [`package.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/package.json) 里只有 `typescript` 一个开发依赖，[`tsconfig.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/tsconfig.json) 开启 `strict: true`、`noImplicitAny: true` 与 `noUnusedLocals: true`；[`types.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/types.ts) 和 [`schemas/`](https://github.com/Liyuk/home-ledger-harness/tree/main/schemas) 下的 5 份 Draft 2020-12 JSON Schema 保持一致。以后让 AI Agent 给看板加新卡片时，字段名或类型一错，`npm run typecheck` 就会拦住。编译产物由 `build_site.py` 内联进单个 `index.html`，双击就能离线查看。

**12 套独立皮肤与 3 套布局。** 日常查账默认只开一套瑞士金融浅色主题（`classic` 布局），换肤和排版入口统一收在顶栏 `外观` 浮层里，带一键恢复默认，也支持用 `?theme=<id>` URL 直达。[`themes.css`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/themes.css) 与 [`themes.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/themes.ts) 把纯 CSS `data-theme` 变量和 `data-layout`（`classic` / `bento` / `editorial`）结构拆开，按 5 类日常与阅读场景提供 12 套皮肤，涵盖 Notion 极简文档、莫兰迪奶油、手账点阵、纯黑白灰阶墨水屏、System 7 横纹窗口风格的经典 Mac OS、浅色与暗黑毛玻璃以及新粗野波普，切换时会同步重绘 Chart.js 图表配色。

**纯浏览器本地“分享中心”。** 顶栏 `分享中心`（`?share=1`）完全用原生 HTML5 Canvas 在本机渲染，不引第三方绘图库也不上传数据。[`share.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/share.ts) 内置月度总览、超市采购、旅行账单、固定支出结构和外食档位 5 种 2× Retina PNG 卡片，支持 `3:4` 竖图与 `16:9` 横图一键下载或复制；默认勾选脱敏开关隐藏城市、门店和支付人姓名，也可以切到仅显示百分比隐藏真实金额。

![Home Ledger Harness 本地分享中心弹窗，展示 5 类 2× Retina 账单卡模板、脱敏开关与月度总览预览](/images/projects/home-ledger-harness/share-center.webp)
*分享中心直接在浏览器 Canvas 上生成 5 类 2× Retina 图片，默认隐去城市、店名和支付人，也能切到只看百分比。*

**移动端自动表格卡片化与首列固定。** [`components.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/components.ts) 与 [`styles.css`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/styles.css) 在宽度不超过 720px 时启用窄屏适配：前端用 `MutationObserver` 把 4 列以上的明细和目录宽表转成按条竖排的键值对卡片，自动藏起 `#` 与 `小票原文` 列；对账表和品类矩阵保留横滑并固定首列在左侧，KPI 区块收紧为 2×2 网格，手机上翻看也不用左右反复拖动。

![Home Ledger Harness 移动端响应式视图，展示顶部折叠按钮、跨年与月份筛选以及 2×2 KPI 网格](/images/projects/home-ledger-harness/mobile-view.webp)
*720px 以下自动切换成移动端布局：顶栏控制按钮折叠成多行，月份筛选自动换行，核心指标排成 2×2 网格。*

**CI 自动门禁。** [`.github/workflows/ci.yml`](https://github.com/Liyuk/home-ledger-harness/blob/main/.github/workflows/ci.yml) 在每次推送时依次跑 `npm run typecheck`、`npm run build:web`、`python3 app/scripts/core.py --demo`（全量 164 张合成小票 `$0.00` 对账），以及 `python3 app/scripts/build_site.py --demo` 后的内联 JS 语法验证。

仓库以 MIT 协议开源，现已发布 `v1.0.0`。可以克隆 [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness) 跑一遍 `--demo` 和 `filter_flyer.py --demo`，或者让自己的 AI Agent 读一遍 `AGENTS.md` 用几张小票试起来；遇到问题或有新分类需求，也可以直接去仓库开 issue 或 PR。

---
title: "home-ledger-harness：本地家庭账本与超市 SKU 物价雷达"
seoTitle: "本地家庭记账工具 home-ledger-harness：小票对账与物价雷达"
description: "本地优先的开源家庭账本与超市物价工作流：由 AI Coding Agent 解析小票照片与口头记账，Python 标准库执行 $0.00 严格对账与三阶梯成本汇总，并编译生成零依赖单文件 HTML 看板。"
primaryQuery: "本地家庭记账工具 小票 SKU 对账"
searchIntent: project
relatedQueries:
  - "不绑银行卡的家庭记账方案"
  - "超市小票单品价格追踪"
  - "AI Agent 本地记账工作流"
  - "开源家庭账本对比"
createdAt: 2026-12-13
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/home-ledger-harness
draft: true
tags: [open-source, coding-agent, python, typescript, privacy, everyday-life]
translationKey: 2026/12/home-ledger-harness
---

[GitHub 仓库](https://github.com/Liyuk/home-ledger-harness) · [在线体验 6 个月合成数据 Demo](https://liyuk.github.io/home-ledger-harness/)

开源记账生态已经有不少成熟工具：主打净资产看板的 Maybe Finance（现由社区分支 Sure 维护）、Local-First 信封预算工具 Actual Budget、全功能自托管账本 Firefly III，以及纯文本复式记账工具 Beancount + Fava。

但在实际记家用开销时，这几类工具仍然解决不了一个常见断层：银行流水能告诉你某天在某家店刷了多少钱，却看不出小票里哪些菜涨了价、哪些是娃的日用品、哪些是一次性耐用品。为了解决「超市小票 SKU 追踪」和「固定生活底盘核算」合在一起的问题，我做了 [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness)。

你只需要几张小票图片，顺着工作流就能在本地生成自己家的看板，不用先规划一整套产品功能，后续想加减图表或筛选条件，也可以让身边的 AI Coding Agent 直接修改。下面的示例和数字全部来自仓库内置的 6 个月西雅图合成演示数据（[demo_data 说明](https://github.com/Liyuk/home-ledger-harness/blob/main/demo_data/README.md)，固定随机种子 `Seed = 20261213`，不含任何个人隐私数据）。

## 为什么银行流水和手工表格都不够用

大多数家庭记账工具会让人在两条都不轻松的路之间二选一：

1. **商业 SaaS 与银行自动同步工具**（如 Monarch、YNAB）：通常每年需要 \$100 以上订阅费，要把银行和信用卡凭据交给 Plaid 这类第三方聚合商，还经常在银行轮换 MFA 时断连。更麻烦的是，账单最终只留下一条商户级流水，比如 `2026-10-14 · COSTCO WHSE · -$248.63`，根本看不出里面有多少是涨价的三文鱼、多少是尿不湿、又有多少是一次性买的露营帐篷或降噪耳机。
2. **手工表格或纯文本复式记账**：热敏纸小票上印着 `KS ORG EGGS 24CT`、`WILD SOCKEYE FILLET` 这类缩写，人肉录入 40 行明细还要分摊税费和立减折扣，大多数人撑不过几周就会放弃。

`home-ledger-harness` 的做法是把记账软件拆成一套本地运行的 AI Agent 工作流，不去重复造后台数据库和表单系统：

- **双模式录入**：逛完超市把小票照片或促销海报丢进 `inbox/`；平时没有纸质小票的零碎支出，可以在对话里直接口头记一笔（`VERBAL_ENTRY`），覆盖 10 大生活服务分类（21 个子类），包括超市生鲜 8 类、外食、油费、车保保养、育儿教育、医疗药房（`FSA/HSA`）、机酒与玩乐票务、服饰、理发美容、宠物医疗和人情送礼。
- **语义解析交给 AI Agent**：让手头的 AI Coding Agent（Antigravity、Claude Code、Cursor、Codex 等）先读 [AGENTS.md](https://github.com/Liyuk/home-ledger-harness/blob/main/AGENTS.md)，负责看图识字、还原商品缩写、规范门店名称并写入结构化 JSON。
- **数学与规则交给确定性 Python**：纯标准库脚本 [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py) 强制校验 `$0.00` 账单闭环、税费分摊、耐用品剥离和周期摊销，同时支持通过 `--data-dir` 与 `--out-html` 把开源代码和本地私有账本目录物理分开。
- **单文件离线看板**：[`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) 将严格模式的 TypeScript 前端打包成单个独立 HTML，配合 `serve.sh` 在本地重建后约 2.5 秒自动刷新浏览器。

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

## 6 个月西雅图演示数据：从混杂开销到拆清结构

为了让工具的能力能被完整检验而不暴露个人数据，仓库内置了可复现的合成数据生成器 [`generate_demo_data.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/generate_demo_data.py)（`Seed = 20261213`）：

- **虚拟家庭**：Jordan & Taylor，居住在西雅图东区（Seattle / Eastside, WA）的三口之家，含 1 名 3 岁幼儿、1 只宠物和 2 台车。
- **数据规模**：`2026-07` 至 `2026-12` 连续 6 个月，共 164 张小票、601 条商品明细、22 个白名单 SKU，全部通过 `$0.00` 数学对账。
- **对比主线**：前 3 个月（`2026-07` 至 `2026-09`）模拟未整理账单前的状态，后 3 个月（`2026-10` 至 `2026-12`）模拟经过 9 月底复盘、调整采购动线与订阅后的状态。

### Tab 1 总账与大头：Before vs. After 6 个月对账

![Home Ledger Harness 总账与大头看板，展示月度对账表、储蓄池与消费趋势](/images/projects/home-ledger-harness/tab1-overview.webp)
*配图来自仓库内合成演示截图（对应早期 153 张小票版本，`Seed = 20261213`）；下文表格数据对应当前 164 张小票的最新合成数据集。*

在 **Tab 1（总账与大头）** 里，所有数字由小票明细和固定支出配置动态汇总：

| 阶段 | 月份 | 固定月付扣款 | 常规日常变动（超市+日用+外食） | 一次性耐用品 / 旅行专项 | 完整口径月总成本（含 \$280 预付摊销） |
|---|---|---:|---:|---:|---:|
| Before（优化前） | `2026-07` | \$5,895.00 | \$1,788.16 | \$307.60（REI 帐篷含税） | \$8,270.76 |
| Before（优化前） | `2026-08` | \$5,900.00 | \$1,760.76 | \$208.37（升降桌）+ \$395.00（奥林匹克国家公园） | \$8,544.13 |
| Before（优化前） | `2026-09` | \$5,907.00 | \$1,842.05 | \$0.00 | \$8,029.05 |
| After（优化后） | `2026-10` | \$5,830.00 | \$1,196.19 | \$625.00（温哥华 3 日亲子游） | \$7,931.19 |
| After（优化后） | `2026-11` | \$5,842.00 | \$1,379.77 | \$362.72（降噪耳机含税） | \$7,864.49 |
| After（优化后） | `2026-12` | \$5,831.00 | \$1,082.82 | \$1,042.08（凤凰城 3 晚探亲机酒+植物园） | \$8,235.90 |

9 月底复盘之后，这套演示数据并没有假设家庭大幅缩减生活质量，而是处理了三类具体问题：

1. **停掉遗忘和重叠的订阅（`-$85/月`，年省 \$1,020）**：`Forgotten Boutique Fitness App`（\$49/月）与 `Overlapping Cloud & Streaming Bundle`（\$36/月）的 `effective_to` 设到 `2026-09` 后停止计入。
2. **调整超市采购与加油渠道**：把高价精品超市（PCC / QFC）的常规肉蛋切回 Costco，两台车加油从街边 Shell/Chevron（\$4.69–\$4.99/gal）改到顺路的 Costco Gas（\$3.89–\$4.19/gal），同时减少深夜便利店零食、重复囤货与临时外食；理发、宠物看诊、汽车保养、游泳课、送礼以及 `FSA/HSA` 药房支出则通过小票或 `VERBAL_ENTRY` 记入对应的生活服务子类。
3. **剥离大件、出游与特殊冲销记录**：7 月的 REI 2 人帐篷（\$307.60，含华州 10.25% 精确税费分摊）、11 月的降噪耳机（\$362.72），以及 8 月奥林匹克国家公园（\$395.00）、10 月温哥华（\$625.00）和 12 月凤凰城探亲（\$1,042.08）三次出游均单独归桶。12 月数据还用来验证三类数据清洗标记：`cancelled_pair`（同日买退抵消）、`special_excluded`（跨月网购独立退款隔离）和 `duplicate_merged`（刷卡副联去重）。另外，每月自动划转 \$800 的应急高息储蓄（`Emergency HYSA Reserve`）标记为 `include_in_local_cashflow: false`，不计入消费总额。

对比结果是：常规日常变动开支从前三个月（`Jul–Sep`）月均 \$1,797/月（\$1,788 / \$1,761 / \$1,842）降到后三个月（`Oct–Dec`）月均 \$1,220/月（\$1,196 / \$1,380 / \$1,083）；常规月度现金流（固定实付加常规日常变动）从 \$7,698/月 降到 \$7,054/月，月均少花约 \$644（折合每年约 \$7,700）。

### Tab 2 日常开销与超市：门店画像、`$/lb` 物价雷达与外食旅行监控

![Home Ledger Harness 日常开销与超市看板，展示门店分析、跨店比价与 22 个白名单 SKU](/images/projects/home-ledger-harness/tab2-grocery.webp)
*日常开销与超市页包含 5 个子视图，这里展示门店画像、同品类跨店比价与 22 个白名单基线。*

**Tab 2（日常开销与超市）**拆成了 5 个子视图：`超市比价与攻略`、`通胀与菜价雷达`、`补货 · 宠物 · 质保`、`饮食优化 & 会员`、`全量小票与明细库`，把银行账单看不到的商品颗粒度展开出来：

- **门店分工**：Costco 承担肉禽海鲜、24 枚有机鸡蛋和育儿大件（均单 \$249.31，6 个月立减优惠省下 \$112.50）；Trader Joe's 承担小份乳制品、酸种吐司和连续 6 个月稳在 \$0.99 的有机胡萝卜；Uwajimaya 承担亚洲绿叶菜、鲜香菇和有机嫩豆腐。
- **可溯源的季节性 `$/lb` 曲线**：图表上的每个数据点都可以反查回具体小票号与原始小票行文本。野生红三文鱼排在 7–8 月产季低至约 \$11.99/lb，冬季涨到约 \$15.49/lb（`+29%`）；华州蜜脆苹果夏季约 \$2.89/lb，10 月本地丰收季降到约 \$1.49/lb（`-48%`）；上海青苗从夏季约 \$1.69/lb 涨到冬季约 \$2.55/lb（`+51%`）；而 Costco 24 枚有机散养鸡蛋 6 个月一直保持 \$8.99（`0.0%` 波动），正好作为对照组锚点。
- **22 个白名单 SKU 价格库**：只围绕家里吃过且经常复购的商品维护跨店常态价，为海报过滤提供参考基线。
- **外食监控与机酒票务汇总（`饮食优化` 子页）**：外食部分自动汇总所有 `receipt_type === "dining"` 小票（演示中共 32 顿、\$1,801.68），按单顿消费分档，支持一键切换 `÷3`（三口之家）或 `÷2`（成人）人均估算，在演示中呈现了日常外食从优化前 \$363.77/月 降到优化后 \$138.46/月（`-61.9%`）的变化；机票酒店与玩乐票务部分则自动归集 `road_trip` 与 `entertainment / 玩乐票务` 明细，包含 Alaska Airlines SEA–PHX 三人往返机票（\$540）、三次出游共 6 晚酒店、沿途油费与渡轮，以及 Woodland Park Zoo、Museum of Flight、Olympic National Park、Vancouver Aquarium、Phoenix Zoo 等门票，合计 \$2,186.08，并与总账中的旅行专项对应。

### Tab 3 基础大开销：三阶梯总账、支付人分摊与 What-If 模拟

![Home Ledger Harness 基础大开销看板，展示三阶梯总账、支付人分摊与 What-If 订阅模拟器](/images/projects/home-ledger-harness/tab3-cashflow.webp)
*基础大开销页把每月实付固定账单、半年/年付预缴摊销与一次性专项拆成三阶梯。*

很多家庭算不清每个月实际开销，是因为半年付车险、年付手机套餐、车牌年检和偶发大件混在一起。**Tab 3** 用**三阶梯总账（3-Step Cost Ladder）**把三类钱分开看：

1. **第 1 阶梯 · 纯月度现金流（约 \$7,051/月）**：每月实际从账户扣出的固定账单（\$5,831）加上常规日常变动开支（\$1,220），剔除半年付和年付预缴的波动。
2. **第 2 阶梯 · 完整常态成本（约 \$7,331/月）**：第 1 阶梯加上中长期预付账单月均摊销（\$280/月，由双车半年全险 \$1,260/6mo、华州双车年审 \$420/yr 与双线年付手机 \$420/yr 折算），反映家庭真实的月均常态成本。
3. **第 3 阶梯 · 独立专项桶（已录合计 \$2,940.77）**：一次性耐用品（\$878.69）和 3 次家庭出游（\$2,062.08）单独成桶并保留保修与行程记录，不污染第 1、2 阶梯的日常基线。

页面同时按支付人拆分了固定账单（Jordan \$3,468/月，占 56.8%；Taylor \$2,643/月，占 43.2%，各自区分每月实付与预付摊销），并在浏览器内提供实时联动的 **What-If 模拟器**：勾选或取消任意订阅项，整个三阶梯总账的月度和年度节省额会同步重算。

## 和现有开源、商业方案怎么选

动手之前，我对照 2025–2026 年公开仓库与产品形态，把 7 类主流开源与商业家庭记账方案拉齐到同一组维度上做过比较：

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

所以谁**不**适合用 `home-ledger-harness` 也很明确：

- 如果你需要自动同步十几张信用卡、支票账户和券商持仓，不想拍照也不想管流水录入，直接用 **Monarch Money**、**Actual Budget**（配合 SimpleFIN/GoCardless）或 **Sure** 更省事。
- 如果你需要严格的复式借贷、资产负债表、多币种汇兑损益和报税审计，**Beancount + Fava** 或 **Firefly III** 是更合适的工具。
- 如果你很少去大型商超采购、日常多为单笔小额扫码支付，且平时不用本地 AI Coding Agent，**ezBookkeeping** 或常规手机记账 App 会顺手得多。

`home-ledger-harness` 面向的是重视本地隐私、常去商超采买、想同时看清菜价变化和家庭固定开销底盘，并且已经习惯让 AI Coding Agent 帮忙处理日常脚本和文件的人。

## 顺着这套 JSON 底座还能做什么

因为账本底层是一组有明确 Schema 的本地 JSON 文件，新功能只需要在 `AGENTS.md` 里补上操作规则，再在前端加一个视图就能用起来。仓库里已经接通或预留了三个方向：

1. **白名单反向过滤超市海报（Reverse Flyer Filtering）**：传统看促销海报是从 200 个打折商品里挑，容易多买本来不需要的东西；维护好 `whitelist_prices.json` 之后，把周末海报或营销邮件丢进 `inbox/`，AI Agent 先用家里的 22-SKU 白名单过滤掉大约 95% 的无关促销，再把命中的商品折算成税后单价或 `$/lb`，对照历史常态价标出哪些是真降价、哪些只是抬高原价后再打折。
2. **单引擎与外部私有数据解耦**：很多自托管项目一旦按自己习惯改了几行代码，个人账本就和程序代码混在一起，既不敢 `git push`，同步上游也麻烦。`home-ledger-harness` 把开源引擎（`core.py`、`build_site.py`、`export_csv.py`、`app/web/src/`）和个人数据分开，真账本可以放在仓库外部的独立目录里，靠命令行参数指向即可：

   ```bash
   python3 app/scripts/core.py --data-dir /path/to/private/data
   python3 app/scripts/export_csv.py --data-dir /path/to/private/data --out-dir /path/to/private/outputs
   python3 app/scripts/build_site.py --data-dir /path/to/private/data --out-html /path/to/private/outputs/index.html
   ```

3. **本地菜价与隐私分层**：如果未来要让多户家庭交换附近超市的实测物价，也必须先在架构上划清两层边界。第 1 层只留在本机：原始小票照片、房租房贷、育儿费用、支付人分摊、卡号尾号和月总支出都留在 gitignored 的本地目录里，零上传；第 2 层才是可选导出的脱敏公共价格信号，只保留类似 `("981", "Costco", "Wild Pacific Sockeye Salmon", 13.49, "2026-10")` 的五元组 `(metro_zip3, store_brand, canonical_sku, unit_price_usd, YYYY-MM)`，不带任何家庭身份信息。

## 工程选型：为什么只用 Python 标准库和无框架 TypeScript

个人长期自用的小工具最容易死在两件事上：半年后依赖升级全挂（Dependency Rot），以及让 AI 改几行前端把账目口径算乱。这个项目在技术栈上故意写得很薄：

- **后端只用 Python 3 标准库**：[`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py) 与 [`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) 没有任何第三方 pip 依赖，macOS 和 Linux 克隆下来就能直接跑。小票行项目加总校验 `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)`（仅对极少数多税项分摊舍入容忍 `$0.01` 误差）、耐用品税费分摊以及固定账单的 `effective_from / effective_to` 区间切片全部写在确定性 Python 函数和不变量断言里，不让概率模型直接替你做加减法。
- **前端用严格模式、无框架的纯 TypeScript**：[`package.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/package.json) 里只有 `typescript` 一个开发依赖，[`tsconfig.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/tsconfig.json) 开启 `strict: true`、`noImplicitAny: true` 与 `noUnusedLocals: true`；[`types.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/types.ts) 和 [`schemas/`](https://github.com/Liyuk/home-ledger-harness/tree/main/schemas) 下的 5 份 Draft 2020-12 JSON Schema 保持一致。以后让 AI Agent 给看板加一张新卡片，一旦字段名或类型写错，`npm run typecheck` 就会当场拦住。编译产物由 `build_site.py` 直接内联进单个 `index.html`，双击就能离线查看。
- **CI 自动门禁**：[`.github/workflows/ci.yml`](https://github.com/Liyuk/home-ledger-harness/blob/main/.github/workflows/ci.yml) 在每次推送时依次跑检查：`npm run typecheck`、`npm run build:web`、`python3 app/scripts/core.py --demo`（全量 164 张合成小票 `$0.00` 对账），以及 `python3 app/scripts/build_site.py --demo` 后的内联 JS 语法验证。

这套分工把两类工作分开：AI 负责看图识字、翻译小票缩写和整理口头流水，确定性脚本守住对账与类型检查底线，人来决定哪些支出不该算进日常基线、哪些单品值得长期盯价。如果你想直接试跑，可以克隆 [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness) 先跑一遍 `--demo`，或者让自己的 AI Agent 读一遍 `AGENTS.md` 用几张真实小票开始。

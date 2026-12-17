---
title: "incentive-ledger：赠金与促销补贴的复式记账内核与控制台"
seoTitle: "incentive-ledger：赠金与促销补贴复式账本"
description: "零运行时依赖的 Python 3.12 复式记账内核与 TypeScript 六视图控制台，通过四账本分离、FIFO 过期批次、三时间戳归因闸门与部分退款比例追回，守住 $0.00 试算平衡。"
primaryQuery: "营销赠金复式账本与退款追回系统"
searchIntent: project
relatedQueries: ["部分退款按比例追回赠金", "促销优惠券与营销预算账本分离", "三时间戳归因与延迟事件对账", "开源促销引擎与金融账本对比"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/incentive-ledger
hero:
  src: /images/projects/incentive-ledger/hero.webp
  alt: "incentive-ledger v1.3.0 账本总览控制台：展示累计发放赠金、已核销金额、未核销负债、已追回风控金额、实时写入凭证据点按钮与用户钱包明细"
  caption: "总览页（?tab=overview）：四组实时快捷操作会向浏览器内复式账本写入借贷平衡凭证，顶栏与侧边栏同步校验 $0.00 试算平衡。"
draft: true
tags: [open-source, python, typescript, systems-design, settlement, auditability, risk-management]
translationKey: 2026/12/incentive-ledger
---

增长和计费系统上线之后，最让人头疼的往往不是“怎么配置一张满减券”，而是账面出异常时的三句追问：这 200 个积分为什么突然失效了；订单发生 50% 部分退款后，用户已经花掉的那部分返现到底怎么追回、缺口挂在谁头上；广告渠道半夜补推了一条三天前的转化回调，到底该按今天刚改过的活动版本算，还是按三天前下单那一刻的老规则算。

我在 [《一个营销活动是怎样变成增长系统的：从交易事实到可审计权益》](/writing/2026/08/referral-rewards-fraud-control/) 里拆过这个问题：促销引擎负责算购物车折扣，金融核心账本负责搬运资金借贷，两者之间刚好空出一块谁也不管的灰色地带。促销工具习惯把用户钱包余额、促销费用池和过期积分压进同一张 `user_credits` 表，遇上订单部分退款、同设备自邀请冻结或者延迟回调时很容易算乱；反过来，纯金融账本虽然能把转账借贷守得很死，却不理解活动版本生效时间窗、互斥组、FIFO 过期批次和按比例追回。为了把规则算价和复式平账接在一起，我写了 [incentive-ledger](https://github.com/Liyuk/incentive-ledger)（当前 `v1.3.0`）：底层是一个零第三方 `pip` 依赖的 Python 3.12 标准库账本内核，前端是用严格模式 TypeScript 编译进单文件 HTML 的六视图账本控制台（支持 `中文 / EN` 一键切换）。

## 为什么促销引擎和核心账本之间总会漏掉一截

只要把赠金和积分当成一个可变的 `balance` 字段来 `UPDATE`，三件事很快就会缠在一起：外部实收现金到底有多少、平台欠用户多少未核销负债、营销预算池还剩多少能批出去的额度。因此内核从数据模型上把账务拆成四个边界清晰的账本，并用一条三时间戳闸门挡住乱序和迟到的外部回调：

```mermaid
flowchart LR
    Evt["InboundEvent\n(occurred_at, received_at, decided_at)"] --> Gate["Tri-Timestamp Gate & Risk Eval\n(Rule version pinned at occurred_at)"]
    Gate -- "Duplicate, Late Window, or Deficit" --> Diff["ReconciliationDiff Queue\n(clawback_deficit / window_late)"]
    Gate -- "Verified Grant or Settlement" --> Price["PriceSnapshot\n(Quote -> Commit -> Charge -> Settle)"]
    Price --> Ent["EntitlementLedger\n(FIFO Expiring Lots)"]
    Price --> Budget["BudgetLedger\n(Committed vs. Realized)"]
    Cash["CashSettlementFact\n(Read-Only External Cash)"] --> Recon["verify_reconciliation()\n($0.00 Trial Balance & 4-Ledger Drift)"]
    Ent --> Recon
    Budget --> Recon
    Price --> Recon
```

这套结构背后的四条硬边界都在 Python 内核里用整数分（`cents`，显式拒绝精度漂移的浮点数）执行：

1. **`CashSettlementFact` 只读消费外部现金事实。** 支付结算、退款和拒付事实只从支付网关事件导入。风控冻结或活动追回奖励时，绝不允许回头篡改用户已支付订单的现金记录。
2. **`EntitlementLedger` 管理带过期时间的 FIFO 权益批次。** 积分、返现、定向券和额度按发放批次建账，核销时按先到期先消耗（FIFO）扣减，严格满足 `available = granted + adjusted - used - expired - frozen - reversed`。
3. **`BudgetLedger` 分离已承诺负债与已核销成本。** 平台营销预算池明确区分 `committed_outstanding`（发出去还没用掉的负债）和 `spent_realized`（结账实际核销的补贴支出），并遵循 `available_budget = allocated - committed_outstanding - spent_realized - frozen + returned`，触顶即自动暂停活动。
4. **`PriceSnapshot` 把算价收据锁定在 `occurred_at`。** `Quote -> Commit -> Charge -> Settle` 四阶段算价生成的快照永久绑定事件实际发生时间 `occurred_at` 对应的规则版本和互斥组。外部事件带着 `occurred_at`、`received_at` 和 `decided_at` 三组时间戳入站，即使渠道回调迟到几天，也不会拿今天的新规则重算旧单；重复回调、超窗迟到、跨渠道归因冲突和追回缺口统一落入类型化的 `ReconciliationDiff` 队列（`duplicate_event`、`window_late`、`reattribution_conflict`、`clawback_deficit`、`amount_mismatch`、`state_mismatch`）。

部分退款和作弊冻结是这套账本最费心思的地方。遇到部分退款时，系统先冻结并冲回用户钱包里还没花掉的对应权益批次，再把回收的承诺额度退回 `BudgetLedger`；如果用户退款前已经把赠金花掉了一半，内核绝不把钱包余额硬扣成负数，而是把差额显式挂账成一条 `clawback_deficit` 差异单，留给人工调账或后续结算处理。所有人工风控豁免或调账提案（`PENDING_APPROVAL`）都强制经过四眼审批闸门（`approver_id != proposer_id`）。

## 六个控制台视图与实时平账检验

为了不让账本逻辑只停留在命令行输出里，前端控制台参照 Modern Treasury Ledgers、Stripe Billing Credits 和 Talon.One 的操作习惯，拆成了六个互相关联的视图：

- **Overview（`?tab=overview`）**：顶部展示累计发放赠金、已核销使用、未核销负债余额与已追回风控金额；四个快捷操作按钮（`+ Issue $20 Credit`、`Checkout $89 Order`、`Refund & Clawback`、`Hold / Freeze Account`）会实时生成借贷平衡的不可变凭证并刷新账户余额。
- **Chart of Accounts（`?tab=accounts`）**：按会计五大类展开科目表（`LIABILITY · User Credit Wallet`、`EXPENSE · Promo Subsidy`、`ASSET · Platform Funding Pool`、`REVENUE · Settled Orders`、`EQUITY`），每个账户都能看清 `Pending`、`Posted` 与 `Available` 余额。
- **Journal Entries（`?tab=journal`）**：点击任意一行流水，右侧会滑出复式流水详情抽屉，逐行核对借方与贷方分录（`Σ Debit == Σ Credit` 精确到 `$0.01`），同时展示 `idempotency_key`、`correlation_id` 和结构化 JSON 载荷。

![Journal Entries 视图与右侧流水详情抽屉：展示 je_00014 结账分录的借贷平衡核验、幂等键与 JSON 载荷](/images/projects/incentive-ledger/journal-inspector.webp)
*Journal Entries 页签（`?tab=journal`）：点击 `je_00014`（`$89.00` 结账单）后，右侧抽屉列出 `Stripe Settled Cash Clearing ($69.00) + user_alice Credit Wallet ($20.00) == Settled Order Revenue ($89.00)`。*

- **Campaigns & Simulator（`?tab=campaigns`）**：列出 `welcome_20`、`q4_vip_cashback`、`referral_25`、`loyalty_2x`、`flash_credit_250`、`social_invite_40` 等活动版本、互斥组与预算池占用，上方配有实时结账算价试算器——拖动购物车金额（`$25–$300`）、切换优惠码、会员等级（`New / Standard / VIP`）和是否启用 FIFO 钱包赠金扣减，能即时看到折扣叠加顺序与单笔净毛利警告，也可以一键把试算结果过账进账本。

![Campaigns & Simulator 视图：展示实时结账算价试算器、折扣叠加顺序、净毛利预警与活动预算池状态](/images/projects/incentive-ledger/campaigns-calculator.webp)
*Campaigns & Simulator 页签（`?tab=campaigns`）：`$120.00` 购物车叠加 `WELCOME20`、VIP 折扣和 FIFO 钱包赠金后触发 `LOW MARGIN (3.6%)` 预警，下方同步展示各活动互斥组与预算池消耗。*

- **Clawbacks & Risk（`?tab=clawbacks`）**：内置 6 账号同设备自邀请环、拆单凑满减阈值套利、部分退款按比例追回和 VIP 服务豁免四类对抗场景，支持一键生成冲回或冻结凭证，并保留四眼审批队列。
- **Reconciliation（`?tab=reconciliation`）**：按会计恒等式 `Assets + Expenses = Liabilities + Revenue + Equity` 实时汇总试算平衡表，校验 `Difference = $0.00` 与五项守恒不变量，支持导出完整复式流水 CSV 与试算表 JSON，也可以点开顶栏 **Embed Kernel** 查看 Python 嵌入示例。

## 和 Voucherify、TigerBeetle、OfferKit、Medusa 怎么选

动手之前，我对照 2026 年 12 月各家开源仓库和商业产品文档，把四类最常拿来对比的方案放在同一组账务与风控要求下做过对照：

| 方案 | 定位与许可 | 面对赠金复式记账与风控追回时的实际边界 |
|---|---|---|
| **Voucherify / Talon.One** | 闭源商业 SaaS 促销与忠诚度规则引擎（Voucherify \$650/月起；Talon.One 面向企业报价） | 规则引擎和 Webhook 成熟，但原始购物车与用户上下文要离开自管网络；没有“已承诺负债 vs. 已核销成本”的四账本分离，也不提供对照组净增量利润核算 |
| **TigerBeetle / Formance / Blnk** | 金融级核心账本（TigerBeetle Apache-2.0，Formance MIT 核心 + \$120K/年企业版，Blnk Apache-2.0） | 擅长高并发原子转账和通用借贷平账，但不知道什么是 `occurred_at` 锁定的活动版本、互斥组、设备聚簇风控或部分退款按比例追回 |
| **OfferKit** | MIT 许可的 TypeScript 自托管 Agent 优先促销引擎 | `validate` 与幂等 `redeem` 拆分干净，但明确不处理逆向回滚（没有回滚接口，订单取消不冲销已核销奖励），也没有预算负债台账 |
| **Medusa（`@medusajs/promotion`）** | MIT 许可的无头电商框架及其促销模块 | 基于 Workflows SDK 支持电商订单回滚，但促销规则深度绑定购物车与框架 ORM 模型，很难直接抽出来服务跨端、跨产品线的独立增长系统 |

`incentive-ledger` 挑的是这几类工具之间的空白：它既不是追求几十万 TPS 的通用银行底层存储，也不是绑死在电商购物车里的促销插件，而是一个专心管好赠金权益、预算负债、延迟归因和比例追回的轻内核。

## 怎么上手用

想先在浏览器里验证整套双录记账和追回链路，30 秒就能走通：

1. 打开 [incentive-ledger 在线控制台](https://liyuk.github.io/incentive-ledger/)（右上角支持 `中文 / EN` 一键切换，默认预载 12 笔合成流水）。
2. 在 **Overview** 点一次 `+ Issue $20 Credit` 和 `Checkout $89 Order`，然后切到 **Journal Entries** 点开最新的 `je_00014` 或 `je_00013` 查看右侧借贷平账抽屉；再去 **Campaigns & Simulator** 拖动购物车金额试算净毛利，或到 **Clawbacks & Risk** 触发一次部分退款追回并回 **Reconciliation** 核对 `Difference = $0.00`。

本地运行 Python 内核、30 天确定性模拟与 CLI（Python `>= 3.12` 零 `pip` 依赖；重新打包控制台需要 Node 24）：

```bash
git clone https://github.com/Liyuk/incentive-ledger.git
cd incentive-ledger

# 1. 运行 Python 单元测试与集成测试
PYTHONPATH=src python3 -m unittest discover -s tests -v

# 2. 运行 30 天确定性 6 活动模拟，并校验 $0.00 守恒对账
PYTHONPATH=src python3 -m incentive_ledger demo
PYTHONPATH=src python3 -m incentive_ledger verify

# 3. 追踪部分退款追回、FIFO 过期批次与异常差异队列
PYTHONPATH=src python3 -m incentive_ledger trace u_clawback_demo
PYTHONPATH=src python3 -m incentive_ledger trace u_points_fifo
PYTHONPATH=src python3 -m incentive_ledger diffs --status open

# 4. 可选：类型检查并重新构建单文件静态控制台 docs/index.html
npm ci && npm run typecheck && npm run build:demo
```

仓库内置的 `demo_gen.py` 在 30 天窗口（`2026-11-15` 至 `2026-12-14`）内跑出了 402 条事件、226 笔现金事实、185 个发放批次、601 份算价快照和 8 条差异工单：累计发放赠金 `$6,414.00`（已核销 `$1,474.00`、未核销负债 `$4,900.00` 含风控冻结 `$200.00`、已追回冲销 `$40.00`），试算平衡差额与四账本漂移始终为 `$0.00`。需要把内核嵌进自己的 Python 服务时，直接引入 `IncentiveKernel`、注册 `CampaignVersion` 并调用 `process_event()` 与 `verify_reconciliation()` 即可。

## 当前状态、实际限制与不做什么

项目目前为 `v1.3.0`（`active`），通过了 Python 标准库单测、30 天模拟 `$0.00` 守恒校验以及严格 TypeScript 编译检查。放进多节点生产环境前，有三项边界限制需要提前了解：

1. **进程内内存存储，未内置数据库行锁迁移脚本。** 当前状态保存在内存数据结构和 JSON/CSV 导出里，还没有提供 PostgreSQL 事务表结构与行级锁适配器。
2. **多用户并发争抢同一预算池只验证了单进程语义。** 真实多进程或分布式 Worker 环境下，预算池扣减和幂等键必须落到数据库的唯一约束和行锁上。
3. **浏览器控制台是同步镜像，生产真相源在 Python 内核。** 前端的 `web/src/engine.ts` 只用来在浏览器里交互演练与查看凭证结构，业务上线仍应以 Python 侧 `IncentiveKernel` 和 `verify_reconciliation()` 为准。

以下工作 `incentive-ledger` 刻意不做：它不是支付网关或银行清算通道，不碰银行卡收单、ACH 划扣与资金托管；不是带 SKU 目录、库存和物流的完整电商后台；不内置邮件、短信或推送发送器；也不做面向海外创作者的 W-9/1099 报税和联盟客代付。欢迎去 [GitHub 仓库](https://github.com/Liyuk/incentive-ledger) 提 issue 或补更多对账对抗场景。

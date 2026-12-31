---
title: "incentive-ledger：赠金与促销补贴的复式记账内核与控制台"
seoTitle: "incentive-ledger：赠金与促销复式账本内核"
description: "基于 Python 3.12 标准库构建的复式记账内核与 TypeScript 六视图控制台，通过四账本分离、FIFO 过期批次、三时间戳归因闸门与部分退款比例追回，守住 $0.00 试算平衡。"
primaryQuery: "营销赠金复式账本与退款追回系统"
searchIntent: project
relatedQueries: ["部分退款按比例追回赠金", "促销优惠券与营销预算账本分离", "三时间戳归因与延迟事件对账", "开源促销引擎与金融账本对比"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/incentive-ledger
websiteUrl: https://liyuk.github.io/incentive-ledger/
highlight: "开源 · 复式分录权益账本控制台"
hero:
  src: /images/projects/incentive-ledger/hero.webp
  alt: "incentive-ledger v1.3.0 账本总览控制台：展示累计发放赠金、已核销金额、未核销负债、已追回风控金额、实时写入凭证据点按钮与用户钱包明细"
  caption: "总览页（?tab=overview）：四组实时快捷操作会向浏览器内复式账本写入借贷平衡凭证，顶栏与侧边栏同步校验 $0.00 试算平衡。"
draft: false
tags: [open-source, python, typescript, systems-design, settlement, auditability, risk-management]
translationKey: 2026/12/incentive-ledger
---

拿一笔最普通的 `$89.00` 结账单顺着往下追，很多增长系统的账是怎么算糊的，一眼就能看明白。

假设用户 `user_alice` 账户里刚领到一张 `$20.00` 的新客立减券（`welcome_20`），结账时购物车总额 `$89.00`，她抵扣掉这 `$20.00` 赠金，银行卡通过 Stripe 实付 `$69.00`。如果业务数据库里只有一张带可变字段的 `user_credits` 表，结账代码写起来极省事：订单表记一笔实付 `$69.00`，钱包表直接执行一句 `balance -= 2000`，完事。

可等第二天财务跑对账，或者这笔单子紧接着又发生了退款，三笔账立刻全缠在了一起。第一笔糊涂账在**订单收入**上：这单的商品成交总额明明是 `$89.00`，只因为用了赠金抵扣，订单收入却被记成了实收现金 `$69.00`，那 `$20.00` 营销补贴到底算收入减项还是推广费用，流水里根本看不见。第二笔糊涂账在**未核销负债和预算池**上：在 `user_alice` 结账之前，平台已经承诺欠她 `$20.00` 可用权益（这是待履约负债 `committed_outstanding`）；核销之后，它才变成真正烧掉的营销支出（`spent_realized`）。把这两件事全压进一个余额数字里，预算管理员既不知道还有多少已发出但未花掉的潜在负债，也没法在预算池触顶时准确暂停发券。第三笔糊涂账最致命，发生在**退款与比例追回**阶段：如果这笔 `$89.00` 订单带出了一笔返现奖励，而用户在申请退款前已经把返现花掉了，或者只发生了一半金额的部分退款，朴素的 `balance -= 2000` 要么把用户钱包强行扣成负数、要么在余额不足时直接吞掉差额，把本该挂账追索的风控损失悄悄抹平了；更糟的是，如果一条归因回调晚到了三天，而活动规则昨天刚改过门槛，直接重算还会把老订单套进新规则里。

我在 [《一个营销活动是怎样变成增长系统的：从交易事实到可审计权益》](/writing/2026/08/referral-rewards-fraud-control/) 里拆过这道边界：促销工具只管算购物车折扣，金融核心账本只管搬运资金，中间刚好空出一块无人看管的灰色地带。为了把活动规则、延迟归因和复式平账接在一起，我写了 [incentive-ledger](https://github.com/Liyuk/incentive-ledger)（当前 `v1.3.0`）：底层是用 Python 3.12 标准库写的四账本复式记账内核，前端是编译成单文件 HTML 的 TypeScript 六视图 [在线控制台](https://liyuk.github.io/incentive-ledger/)（支持右上角 `中文 / EN` 一键切换），专门把这一笔从发券、核销到部分退款追回的全链路拆开验真。

## 把一条单据拆进四个互不越权的账本

解决 `balance -= 2000` 混账的第一步，不是多加几个状态枚举，而是先承认系统里流转的根本不是同一类钱。内核从模型上把外部现金、用户钱包权益、营销预算池和结账算价拆成四个边界严格的账本，并在入口处架了一道三时间戳闸门，专门拦截乱序和迟到的回调事件。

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

整套内核全部用整数分（`cents`）记账，在类型校验入口直接拒绝浮点数（`float`），避免多笔小额补贴与比例拆单累计出几分钱的舍入漂移。四个账本各自守住一条硬边界：

1. **`CashSettlementFact` 只读消费外部现金事实。** 支付结算（`payment_settled`）、退款（`refund_settled`）和拒付（`chargeback_settled`）只从支付网关事件导入。风控冻结账号或活动追回奖励时，绝不允许回头改写用户已经支付订单的现金记录。上面那笔 `$89.00` 结账单里，`CashSettlementFact` 只认实际走 Stripe 清算的 `$69.00` 现金和对应手续费，不把 `$20.00` 平台券混成银行进账。
2. **`EntitlementLedger` 用带过期时间的 FIFO 批次管理权益。** 积分、返现、定向券和额度不会揉进一个总数字，而是按发放批次（`EntitlementLot`）建账。核销时按先到期先消耗（FIFO）依次扣减，严格满足守恒公式 `available = granted + adjusted - used - expired - frozen - reversed`。这就能回答“那 200 个积分什么时候失效的、哪一笔订单扣掉了哪一批次的券”。
3. **`BudgetLedger` 分离已承诺负债与已核销支出。** 当系统给 `user_alice` 发出 `$20.00` 券时，预算池先记一笔 `RESERVE`，把资金从可用额度转入 `committed_outstanding`（发出去还没用掉的承诺负债）；等她真正拿这 `$20.00` 结账时，才执行 `REALIZE`，把这 `$20.00` 从 `committed_outstanding` 划转到 `spent_realized`。可用预算始终遵循 `available_budget = allocated - committed_outstanding - spent_realized - frozen + returned`，一旦可用额度见底就自动把活动置为暂停。
4. **`PriceSnapshot` 把算价收据永久锁在 `occurred_at`。** 从 `Quote -> Commit -> Charge -> Settle` 生成的算价快照，与事件实际发生时间 `occurred_at` 对应的 `CampaignVersion` 和互斥组（`exclusivity_group`）永久绑定。每条入站事件同时携带 `occurred_at`（业务发生时间）、`received_at`（网关到达时间）和 `decided_at`（决策时间）。哪怕广告渠道的转化回调迟到了三天，也不会拿今天改过的新版活动门槛去重算三天前的旧订单；重复回调（`duplicate_event`）、超窗迟到（`window_late`）、跨渠道归因冲突（`reattribution_conflict`）、金额/状态不匹配以及追回缺口（`clawback_deficit`），统一落入结构化的 `ReconciliationDiff` 差异队列，并且把概率性的多触点归因权重隔离成只读的 `MEASUREMENT` 数值类别，严禁它直接改写账本。

回到开头最棘手的退款追踪。当 `refund_settled` 到账时，`src/incentive_ledger/clawback.py` 里的 `apply_proportional_clawback` 先用高精度 `Decimal` 算出累计退款比例 `min(1, 累计退款 / 原订单实付总额)`（按 `ROUND_HALF_UP` 取整到目标应追回单元数，再减去已追回和已挂账的缺口，避免二次退款重复扣减）。紧接着按三步走：先逆向冲销原本就被风控冻结的批次额度（`REVERSE`）；再把用户钱包里还没花掉的可用批次先冻结（`FREEZE`）后冲销（`REVERSE`），同时把这部分回收的承诺额度通过 `release_commit` 退回 `BudgetLedger`；最后，如果用户在退款前已经把返现花掉了一部分，导致 `recovered < delta_owed`，内核绝不会把钱包余额扣成负数，而是把差额显式生成一条 `clawback_deficit` 差异工单，留给人工调账或后续抵扣。凡是人工豁免追回或手工调账提案（`PENDING_APPROVAL`），都强制过一道四眼审批闸门（`approver_id != proposer_id`），一个人提交不能自己批。

## 在六个控制台视图里逐行验算这笔账

只靠 CLI 打印汇总数字，很难直观核对每一行借贷是怎么平账的。前端控制台参照 Modern Treasury Ledgers、Stripe Billing Credits 和 Talon.One 的日常操作视图，把这笔 `$89.00` 结账和退款链路铺在了六个互相联动的页签里。

在 **Overview（`?tab=overview`）** 顶部能直接看到累计发放赠金、已核销使用、未核销负债余额与已追回风控金额；四个快捷操作按钮（`+ Issue $20 Credit`、`Checkout $89 Order`、`Refund & Clawback`、`Hold / Freeze Account`）会实时往浏览器内复式账本写入不可变凭证。比如先点一次发放 `$20.00` 券，再点一次 `$89.00` 结账，切到 **Chart of Accounts（`?tab=accounts`）**，就能看见会计五大类科目表（`ASSET`、`EXPENSE`、`LIABILITY`、`REVENUE`、`EQUITY`）下每个账户的 `Pending`、`Posted` 与 `Available` 余额同步变化——尚未过 24 小时冷却期的奖励只停在 `Pending` 列，不会混进可提现或可抵扣余额里。

点进 **Journal Entries（`?tab=journal`）** 选中刚才那笔结账凭证 `je_00014`，右侧滑出的复式流水详情抽屉会把借贷两边摊开核对到 `$0.01`：借方记 `Stripe Settled Cash Clearing` `$69.00` 加 `user_alice Credit Wallet` `$20.00`，贷方记 `Settled Order Revenue` `$89.00`，借贷差额严格为 `$0.00`，旁边附带 `idempotency_key`、`correlation_id` 与原始 JSON 载荷。收入按完整交易额确认，钱包负债消减 `$20.00`，银行清算现金实增 `$69.00`，三本账一次对齐。

![Journal Entries 视图与右侧流水详情抽屉：展示 je_00014 结账分录的借贷平衡核验、幂等键与 JSON 载荷](/images/projects/incentive-ledger/journal-inspector.webp)
*Journal Entries 页签（`?tab=journal`）：打开 `je_00014`（`$89.00` 结账单）后，右侧抽屉核对 `Stripe Settled Cash Clearing ($69.00) + user_alice Credit Wallet ($20.00) == Settled Order Revenue ($89.00)`。*

如果不想只看单笔固定金额，切到 **Campaigns & Simulator（`?tab=campaigns`）** 可以用顶部的实时结账试算器调参数：拖动购物车金额（`$25` 到 `$300`）、叠加 `WELCOME20` 优惠码、切换用户等级（`New / Standard / VIP`）并勾选 FIFO 钱包扣减，下方会立刻按叠加顺序重算现金实付、补贴成本与单笔净毛利（例如 `$120.00` 订单叠满优惠后会直接标出 `LOW MARGIN (3.6%)` 预警），确认后可以一键过账进实时账本，和 `welcome_20`、`q4_vip_cashback`、`referral_25`、`loyalty_2x`、`flash_credit_250`、`social_invite_40` 六个活动预算池的占用进度条联动。

![Campaigns & Simulator 视图：展示实时结账算价试算器、折扣叠加顺序、净毛利预警与活动预算池状态](/images/projects/incentive-ledger/campaigns-calculator.webp)
*Campaigns & Simulator 页签（`?tab=campaigns`）：`$120.00` 购物车叠加 `WELCOME20`、VIP 等级折扣与 FIFO 钱包赠金后触发 `LOW MARGIN (3.6%)` 预警，下方同步列出各活动互斥组与预算池余额。*

到了 **Clawbacks & Risk（`?tab=clawbacks`）**，页面内置了四组常见的对抗与退款现场：6 个账号共享同一设备指纹 `dev_fraud_ring_99` 的自邀请环、4 分钟内把 `$200.00` 购物车拆成 3 单套取 `$60.00` 赠金的阈值套利、`user_carol` 原单 `$185.00` 发生 `$100.00` 部分退款触发 `$20.00` 按比例追回，以及高留存 VIP 客户退货时的 `$15.00` 服务豁免审批。点击处理后生成反向冲销或冻结凭证（`liab:held_frozen`），同时保留四眼审批队列。最后切去 **Reconciliation（`?tab=reconciliation`）**，页面按会计恒等式 `Assets + Expenses = Liabilities + Revenue + Equity` 实时拉出试算平衡表，确认 `Difference = $0.00` 与五项守恒不变量全部通过，也支持直接导出完整复式流水 CSV、试算表 JSON，或者点开顶栏 **Embed Kernel** 查看 Python 嵌入代码。

## 为什么促销引擎和金融核心账本总隔着一层

在决定自己写这个内核之前，我按 2026 年 12 月各家公开仓库和商业文档，仔细看过四类现有工具，发现它们并不是不好用，而是各自站在断层的两边。

先看商业促销与忠诚度引擎，代表是 **Voucherify**（公开起价约 `$650/月`）和 **Talon.One**（企业级报价）。它们的规则编排器、Webhook 生态和运营控制台非常成熟，但接入意味着要把用户的购物车和行为上下文送进第三方云端；更重要的是，这类工具面向营销运营，通常不负责把用户未核销负债与已实现补贴费用拆进四本账里做复式试算，也没有内置“实验组减对照组”的增量净利润账本。

另一端是 **TigerBeetle**（Apache-2.0）、**Formance Ledger**（MIT 核心配 `$120K/年` 企业版）和 **Blnk**（Apache-2.0）这类金融级核心账本。TigerBeetle 的分布式原子转账能跑到极高的并发吞吐，Formance 的 Numscript 能把多腿分账写得很干净，但它们本质上是通用资金与会计存储原语——它们不知道什么叫绑定在 `occurred_at` 上的活动规则版本、什么叫互斥组、什么叫同设备聚簇风控冻结，也不会替你计算部分退款时的比例追回和缺口挂账。

开源社区里近一年也出现了更轻的促销方案，比如 TypeScript 写的自托管 Agent 优先引擎 **OfferKit**（MIT）。它把 `validate` 和幂等 `redeem` 拆得很干净，但它明确选择不处理逆向回滚——文档里写得很坦白，没有公开回滚接口，订单取消后不会自动冲销已核销的奖励，也没有预算负债台账。至于 **Medusa（`@medusajs/promotion`）**（MIT），它的 Workflows SDK 确实能把电商订单取消和促销回滚接起来，但促销模型深度绑定在 Medusa 自己的购物车和 ORM 数据表里，很难抽成一个独立内核，去服务既发 API 额度、又发积分和现金券的跨产品增长系统。

`incentive-ledger` 瞄准的正是这四类工具之间那段无人区：它不跟 TigerBeetle 拼几十万 TPS 的银行底层吞吐，也不跟 Medusa 抢购物车和商品目录，而是专心把赠金权益、预算负债、延迟归因和部分退款追回这四件事守在 `$0.00` 误差线上。

## 跑通对账校验，以及离生产数据库还差哪一步

在本地验证完整套内核和模拟数据时，不需要装任何第三方 `pip` 包（仅需 Python `>= 3.12`；如果要自己重新打包单文件控制台 `docs/index.html` 才需要 Node 24）：

```bash
git clone https://github.com/Liyuk/incentive-ledger.git
cd incentive-ledger

# 1. 运行 Python 标准库单元测试与集成测试
PYTHONPATH=src python3 -m unittest discover -s tests -v

# 2. 运行 30 天 6 活动确定性模拟，并校验 $0.00 试算守恒
PYTHONPATH=src python3 -m incentive_ledger demo
PYTHONPATH=src python3 -m incentive_ledger verify

# 3. 追踪部分退款追回、FIFO 过期批次与异常差异队列
PYTHONPATH=src python3 -m incentive_ledger trace u_clawback_demo
PYTHONPATH=src python3 -m incentive_ledger trace u_points_fifo
PYTHONPATH=src python3 -m incentive_ledger diffs --status open

# 4. 可选：类型检查并重新构建单文件静态控制台 docs/index.html
npm ci && npm run typecheck && npm run build:demo
```

仓库里的 `demo_gen.py` 在 30 天窗口（`2026-11-15` 至 `2026-12-14`）内执行了 402 条事件、226 笔现金事实、185 个发放批次、601 份算价快照和 8 条差异工单：累计发放赠金 `$6,414.00`（已核销 `$1,474.00`、未核销负债 `$4,900.00` 含风控冻结 `$200.00`、已追回冲销 `$40.00`）。拿其中的锚点账号 `u_clawback_demo` 来说，它收到 `$40.00` 赠金后提前消费了 `$25.00`，随后原单触发 50% 部分退款需要追回 `$20.00`——内核先把钱包里还剩的 `$15.00` 未核销余额冻结并冲回（`je_00011`），再把差出来的 `$5.00` 记成一条 `open` 状态的 `clawback_deficit` 工单，而整个过程里试算表差额与四账本漂移始终保持 `$0.00`；另一个锚点 `u_points_fifo` 则用来核验 14 天过期积分批次按 FIFO 顺序自动扣减。同时，`incentive-ledger` 还会按实验组与对照组的净增量利润（`treatment - control`）和边际递减约束辅助校验预算投放。`verify` 命令跑完五项守恒检查后，把内核嵌进自己的 Python 服务时，只需引入 `IncentiveKernel`、注册 `CampaignVersion` 并调用 `process_event()` 与 `verify_reconciliation()`；想先用鼠标点一遍整套凭证和试算表，也可以直接打开预载了 12 笔合成流水的 [在线控制台](https://liyuk.github.io/incentive-ledger/)。

目前项目为 `v1.3.0`（`active`），Python 标准库测试集、30 天确定性对账校验和严格 TypeScript 编译都保持通过。但如果准备把它放进真实的多节点生产系统，离直接接上生产数据库还差几块关键拼图，这里不遮掩：

1. **当前是进程内内存存储，没有附带生产数据库表迁移和行级锁。** 账本状态目前存在内存数据结构与 JSON/CSV 导出里；真正在多 Worker 环境下抢扣同一个营销预算池或保证 `idempotency_key` 绝对幂等时，必须把账本分录、预算池余额和幂等键落进 PostgreSQL 事务表，并用唯一约束加上 `SELECT ... FOR UPDATE` 行级锁兜底并发竞争。
2. **浏览器控制台只是同步演练镜像，不是生产真相源。** 前端 `web/src/engine.ts` 的作用是在单文件页面里交互拆解凭证借贷和试算平衡结构，线上业务记账和结算对账必须只认 Python 侧的 `IncentiveKernel` 与 `verify_reconciliation()`。
3. **它刻意不碰支付清算与电商交易本体。** `incentive-ledger` 不是支付网关或银行清算通道（不做银行卡收单、ACH 划扣或资金托管），不是带 SKU 目录、库存和物流的完整电商后台，不发邮件或短信触达，也不处理创作者 W-9/1099 报税与代付。如果遇到以上需求或想补充更刁钻的跨期退款对抗案例，可以在 [GitHub 仓库](https://github.com/Liyuk/incentive-ledger) 继续讨论。

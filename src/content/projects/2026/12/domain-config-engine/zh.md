---
title: "domain-config-engine：四域逻辑耦合治理与不可变契约引擎"
seoTitle: "domain-config-engine：四域配置耦合治理引擎"
description: "基于 Node 24 与严格模式 TypeScript 的四域配置治理引擎，把交易、营销、资金与分佣拆成只读不可变契约流水线，在 PR 合并前拦截双重补贴出血、未结清先分佣与 HTTP 200 静默故障。"
primaryQuery: "四域逻辑耦合治理与多国家配置引擎"
searchIntent: project
relatedQueries: ["交易营销资金分佣耦合治理", "多国家配置继承与字段溯源", "CI 配置爆炸半径门禁", "防止配置系统变成影子交易引擎"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/domain-config-engine
websiteUrl: https://liyuk.github.io/domain-config-engine/
highlight: "开源 · 四域耦合护栏与演练台"
hero:
  src: /images/projects/domain-config-engine/hero.webp
  alt: "domain-config-engine v2.0.0 四域逻辑耦合治理演练台：左侧切换英国 Web 端大促分佣场景与故障注入按钮，右侧展示交易、营销、资金、分佣四份不可变契约与单笔经济账"
  caption: "演练台总览视图（?tab=overview）：切换国家、渠道与场景后，四域契约流水线与平台单笔经济账会按整数分实时重算。"
draft: false
tags: [open-source, typescript, architecture, systems-design, governance, provenance, risk-management]
translationKey: 2026/12/domain-config-engine
---

做跨国交易平台，最贵的账单往往不是服务器账单，而是那种全链路返回 HTTP 200 OK、监控面板一片绿灯、直到第二天财务对账才看出来的静默漏钱。

以前我以为配置出事无非是 JSON 写错了格式或者缓存没刷掉，后来接手多地区电商和达人分佣系统才发现，真正放血的故障在单个系统里全都合法。第一类我叫它“双重补贴出血”：大促前一天，营销侧上线了一张平台全额承担的 20% 优惠券，与此同时，分佣侧的规则还是按折前原价给达人结 15% 佣金。客户少付了钱，达人却按原价拿走分成，平台里外里把利润贴穿，而营销后台和分佣后台各自校验自己的规则时都没有报错。第二类是“未结清先打款”：交易域在某个市场开着 14 天自助极速退款，或者在东南亚跑着货到付款（COD），可分佣域的配置依然写着下单次日 `T+1` 或 `order_placed` 节点就释放可提现佣金。等包裹拒收或者买家第十天申请退款时，佣金早就被达人提走了。

这两类事故的共同根源，我在 [《让差异停留在配置层：多业务域平台的架构设计》](/writing/2026/08/configuration-driven-multi-domain-platform/) 和 [《共享核心与本地变化：多地区系统怎样演进》](/writing/2023/03/shared-core-and-local-variation/) 里拆过一次：平台缺的通常不是一个存 JSON 的键值库，而是业务域之间的写权限边界和跨域组合不变量。顺着那两篇里的判断，我写了 [domain-config-engine](https://github.com/Liyuk/domain-config-engine)（当前 `v2.0.0`），基于 Node 24 原生运行环境与严格模式 TypeScript，把 **交易（`trade`）、营销（`marketing`）、资金清结算（`funds`）、分佣分账（`commission`）** 四个域的耦合约束做成了可执行的契约流水线、GitHub Actions PR 门禁，以及能直接在浏览器里注入故障的 [在线演练台](https://liyuk.github.io/domain-config-engine/)。

## 为什么单域开关拦不住跨域改坏

如果平台只需要存“英国支持 Apple Pay、日本商品页含税 10% 展示”这种互相独立的布尔值或常量，把规则放进扁平的 Feature Flag 服务或者数据库 JSON 字段里就够了。麻烦一旦变成 `if country == UK and channel == web` 散落在各处，扁平开关就会在三个地方同时失控。

首先是**条件被重复解释**。页面读一次请求头里的国家码，交易算价再读一次 IP 归属，营销和资金各用各的地区映射表。哪怕初始逻辑一致，只要某一个域单独改了口径，下游就会在 HTTP 200 OK 的掩护下默默分叉。跨国支付里的本地细节尤其容易放大这种分叉：日元是 0 位小数，印尼盾在 Adyen 上是 0 位小数而到了 Stripe 上却要求 2 位小数且末两位必须为 `00`；异步支付的到账周期也完全不同，美国 ACH 要 4 天、日本 Konbini 便利店付款要 3 天、欧洲 SEPA 要 `T+6`。如果把本地化当成字符串替换，下游拿到 `checkout.session.completed` 就直接放行发货或结佣，坏账就这么产生了。

其次是**越权修改和继承失真**。营销活动为了冲单，在自己的 PR 里顺手把 `funds.settlement.hold_days` 改成 `1`，或者把英国站的 3DS 风控等级从 `2` 降成 `0`；而在白名单继承上，常见的配置中心要么整组覆盖（`override`），要么只许累加（`additive_union`）。碰到“欧盟区允许 SEPA 转账，英国子市场必须把 SEPA 剔除，同时严禁产品线私自加上未过审的 `crypto_voucher`”这种场景，加法和全量覆盖都解决不了。更麻烦的是内部节点 ID 泄漏：如果业务代码直接硬编码了配置树里的某个地区节点编号，一旦将来拆出嵌套子市场，这些条件判断就会静默失效。

第三个坑更隐蔽：**配置被写成了影子交易引擎**。一旦配置字段里开始出现 `price * 0.8 - tax`、深层条件嵌套或者跨服务状态依赖，配置系统就不再是参数边界，而是绕开了代码评审与单测的线上交易代码。就像行业里出过的几起知名开关事故——Knight Capital 因部分部署复用旧开关位在 45 分钟内亏损 4.4 亿到 4.6 亿美元，Slack 因回滚布尔开关后残留代理状态导致 6 小时故障——没有归属人、过期复核日期和复杂度上限的扁平开关，迟早会变成没人敢动的地雷。

为了把这三件事一次钉死，`domain-config-engine` 没有继续堆一层通用规则引擎，而是先把 27 个配置键按三个正交轴收进 `src/layers/registry.ts`：`作用域层级（global -> region -> country -> channel）`、`四个隔离语义层（Capability / BusinessPolicy / Presentation / Orchestration）`，以及 `四种合并策略（override / additive_union / restricted_intersect / locked_floor）`。每条配置键都在注册期强制声明 `owning_domain`、所属语义层、默认安全回退值 `default_value`、`ttl_or_review_date` 和 `blast_radius`（`money` / `entitlement` / `safety` / `privacy` / `high_traffic` / `cosmetic`），其中 `money`、`safety` 与 `privacy` 会自动派生为 `critical` 风险等级。同时，它给四个核心业务域划出了不可跨越的写权限表：

| 业务域 | 归属事实 | 只读上游契约 | 严禁改写 |
| --- | --- | --- | --- |
| **交易域（`trade`）** | 报价币种、法定税制口径与税率、履约状态机、退款窗、COD 上限 | `RuntimeContext` | 营销补贴分摊、资金 `T+N` 账期、分佣计算公式 |
| **营销域（`marketing`）** | 折扣比例、券叠加开关、平台/商家补贴分摊、活动横幅 | `TradeQuoteContract` | 法定税制展示、`funds.settlement.*`、分佣基数与触发节点 |
| **资金域（`funds`）** | 允许支付方式、3DS/KYC 最低底线、通道费率、`T+N` 清算账期 | `Trade` + `Marketing` 契约 | 优惠券折扣、达人佣金比例、售后退款窗时长 |
| **分佣域（`commission`）** | 分佣基数口径、达人费率、打款账期与触发事件、退款追回开关 | `Trade` + `Marketing` + `Funds` 契约 | 税制口径、补贴承担比例、支付风控验证底线 |

这里有三条很硬的结构限制：`Capability` 层只能放布尔能力开关，`Orchestration` 层只允许受控的阶段列表（`orchestration.order.stages`），`Presentation` 层在结构上禁止出现任何算价或结算逻辑。任何 PR 只要试图修改不属于自己 `author_domain` 的键，或者在展示层引用交易/资金字段，注册表的 `assertDomainWriteAccess` 与静态校验就会直接判错。至于继承求值，`resolveSchemaCell`（`src/resolver/engine.ts`）严格按 `schema default -> global -> region -> country -> channel` 与条件分面精确度（`industry` / `user_state` / `campaign_stage`）单遍推进：`restricted_intersect` 只允许子市场从父级白名单做交集扣减，把企图越权塞进来的条目记入 `blocked_additions` 并告警；而 `locked_floor` 遇到子市场试图把数值压低到 `floor_value` 以下时，会直接记录 `locked_clamp` 并由 linter 拦截，保住合规与安全底线。

## 四域不可变契约流水线、跨域守卫与 30 单元爆炸半径

光靠静态写权限表还不够，因为文章开头那两类资损事故里，营销域改自己的折扣，分佣域改自己的基数，谁都没有越权写对方的字段。要把“单域各自合法、合起来一起亏钱”的组合挡在合并之前，必须让四个域按固定顺序消费上游冻结后的契约，并把整条链路接进 PR 检查。

```mermaid
flowchart TB
    Ctx["Single-Pass Resolver\n(SHA-256 RuntimeContext + 4 Merge Strategies)"] --> Pipeline
    subgraph Pipeline["Immutable 4-Domain Pipeline (Integer-Cent Math)"]
        direction LR
        T["1. Trade\nTradeQuoteContract\ncurrency, tax basis, refund, COD cap"] --> M["2. Marketing\nMarketingPromoContract\ndiscount %, subsidy split, banner"]
        M --> F["3. Funds\nFundsSettlementContract\npayment rails, 3DS floor, T+N hold"]
        F --> C["4. Commission\nCommissionPayoutContract\nbase formula, payout hold, clawback"]
    end
    Pipeline --> Gate["CI Guardrails (dce lint)\nDomain Write ACLs · Coupling Invariants · 30-Cell Diff"]
    Gate -- "Pass & 2-Person Sign-off" --> Release["10-State Canary Release & OFREP v1\n(O(1) Rollback on Silent 200 Drops)"]
    Gate -- "Cross-Domain Bleed or Cost > 20" --> Block["PR Blocked Before Merge"]
```

在 `src/orchestration/pipeline.ts` 的 `evaluateDomainPipeline` 里，每个请求只在边缘被解析一次，把国家、行业、渠道、用户状态和活动阶段归一化成带 SHA-256 指纹的不可变 `RuntimeContext`，随后严格按单向流水线求值，并把每份产出的契约用 `Object.freeze()` 冻结。全程使用整数分（integer cents）和基点（bps）计算，杜绝浮点数在不同币种和税率折算中出现精度漂移。如果哪条规则企图在配置里直接读取未归一化的原始请求头或 IP 谓词（`raw_attribute_reads`），`DCE_RAW_ATTRIBUTE_LEAK` 会直接阻止这种绕过 `RuntimeContext` 的写法。

拿一套英国 Web 端 `$200.00`（`20000` 分）的零售订单来走一遍这条流水线，就能看清耦合漏钱是怎么被算出来的。第一步，`TradeQuoteContract` 锁死英国法定含税模式（`tax_inclusive`）和 20% VAT（`2000` bps）：反算出税基 `16667` 分、应缴税额 `3333` 分（`$33.33`），买家标价总额为 `20000` 分；同时定下退款窗口和履约状态机（`online_preauth` 或 `cod_delivery_confirm`）。第二步，`MarketingPromoContract` 只读这份交易契约，如果此时配了 20% 折扣且由平台全额承担（`platform_100`），优惠额为 `4000` 分（`$40.00`），买家实付降到 `16000` 分（`$160.00`），但营销域完全碰不到税额和账期。第三步，`FundsSettlementContract` 读取前两份契约，用 `restricted_intersect` 从欧盟支付列表里减去 `SEPA`，校验 `funds.fraud.verification_floor >= 2` 的不可降级锁（`locked_floor`），再按 `290` bps 算出 `464` 分（`$4.64`）通道手续费与 `16000` 分净入账现金。

走到第四步 `CommissionPayoutContract`，分歧就显形了。如果分佣基数选的是 `net_after_promo_and_tax`（`16000 - 3333 = 12667` 分），哪怕按 15% 算佣金，达人拿走 `1900` 分（`$19.00`）；可一旦分佣配置被改成了 `gross_pre_promo`，佣金基数立刻跳回折前含税总额 `20000` 分，达人单笔拿走 `3000` 分（`$30.00`），每单平白多流出 `$11.00`。再把整数分单位经济账摊开在桌面上：

`net_settled_cash - tax_remittance - processing_fee - platform_promo_subsidy - creator_commission = platform_net_margin_cents`

按这个口径扣完 `3333` 分税款、`464` 分通道费、`4000` 分平台补贴和 `3000` 分达人佣金后，平台侧仅剩 `5203` 分（而且这还没扣除给商家的货款结算）。`src/guardrails/linter.ts` 里的 `dce lint` 不会等到财务月底算账才告警，而是在求值阶段直接抓出几类跨界故障码：

- **`DCE_CROSS_DOMAIN_WRITE`**：变更作者域与字段的 `owning_domain` 不一致（例如营销 PR 修改 `funds.settlement.hold_days`），在静态检查第一关直接拦截。
- **`DCE_MARGIN_DOUBLE_BLEED`**：一旦出现平台全额补贴（`platform_100`）且折扣 `>= 15%`，同时分佣基数设为 `gross_pre_promo`，或者流水线算出的 `platform_net_margin_pct < 5%`，合并门禁直接阻断。
- **`DCE_PAYOUT_BEFORE_SETTLEMENT`**：只要 `commission.payout_hold_days < max(funds.settlement.hold_days, ceil(refund_hours / 24))`，或者市场开启了 `cod` 支付方式而分佣触发事件却设成 `order_placed`，立刻报错。
- **`DCE_CLAWBACK_RISK_UNPROTECTED`**：自助退款窗口大于 0 但 `commission.clawback_on_refund = false`，或者 `trade.cod.max_order_usd > 150` 且资金风控底线 `< 2`，同样禁止合入；如果印尼或全局配置把无强 KYC 下的 COD 上限拉过 `$300` 或 `Rp 3,000,000`，`DCE_RISK_CEILING_EXCEEDED` 也会一起拦下。
- **结构与静默故障守卫**：`DCE_LOCKED_FLOOR_VIOLATION` 拦住试图把安全/隐私底线往低调的覆盖；`DCE_STATUTORY_TAX_DISPLAY` 禁止在英国（VAT）、日本（税込 10%）和新加坡（GST 9%）把法定含税展示切回 `tax_exclusive`；`DCE_SILENT_200_CONTRACT_DROP` 专盯展示层和支付供给——如果某条配置把 `presentation.product_card.fields` 里的 `price` 或 `currency` 删掉且没有兜底协议，或者 `restricted_intersect` 把某市场可用支付方式收窄到 0 个，哪怕接口依然返回 HTTP 200 OK，PR 也会被拦下；而 `DCE_SHADOW_TRANSACTION` 与规则复杂度预算（`Explanation Cost` 按 `条件深度 × 3 + 跨域引用 × 5 + 耦合字段 × 2 + 表达式变异 10 + 外部状态依赖 × 4` 计算，超过 `12` 发出警告、超过 `20` 直接失败）专门阻止团队把交易逻辑塞进配置值里。此外，`DCE_ZERO_HIT_STALE_RULE` 与 `DCE_EXPIRED_RULE_TTL` 会定期提醒清理 30 天零命中或过期的临时规则；旧版 `commerce.*` 与 `growth.*` 规则键也保留了兼容校验，迁移期不用推翻存量配置一次重写。

单条上下文通过检查还不算完。改一条全局规则或区域规则，真正危险的是波及意料之外的市场。引擎内置了一张 `30` 单元的运行时上下文矩阵：`US / UK / JP / SG / ID` 5 个市场 × `retail / digital_goods / b2b` 3 类商品 × `app / web` 2 个客户端。在 PR diff 阶段（`computeBlastRadiusDiff`）和浏览器工作台的 **CI Guardrails & Cross-Domain Rules** 页签（`?tab=guardrails`）里，每改一条规则，30 个格子会逐一对比修改前后的解析结果、命中作用域和被 `restricted_intersect` 或 `locked_floor` 拦截的越权值。另外，当同一条区域覆盖值在 `3` 个以上市场原样重复出现时，`dce promote` 会提示将其收拢回 `global` 共享核心——把 [《共享核心与本地变化》](/writing/2023/03/shared-core-and-local-variation/) 里“三条以上稳定复现再抽公共层”的经验做成了一条可执行命令。

![Tab 3 CI Guardrails & Cross-Domain Rules 视图：加载双重出血预设后在 30 单元爆炸半径矩阵上触发 CI PR MERGE GATE BLOCKED 拦截](/images/projects/domain-config-engine/guardrails.webp)
*CI Guardrails 页签（`?tab=guardrails`）：将 `commission.base_formula` 设为 `"gross_pre_promo"` 并配 20% 平台补贴后，30 个市场×品类×渠道单元全部标红，合并门禁直接输出错误码并阻断合并。*

过了静态门禁进入发布阶段，高风险变更会走 `src/release/state-machine.ts` 里的 10 状态发布流：`Draft -> Validating -> PendingReview -> Scheduled -> Canary -> Active`，外加 `Deprecated`、`Archived`、`Rejected` 与 `RolledBack`。凡是 `blast_radius` 落在 `money`、`safety` 或 `privacy` 的规则变更，必须拿到 `domain_owner` 和 `regional_lead` 两个不同真人的独立批准（`domain_owner !== regional_lead`）。如果团队接了 `--mcp` 让 AI Agent 协助运维，Agent 只能跑只读溯源排查或提交 `Draft` 提案，任何试图审批或激活发布的操作都会立刻抛出 `AGENT_APPROVAL_FORBIDDEN`。到了 `Canary` 阶段，默认阈值对 `silent_200_price_drops` 和 `entitlement_mismatches` 都是零容忍（`0`），一旦传入的 `CanaryMetrics` 出现价格跌落、归因掉落超 `2%` 或 5xx 超 `0.5%`，引擎就在 O(1) 时间内切回上一个不可变 `snapshot_hash`；而对外给业务服务消费时，`projectToDomainConsumer()` 和 `evaluateOfrepBulk()` 会把内部配置树节点 ID 剥离干净，只返回业务契约 DTO 与标准化的作用域标签，防止业务代码把内部树结构硬编码进去。

## 和 LaunchDarkly、Shopify Markets、OPA、OpenFeature 的边界对照

动手写这个内核之前，我按 2026 年 12 月的公开文档和架构定位，对照过四类团队在多地区配置治理上最常拿来用的方案，看看各自究竟能管到哪一步、又在哪里会撞墙。

**LaunchDarkly** 是功能开关领域的成熟商业方案，拥有完善的控制台、30 多种语言 SDK、灰度发布流和过期开关清理提醒。但它的底层心智模型是扁平的 Flag 与 JSON Payload，并不原生区分 `Capability`、`BusinessPolicy`、`Presentation` 和 `Orchestration` 四层语义，也没有 `override` 与 `restricted_intersect` 并存的区域市场继承树；更实际的一点是，审批流和强发布控制大多绑定在企业版套餐里，而且它默认不管业务字段之间的资损耦合。

**Shopify Markets** 反过来把“市场上下文与领域核心分离”做到了行业标杆：用 `@inContext` 解析国家、币种与本地目录，把展示币种、店铺本位币和结算币种拆得清清楚楚。但它的前提是整套业务跑在 Shopify 自己的电商体系里，管不到独立部署的达人分佣、搜索排序或资金风控服务；同时 Shopify 官方文档也记录了一个继承局限——子市场无法从父级加法目录里反向扣减单个条目，而且早期硬编码 `market.id` 或 `handle` 的集成方式在嵌套子市场引入后已进入弃用迁移周期（2025 年 4 月弃用，2027 年 1 月移除），这也正是 `domain-config-engine` 坚持对外剥离内部节点 ID 的直接动因。

**OPA（Open Policy Agent / Rego）** 作为 CNCF 毕业的无状态策略评估引擎，非常适合用声明式策略做单次决策求值（`PDP`），单元测试和 Wasm 分发体系也很扎实。但它只解决“给定输入，这段策略返回什么”，不提供四层配置注册表、字段级市场继承溯源，也不自带双人异角审批与 `Canary` 静默故障回滚的状态机。如果真要拿 Rego 管四域耦合，控制面、爆炸半径 Diff 和溯源链路还是得从零自己搭。

**OpenFeature（及其远程求值协议 `OFREP`）** 则是 CNCF 孵化的供应商中立标准，定位很明确：让业务代码通过统一 API 消费下游运行时开关，而不是充当上游配置治理与 PR 资损检查器。所以 `domain-config-engine` 没有去另起炉灶发明一套客户端协议，而是把重心放在上游边界、四域契约求值和 CI 门禁上，最后由 `src/adapters/ofrep.ts` 直接导出符合 OpenFeature / OFREP v1 规范的求值载荷给下游消费。

## 接入 GitHub Actions PR 门禁与边界说明

如果想先看看四条规则在真实场景里是怎么互相咬住的，可以直接打开 [在线演练台](https://liyuk.github.io/domain-config-engine/)（右上角支持 `中文 / EN` 切换）：在左侧选好市场（`US / UK / JP / SG / ID`）、渠道和订单金额，点一下故障注入区的红色预设按钮，就能看到右侧四份契约卡片、整数分单位经济账以及 `?tab=guardrails` 里的 30 单元矩阵同时触发拦截；顶栏的 **CI PR Gate Snippet** 也能直接复制仓库里的 [GitHub Actions 工作流](https://github.com/Liyuk/domain-config-engine/blob/main/examples/github-action/dce-lint.yml)。

接入现有仓库的 PR 门禁时，甚至不用先克隆整套源码，直接在 CI 步骤里跑一条 `npx` 检查即可；本地开发或集成进 TypeScript 工程（需要 Node `24.18.0`）时，核心入口是 `evaluateDomainPipeline(registry, rules, context, orderGrossUsd)`：

```bash
# 在已有业务仓库的 CI 中做合并前严格门禁校验
npx --yes --package=domain-config-engine@^2.0.0 dce lint --file config/domain-rules.json --strict

# 克隆本仓库运行全量类型检查与 34 项单测 / CLI / MCP 集成测试
git clone https://github.com/Liyuk/domain-config-engine.git
cd domain-config-engine
npm ci && npm run typecheck && npm test

# 解析英国 Web 端配置并仅导出 Trade 域契约 DTO
node bin/dce.mjs resolve --country UK --channel web --contract trade

# 查看英国 Web 端支付方式经 restricted_intersect 收窄后的字段溯源
node bin/dce.mjs resolve --country UK --channel web --key funds.payment.allowed_methods --explain

# 模拟双重出血、提前打款、30 单元爆炸半径 Diff 与 Canary 静默故障回滚
node bin/dce.mjs lint --scenario double_bleed
node bin/dce.mjs lint --scenario payout_before_settlement
node bin/dce.mjs diff --scenario silent_200
node bin/dce.mjs release --scenario uk_bnpl_rollout --canary-fail
```

项目目前处于 `v2.0.0`（`active`），通过了严格 `tsc --noEmit`、34 项 `node --test` 用例，以及无头 Chromium 在 `1440×900` 视口下覆盖 5 个市场、2 个端、4 类跨域故障和 4 个页签的交互验证。不过在把它接进真实的生产控制面之前，有三项工程现状和一条架构边界必须提前交代清楚。

工程现状上，第一，`ReleaseGovernanceEngine` 目前采用进程内内存快照与 JSON 导出，还没有附带 PostgreSQL 乐观锁表结构或 etcd/Redis 监听适配器，上生产需要把快照持久化接进事务存储；第二，四个语义层的键定义是在构建期 TypeScript 代码里通过 `LayerRegistry` 静态注册的，不支持运行期热加载外部 DSL 或 Wasm 插件；第三，`Canary` 阶段依赖外部传入结构化的 `CanaryMetrics` 快照来触发回滚，内置也不包含 Prometheus 或 OpenTelemetry 拉取进程，而 `node bin/dce.mjs --mcp` 暴露的 MCP 接口刻意只保留了只读诊断与 `Draft` 提案能力。

架构边界上更关键的一点是：**不是所有逻辑都应该塞进配置**。当一条规则的 `Explanation Cost` 超过 `20`，或者它需要表达多步履约状态迁移（比如先预授权再分批发货确认）、复杂循环计算和跨表事务锁时，它属于**领域插件、独立协议或领域状态机**，而不应该继续留在规则 JSON 里伪装成配置。同样地，`domain-config-engine` 刻意不做几件事：它不是给单国家小团队准备的简易布尔开关面板，不是做贝叶斯或 CUPED 显著性检验的 A/B 实验平台，不替代 Nacos、Apollo 或 Vault 管微服务连接与密钥托管，也不存储订单流水与财务总账。它只守住配置变更进入生产之前，交易、营销、资金与分佣四张契约之间那道不该被越过的线。

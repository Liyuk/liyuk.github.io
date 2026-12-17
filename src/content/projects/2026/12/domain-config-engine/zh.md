---
title: "domain-config-engine：四域逻辑耦合治理与不可变契约引擎"
seoTitle: "domain-config-engine：四域配置耦合治理引擎"
description: "零运行时依赖的 Node 24 与严格 TypeScript 四域配置治理引擎，把交易、营销、资金与分佣拆成只读不可变契约流水线，在 CI 合并前拦截双重出血、提前打款与 200 OK 静默故障。"
primaryQuery: "四域逻辑耦合治理与多国家配置引擎"
searchIntent: project
relatedQueries: ["交易营销资金分佣耦合治理", "多国家配置继承与字段溯源", "CI 配置爆炸半径门禁", "防止配置系统变成影子交易引擎"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/domain-config-engine
hero:
  src: /images/projects/domain-config-engine/hero.webp
  alt: "domain-config-engine v2.0.0 四域逻辑耦合治理演练台：左侧切换英国 Web 端大促分佣场景与故障注入按钮，右侧展示交易、营销、资金、分佣四份不可变契约与单笔经济账"
  caption: "在线演练台（?tab=overview）：切换国家、渠道与场景后，四域契约流水线与平台单笔经济账会按整数分实时重算。"
draft: true
tags: [open-source, typescript, architecture, systems-design, governance, provenance, risk-management]
translationKey: 2026/12/domain-config-engine
---

做跨国家、多业务域的电商或交易平台，最初很少有人专门立项写一个“配置引擎”。麻烦往往是从某个页面多了一句 `if country == UK and channel == web` 开始的：页面写一遍，交易算价写一遍，营销活动叠一层优惠券，资金清结算和达人分佣再各加一条规则。单看每一份配置都没毛病，接口返回也是健康的 HTTP 200 OK，第二天对账才发现账面在漏钱——要么营销发了一张平台全额承担的 20% 优惠券，分佣却还在按折前原价给达人结 15% 佣金（平台双重出血）；要么交易开着 14 天极速退款或货到付款（COD），分佣却在下单次日就把佣金打给了达人（坏账打款）。

这两类事故的根源我在 [《让差异停留在配置层：多业务域平台的架构设计》](/writing/2026/08/configuration-driven-multi-domain-platform/) 和 [《共享核心与本地变化：多地区系统怎样演进》](/writing/2023/03/shared-core-and-local-variation/) 里拆过一次：平台缺的通常不是一个存 JSON 的键值库，而是业务域之间的写权限边界和组合不变量。顺着这两篇里的判断，我写了 [domain-config-engine](https://github.com/Liyuk/domain-config-engine)（当前 `v2.0.0`），用 Node 24 原生工具链和严格模式 TypeScript 实现，保持零第三方运行时依赖，把 **交易（`trade`）· 营销（`marketing`）· 资金清结算（`funds`）· 分佣分账（`commission`）** 四个业务域的耦合治理做成了可运行的规则内核、CI 门禁和静态演练台。

## 为什么四域会互相改坏，以及不可变契约怎么拦住它们

如果只是把“英国站支持 Apple Pay、日本含税 10%”这类参数存进数据库，扁平的 Feature Flag 或 JSON 配置中心就能应付。真正让多国家平台出资损的，是上游一个开关改了口径，下游还在用旧前提算账，或者一个域直接越权改写了另一个域的字段。

`domain-config-engine` 用一条单向流水线和三轴求值模型把边界钉死：`作用域层级（global → region → country → channel）` × `四层语义隔离（Capability / BusinessPolicy / Presentation / Orchestration）` × `四种合并策略（override / additive_union / restricted_intersect / locked_floor）` → `不可变四域契约流水线`。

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

围绕这张结构，有四个设计决定刻意没有走常见配置中心的路子：

**一、下游只读上游冻结的契约，不能回写上游事实。** 在 `src/orchestration/pipeline.ts` 的 `evaluateDomainPipeline` 里，请求先在入口被一次性归一化成带 SHA-256 指纹的 `RuntimeContext`，然后严格按顺序求值：`TradeQuoteContract` 定下报价币种、税制口径、履约状态机、退款窗和 COD 上限；`MarketingPromoContract` 只读交易契约去算折扣和平台/商家补贴分摊，碰不到税法展示或账期；`FundsSettlementContract` 读取前两份契约，收窄可用支付方式、校对 3DS/KYC 底线锁并算出通道手续费和 `T+N` 净入账现金；最后 `CommissionPayoutContract` 读取前三者，用整数分算清达人佣金和平台单笔经济账：

`net_settled_cash - tax_remittance - processing_fee - platform_promo_subsidy - creator_commission = platform_net_margin_cents`

所有金额都在整数分（integer cents）上计算，避免浮点数在多币种和税率折算时出现四舍五入漂移。

**二、把写权限和跨域耦合检查提前到 PR 合并前。** `src/layers/registry.ts` 给 27 个配置键逐一标明了 `owning_domain`、所属语义层、合并策略、复核周期和 `blast_radius`（`money` / `entitlement` / `safety` / `privacy` 等）。`assertDomainWriteAccess` 会直接拦截跨界写入，而 `src/guardrails/linter.ts`（即 `dce lint`）专门检查单域看似合法、合起来才出事的组合：

| 门禁规则码 | 拦截的真实故障场景 | 触发条件 |
|---|---|---|
| `DCE_CROSS_DOMAIN_WRITE` | 营销 PR 顺手把 `funds.settlement.hold_days` 改成 1 | 变更作者域与字段 `owning_domain` 不一致 |
| `DCE_MARGIN_DOUBLE_BLEED` | 平台全贴 20% 券叠加折前原价 15% 佣金，或净毛利跌破红线 | `platform_100` 且折扣 `>= 15%` 配 `gross_pre_promo` 分佣，或 `platform_net_margin_pct < 5%` |
| `DCE_PAYOUT_BEFORE_SETTLEMENT` | 交易允许 14 天退款或 COD，分佣却在 `T+1` 或 `order_placed` 打款 | `commission.payout_hold_days < max(funds.settlement.hold_days, ceil(refund_hours / 24))`，或开启 COD 时按 `order_placed` 触发分佣 |
| `DCE_CLAWBACK_RISK_UNPROTECTED` | 退款后不追回佣金，或高额 COD 绕开安全验证底线 | 退款窗开启但 `clawback_on_refund = false`，或 `trade.cod.max_order_usd > 150` 且验证底线 `< 2` |

除此之外，linter 还会检查 `DCE_LOCKED_FLOOR_VIOLATION`、`DCE_STATUTORY_TAX_DISPLAY`、阻断影子交易表达式的规则复杂度预算（`Explanation Cost <= 20`），以及缺关键价格/币种展示契约的 `DCE_SILENT_200_CONTRACT_DROP`。同时它保留了对旧版 `commerce.*` Schema 的兼容校验，不必强迫现有规则一次全部重写。

**三、允许子市场用 `restricted_intersect` 做减法。** 常见市场继承模型往往只支持覆盖（`override`）或累加（`additive_union`），碰到“欧盟允许 SEPA，但英国市场需要剔除 SEPA，同时不能让业务方擅自加上未经批准的 `crypto_voucher`”就很难处理。`restricted_intersect` 允许子作用域合法收窄父级白名单，任何超出父级集合的新增条目都会在求值前报错。而对连续在 3 个以上市场出现一模一样覆盖值的字段，`dce promote` 会提示将其提升回 `global` 共享核心，对应 [《共享核心与本地变化》](/writing/2023/03/shared-core-and-local-variation/) 里“三条以上稳定复现再抽公共层”的判断。

**四、用 30 单元爆炸半径矩阵和 10 状态发布流兜底，且不把 AI Agent 放进审批席。** 数据集覆盖 `US / UK / JP / SG / ID` 5 个市场 × `retail / digital_goods / b2b` 3 类商品 × `app / web` 2 个端，一共 30 个运行时上下文单元。改一条全局规则或区域规则时，CI 门禁与浏览器工作台的 **CI Guardrails & Cross-Domain Rules** 页签（`?tab=guardrails`）会直接标出受影响的单元和每一格的前后对比。

![Tab 3 CI Guardrails & Cross-Domain Rules 视图：加载双重出血预设后在 30 单元爆炸半径矩阵上触发 CI PR MERGE GATE BLOCKED 拦截](/images/projects/domain-config-engine/guardrails.webp)
*CI Guardrails 页签（`?tab=guardrails`）：修改 `commission.base_formula` 为 `"gross_pre_promo"` 时，30 个市场×品类×渠道单元全部标红，合并门禁直接拦截并输出错误码。*

在发布治理侧（`src/release/`），高风险变更走完 `Draft → Validating → PendingReview → Scheduled → Canary → Active`（连同 `Deprecated`、`Archived`、`Rejected`、`RolledBack` 共 10 个状态），`money` / `safety` / `privacy` 级别修改要求 `domain_owner` 和 `regional_lead` 两人独立签字（`domain_owner !== regional_lead`）。通过 `--mcp` 接入的 AI Agent 只能做只读诊断和提交 `Draft` 提案，试图直接审批会立刻触发 `AGENT_APPROVAL_FORBIDDEN`。Canary 阶段一旦检测到 `silent_200_price_drops`，引擎按上一个不可变 `snapshot_hash` 在 O(1) 时间内回滚。对外输出时，`projectToDomainConsumer()` 和 `evaluateOfrepBulk()` 会把内部配置树节点 ID 剥离干净，避免产品代码耦合进配置树结构。

## 为什么不直接用 LaunchDarkly、Shopify Markets、OPA 或 OpenFeature

动工之前，我对照 2026 年 12 月的公开文档和产品能力，把四类最常被拿来当配置或规则底座的工具放在同一组约束下比了一遍：

| 方案 | 强项 | 面对四域耦合治理时的实际缺口 |
|---|---|---|
| **LaunchDarkly** | 成熟的 SaaS 控制台、30+ SDK、审批流与受控发布 | 底层是扁平 Flag/JSON 模型，没有 `Capability / BusinessPolicy / Presentation / Orchestration` 四层隔离，也不原生支持 `override` 与 `restricted_intersect` 市场继承；审批工作流只在企业版提供 |
| **Shopify Markets** | 多国家上下文解析、含税价格与市场目录继承做得非常扎实 | 强绑定 Shopify 自身的电商域，管不到独立的分佣、搜索或资金风控服务；子市场无法从父级加法目录里合法减去单个条目 |
| **OPA / Rego** | CNCF 毕业的无状态策略评估引擎（`PDP`），单元测试和 Wasm 分发成熟 | 只负责单次策略求值，没有四层配置语义、字段级继承溯源，也没有自带双人审批与 Canary 静默故障回滚的状态机 |
| **OpenFeature (`OFREP`)** | CNCF 孵化的供应商中立标准与远程求值协议 | 定位是下游标准求值协议，不是上游治理与资损检查工具；它适合做 `domain-config-engine` 的导出目标（`src/adapters/ofrep.ts`），而不是替代品 |

所以 `domain-config-engine` 并没有去重造一个远程 Flag SDK 协议，而是把重心放在上游边界、四域契约求值和 CI 门禁上，最后直接导出符合 OpenFeature / OFREP v1 规范的求值载荷给下游消费。

## 怎么上手用

想先直观看到四域怎么互相卡住，直接打开在线演练台（30 秒内能跑完一条事故链路）：

1. 打开 [domain-config-engine 在线演练台](https://liyuk.github.io/domain-config-engine/)（支持右上角 `中文 / EN` 一键切换）。
2. 在左侧选择市场（`US / UK / JP / SG / ID`）、渠道（`Web / iOS App`）和金额（`$100 / $250 / $500`），点一次故障注入区里的“平台全贴 20% 券 × 折前分佣（双重出血）”或“14 天退款/COD × 分佣 T+1 提前打款”（英文界面对应 `Trigger Cross-Domain Coupling Faults` 下的红色故障按钮），右侧四张契约卡片和底部平台单笔经济账会立刻变红并弹出 CI PR 门禁拦截框。
3. 切到 `3. CI Guardrails & Cross-Domain Rules` 页签查看 30 单元爆炸半径矩阵，或点右上角 **CI PR Gate Snippet** 复制 [GitHub Action 工作流](https://github.com/Liyuk/domain-config-engine/blob/main/examples/github-action/dce-lint.yml)。

本地跑 CLI 或集成进 CI / TypeScript 工程（需要 Node `24.18.0`）：

```bash
git clone https://github.com/Liyuk/domain-config-engine.git
cd domain-config-engine
npm ci

# 运行严格类型检查与 34 项单测 / CLI / MCP 集成测试
npm run typecheck
npm test

# 按市场与渠道解析配置，只导出干净的 Trade 域契约 DTO
node bin/dce.mjs resolve --country UK --channel web --contract trade

# 查看 UK Web 端支付方式通过 restricted_intersect 收窄后的字段溯源
node bin/dce.mjs resolve --country UK --channel web --key funds.payment.allowed_methods --explain

# 在 CI 中拦截双重出血、提前打款或严格校验自定义规则文件
node bin/dce.mjs lint --scenario double_bleed
node bin/dce.mjs lint --scenario payout_before_settlement
node bin/dce.mjs lint --file examples/github-action/sample-rules.json --strict

# 模拟 30 单元爆炸半径 Diff 与 10 状态 Canary 静默故障回滚
node bin/dce.mjs diff --scenario silent_200
node bin/dce.mjs release --scenario uk_bnpl_rollout --canary-fail
```

也可以不用克隆仓库，直接在现有项目的 CI 里用 `npx` 对规则文件做合并前门禁检查：

```bash
npx --yes --package=domain-config-engine@^2.0.0 dce lint --file config/domain-rules.json --strict
```

在代码里调用时，入口核心是 `evaluateDomainPipeline(registry, rules, context, orderGrossUsd)`，它会返回包含四份只读契约和整数分单笔经济账的结果对象；需要接入 MCP 客户端做只读诊断和 `Draft` 提案时，可以用 `node bin/dce.mjs --mcp` 启动 stdio 服务。

## 当前状态、实际限制与不做什么

项目目前为 `v2.0.0`（`active`），通过了严格 `tsc --noEmit`、34 项 `node --test` 用例，以及无头 Chromium 在 1440×900 视口下对 5 个市场、2 个端、3 类场景、4 项跨域故障注入与 4 个页签的交互验证。但在放进生产控制面之前，有三项工程限制需要看清楚：

1. **当前采用进程内内存快照与 JSON 导出，没有内置分布式持久化后端。** `ReleaseGovernanceEngine` 还没有附带 PostgreSQL 乐观锁表结构或 etcd/Redis 监听适配器，真实上线需要把快照存储接进持久化事务表。
2. **Schema 注册发生在构建期 TypeScript 代码中，不支持热加载外部 DSL。** 四个语义层的字段契约通过 `LayerRegistry` 静态注册，没有提供远端 Schema 热更新中心或 Wasm 插件沙盒。
3. **Canary 回滚与 MCP 工具面都保持了克制。** 灰度阶段通过传入结构化的 `CanaryMetrics` 快照触发回滚，不内置 Prometheus 或 OpenTelemetry 拉取守护进程；MCP 服务也只开放只读排查与 `Draft` 提案提交。

以下几类事，`domain-config-engine` 刻意不做：它不是给单国家小团队用的简单布尔开关面板，不是负责贝叶斯或 CUPED 显著性检验的 A/B 实验平台，不替代 Nacos、Apollo 或 Vault 来做微服务连接保活与密钥托管，也不保存真实订单流水或财务总账——它只守住交易、营销、资金与分佣四个域在上下文变化时的契约边界。欢迎在 [GitHub 仓库](https://github.com/Liyuk/domain-config-engine) 提 issue 或补更多多地区耦合案例。

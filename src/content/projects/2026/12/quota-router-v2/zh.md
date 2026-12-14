---
title: "Quota Router v2：给 DSH 的峰谷避险、预算护栏与按需升级路由"
seoTitle: "DSH 多源配额路由插件 Quota Router v2"
description: "@liyuk/dsh-quota-router v2 为 DeepSeek Harness 提供纯策略层多源路由：按工作日峰谷避开高价时段、保持长对话 Prompt Cache 粘性、设置每日 Token 预算护栏，并在出错时横向 fallback 或纵向升级模型，附带交互式配置技能与 DSH Web 设置页。"
primaryQuery: "DeepSeek Harness 多源模型路由插件"
searchIntent: project
relatedQueries:
  - DSH 避开 DeepSeek 高峰时段计价
  - DeepSeek Harness 模型 fallback 配置
  - AI Agent Prompt Cache 粘性路由
  - DSH 每日 Token 预算限制插件
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
locale: zh-CN
translationStatus: original
status: active
draft: false
repositoryUrl: https://github.com/Liyuk/dsh-quota-router
paperUrl: https://www.npmjs.com/package/@liyuk/dsh-quota-router
hero:
  src: /images/projects/quota-router/architecture.svg
  alt: "Quota Router v2 在 DSH 中的位置：按任务、峰谷、Cache 亲和与预算护栏选择 DSH 原生模型，并在失败时横向切换或纵向升级。"
  caption: "纯策略层只决定这一步选哪个来源和模型，凭据、重试与模型目录仍交由 DSH 原生层管理。"
tags: [ai-gateway, agent, routing, reliability, observability, typescript]
translationKey: 2026/12/quota-router-v2
---

在 DeepSeek Harness（DSH）里同时接两三个模型来源，用久了总会遇到几件很具体的麻烦。白天工作时段走官方 DeepSeek 计价更贵，到了晚上或周末又划算不少；免费池或订阅额度跑着跑着突然吐出一个 `429`；长对话刚把上下文喂热，路由顺手把请求切去了另一个 provider，Prompt Cache 当场失效；后台 Agent 连跑几轮测试，一天结束才发现某个来源已经烧掉了远超预期的 Token；或者反过来，平时够用的轻量编码模型卡在一个棘手 bug 上原地打转，只能人工切到强模型救场。

[Quota Router v2](https://github.com/Liyuk/dsh-quota-router)（npm 包名 `@liyuk/dsh-quota-router`）就是为这些日常路由问题准备的 DSH 插件。它不接管你的 API Key，也不自己实现一套 provider 请求适配器，而是作为一层纯策略路由站在 DSH 原生模型之上：每一轮对话发出前，决定这一步该走哪个来源、哪个模型；遇到限流、超预算或卡壳时按规则横移或升级，并把每次选路的原因留成可查的 `Route Receipt`。

## 一轮请求怎样穿过路由层

每一轮对话进入 DSH 后，Quota Router 会按任务画像、峰谷时段、Cache 粘性与预算冷却依次收窄候选模型，再把最终选中的目标交回 DSH 原生 provider 执行：

```mermaid
flowchart LR
  A["User Turn"] --> B["Task Profile Match"]
  B --> C["Peak Schedule & Cache Affinity"]
  C --> D["Budget & Cooldown Guard"]
  D --> E["DSH Native Provider"]
  E -- "429 / 5xx" --> F["Horizontal Fallback"]
  F --> D
  E -- "Stuck / Escalate Keyword" --> G["Vertical Escalation"]
  G --> D
  E -- "Success" --> H["Route Receipt"]
```

在运行时，一条路由不会只有“成功”和“报错”两种状态。瞬态抖动先交给重试；触发 `429` 或稳定错误则进入自适应冷却，随后横向切换到下一个可用来源；如果是连续失败或命中升级关键词，则纵向切往更强的目标 profile，并在每一步之前经过每日预算与付费保护校验：

```mermaid
stateDiagram-v2
  [*] --> Healthy
  Healthy --> Completed: Success / Route Receipt
  Healthy --> Retrying: Transient error
  Retrying --> Healthy: Recovered
  Retrying --> Cooldown: Quota / rate limit
  Cooldown --> HorizontalFallback: Pick next source
  HorizontalFallback --> BudgetPaidGuard: Check budget & paid guard
  Healthy --> VerticalEscalation: Consecutive failures or keyword
  VerticalEscalation --> BudgetPaidGuard: Switch to escalateTo profile
  BudgetPaidGuard --> Healthy: Candidate allowed
  BudgetPaidGuard --> Exhausted: Blocked or over budget
  HorizontalFallback --> Exhausted: No candidate left
  Completed --> [*]
  Exhausted --> [*]

  state "Retrying (Transient)" as Retrying
  state "Cooldown (Retry-After 5s-10m)" as Cooldown
  state "Horizontal Fallback (Next Source)" as HorizontalFallback
  state "Vertical Escalation (escalateTo)" as VerticalEscalation
  state "Budget / Paid Guard" as BudgetPaidGuard
```

把选路和执行拆开，是因为凭据管理、模型目录和底层 HTTP 重试本来就是 DSH 原生层已经做好的事。插件只负责回答“这一轮用谁、为什么用它”，不重复造 provider 的轮子。

## 四个核心能力

### 1. 峰谷时段调度：白天省着点，夜里放开跑

如果你的官方 DeepSeek 账号和免费或包月池子混用，最直接的诉求就是工作日白天少碰高价时段。插件内置了 `cn-deepseek-peak` 预设规则：默认按 `Asia/Shanghai` 时区把周一到周五的 `09:00-12:00` 和 `14:00-18:00` 标为高峰。配置里支持显式列出 `holidays`（法定节假日即使落在周一到周五也算非高峰）和 `workdays`（周末调休补班照常按工作日处理）。

高峰期间有两种动作可选：`deprioritize` 会把受影响的来源往后排，免费池都不可用时还能兜底；`block` 则直接跳过该来源，宁可报错也不在高峰期扣费。有特殊计费窗口时，也可以用自定义 `windows` 覆盖默认时段：

```yaml
schedules:
  - id: daytime-save
    preset: cn-deepseek-peak
    action: deprioritize # 或 block
    holidays: ["2026-10-01", "2026-10-02"]
    workdays: ["2026-10-10"]
    # 也可省略 preset，直接写自定义时间窗：
    # windows:
    #   - days: [1, 2, 3, 4, 5]
    #     start: "09:00"
    #     end: "18:00"
    #     timezone: Asia/Shanghai
```

![Quota Router 策略编辑器中的来源优先级面板：ds-flash 开启了 cn-deepseek-peak 峰谷降权（工作日 09-12 与 14-18），下方 ds-chat 标注为 paid 层级](/images/projects/quota-router-v2/peak-schedule-editor.webp)
*在 Web 策略编辑器里为来源绑定 `cn-deepseek-peak` 与降权动作，并区分付费保护状态。*

### 2. Prompt Cache 粘性与每日 Token 预算

多源路由最容易忽略的隐性成本是缓存击穿。同一段长上下文如果在两个来源之间来回跳，表面上省了单价，实际上每一轮都在重付全额输入 Token。打开 `sessionCacheAffinity`（或针对单条任务 profile 设 `sticky`）后，同一条会话只要当前命中的模型没有进入冷却或超预算，后续轮次会继续粘在同一个来源和模型上，尽量吃满服务端的 Prompt Cache。

预算控制则由 `dailyTokenBudget` 负责，配合 `budgetTimezone` 按指定时区的自然日清零。达到上限后的 `budgetAction` 同样分两档：`warn` 在记录和状态里给出告警但继续放行，`block` 则直接拦截该来源，把流量让给候选池里的其他模型。如果希望重启 DSH 后当天已用配额不丢失，可以配置 `persistence.path`，把用量和状态追加写到本地 JSONL 文件里。

### 3. 横向 fallback 与纵向按需升级

模型出问题通常有两种：一种是来源本身限流或不可用（`429`、`5xx`，或 OpenRouter 返回“当前模型无可用 provider”的 `INVALID_REQUEST` 稳定错误），换个平级池子就能继续；另一种是当前模型能力不够，在同一个报错上反复兜圈子。

横向 fallback 针对前者。来源返回 `429` 时，路由会优先读取响应头里的 `Retry-After`，把冷却窗口动态落在 5 秒到 10 分钟之间，冷却期内不再把新请求打过去，避免连环撞墙；遇到上述 `INVALID_REQUEST` 等稳定错误则会直接触发切换，不浪费重试次数。

纵向升级针对后者。当你平时用轻量模型省额度，又不想在难问题上干耗时，可以配置 `escalateTo`、`escalateAfterFailures` 和 `escalateKeywords`：同一任务连续失败达到设定次数，或者你的输入里出现指定关键词（例如 `deep-debug`）时，路由会自动把这一步升级到更强的目标 profile。

![Quota Router 任务 Profile 编辑器：coding 任务启用强制 Cache 粘性，设置连续失败 2 次或命中关键词 deep-debug 时纵向升级到 hard-coding](/images/projects/quota-router-v2/profile-escalation-editor.webp)
*为 `coding` 任务配置 Cache 粘性、失败阈值升级与关键词直通 `hard-coding`。*

每次发生切换，如果开启了 `notifyOnSwitch`，DSH 会收到切换提示并触发 `quota-router/switch` 事件；每一轮结束还会生成 `Route Receipt`，随时也可以通过 `quota_router_status` 查看各个来源的当前状态、冷却倒计时和今日 Token 消耗。

### 4. 一分钟上手：安装、对话配好、Web 页微调

安装只需要一条命令：

```bash
dsh plugin add @liyuk/dsh-quota-router
```

装好之后不需要先啃完整配置手册。插件自带了 `configure-quota-router` skill，你只要在 DSH 里直接告诉它手头有哪些模型来源、想在什么时段避开高峰、每天最多用多少 Token，它就会帮你生成对应规则；仓库里也附带了 `Provider Pool Cookbook`（`docs/provider-pool-cookbook.md`）供多池组合参考。

如果更习惯点选操作，可以直接打开 DSH Web 端里的 **Settings → Quota Router** 页面（兼容明暗主题），在界面里调整来源优先级、峰谷时段、Cache 粘性、纵向升级和每日预算，并查看策略与 DSH 基础设施之间的职责边界。

![DSH Settings 中的 Quota Router 总览页：展示路由策略启用状态、来源与任务数量统计，以及用户配置、插件负责、DSH 基础设施与能力边界四张说明卡](/images/projects/quota-router-v2/settings-overview.webp)
*Settings → Quota Router 总览页直接标明了“你配策略、插件管切换、DSH 管底座”的职责边界。*

## 为什么做成纯策略层，而不是池子或裁判模型

在 DSH 生态里，像 `free-best-router`、`dsh-connect-qoder` 或 `dsh-key-rotation` 这类工具解决的是“供给侧”问题：把免费通道、订阅账号或多把 API Key 聚合成可用的模型来源。Quota Router 不和它们抢这件事做，而是站在它们上面做“调度策略”。你可以把多把 Key 轮询或第三方连接器先接进 DSH，再用 Quota Router 统一决定白天走谁、夜里走谁、超预算切谁，两条链路可以顺畅叠在一起。

另一条常见的路线是用一个小型 LLM 当裁判（LLM-as-a-Judge），每轮先问一下裁判该派哪个模型上场。这种做法虽然灵活，但每一轮都要多一次额外的推理延迟和 Token 开销，而且同样的问题两次问可能给出不同结果。Quota Router 选择了完全确定性的规则引擎：零额外推理延迟、零裁判 Token 成本，每一次为什么选这个模型、为什么触发 fallback，都能对照配置和 `Route Receipt` 查清楚。

## 当前版本与边界

目前发布版本为 `v2.0.1`（`active`），面向 DSH `v0.2.3+ / v0.3.0-rc.2`、React 19 与 `@deepseek-ai/schemastery` 环境。

为了保持边界清晰，有几件事它明确不做：不存储或管理 API Key 与账号凭据，不内置任何第三方 provider 的请求适配器，也不提供跨币种的账单结算或发票对账台账。它的预算护栏按 Token 数量统计，用来及时止损，不能替代服务商后台的真实账单。

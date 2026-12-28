---
title: "Quota Router v2: Peak-Aware, Budget-Guarded, Escalating Model Routing for DSH"
seoTitle: "Quota Router v2: Multi-Source DSH Router"
description: "@liyuk/dsh-quota-router v2 adds a pure policy routing layer to DeepSeek Harness: avoid peak pricing hours, preserve prompt cache affinity, enforce daily token budgets, and fall back horizontally or escalate vertically, with a bundled setup skill and DSH Web Settings UI."
primaryQuery: "DeepSeek Harness multi-source model router plugin"
searchIntent: project
relatedQueries:
  - DSH avoid DeepSeek peak hour pricing
  - DeepSeek Harness model fallback config
  - AI agent prompt cache sticky routing
  - DSH daily token budget limit plugin
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
locale: en
translationStatus: reviewed
status: active
draft: false
repositoryUrl: https://github.com/Liyuk/dsh-quota-router
paperUrl: https://www.npmjs.com/package/@liyuk/dsh-quota-router
hero:
  src: /images/projects/quota-router/architecture.en.svg
  alt: "Where Quota Router v2 sits in DSH: selecting DSH native models by task, peak schedule, cache affinity, and budget guards, with horizontal fallback and vertical escalation on failure."
  caption: "A pure policy layer only decides which source and model each turn should use; credentials, retries, and model catalogs stay in DSH."
tags: [ai-gateway, agent, routing, reliability, observability, typescript]
translationKey: 2026/12/quota-router-v2
---

Running two or three model sources side by side in DeepSeek Harness (DSH) eventually surfaces the same everyday headaches. Official DeepSeek endpoints cost more during daytime business hours and drop at night or on weekends. Free tiers and subscription pools run fine until they suddenly return a `429`. A long conversation warms up its prompt cache, only for a mid-session provider switch to wipe it out. A background agent loops through tests and burns far more tokens than expected by the end of the day. Or a lightweight coding model gets stuck spinning on a hard bug until you manually swap in a stronger one.

[Quota Router v2](https://github.com/Liyuk/dsh-quota-router) (`@liyuk/dsh-quota-router` on npm) is a DSH plugin built for those routing problems. It does not hold your API keys or ship its own provider adapters. Instead, it sits above DSH's native models as a pure policy layer: before each turn goes out, it picks the source and model for that step, shifts sideways or escalates when limits or errors hit, and records a `Route Receipt` explaining why.

## How a turn moves through the router

When a turn enters DSH, Quota Router narrows down the candidate models in order: matching the task profile, checking peak schedules and cache affinity, and enforcing daily budgets and cooldowns before handing the chosen target back to a DSH native provider.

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

At runtime, a route goes through more than just success and failure. Transient glitches go to retries first; a `429` or stable provider error puts the source into an adaptive cooldown and shifts horizontally to the next available peer. Repeated task failures or an escalation keyword move the turn vertically to a stronger target profile, with daily budget and paid-source guards checked before any candidate runs.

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

Keeping routing policy separate from execution is deliberate. DSH already handles credentials, model catalogs, and low-level HTTP retries. The plugin only answers one question: which model gets this turn and why, without duplicating provider plumbing.

## Four core capabilities

### 1. Peak-hour scheduling: save during the day, open up at night

If you mix an official DeepSeek account with free or flat-rate pools, the first thing you want is to stay off expensive endpoints during weekday business hours. The plugin ships with a built-in `cn-deepseek-peak` preset that marks Monday through Friday `09:00-12:00` and `14:00-18:00` (`Asia/Shanghai`) as peak hours. You can list explicit `holidays` (so public holidays on weekdays count as off-peak) and `workdays` (so makeup weekend workdays still count as peak).

During peak windows, you can choose between two actions: `deprioritize` pushes the source to the back of the line so it still acts as a safety net if free pools go down, while `block` skips it outright so you never pay peak rates by accident. Custom `windows` override the preset when your pricing schedule differs:

```yaml
schedules:
  - id: daytime-save
    preset: cn-deepseek-peak
    action: deprioritize # or block
    holidays: ["2026-10-01", "2026-10-02"]
    workdays: ["2026-10-10"]
    # Or omit preset and define custom windows directly:
    # windows:
    #   - days: [1, 2, 3, 4, 5]
    #     start: "09:00"
    #     end: "18:00"
    #     timezone: Asia/Shanghai
```

![Source priority panel in the Quota Router Policy Editor showing ds-flash with the cn-deepseek-peak deprioritize schedule (weekdays 09-12 and 14-18) and ds-chat marked as a paid tier](/images/projects/quota-router-v2/peak-schedule-editor.webp)
*Binding `cn-deepseek-peak` with `deprioritize` on `ds-flash` and reviewing paid-source protection on `ds-chat` in the Policy Editor.*

### 2. Prompt cache affinity and daily token budgets

One of the easiest hidden costs to miss in multi-source routing is cache thrashing. Bouncing a long conversation back and forth between two providers may look cheaper per token, yet every switch forces you to repay full input costs on a cold cache. Enabling `sessionCacheAffinity` (or `sticky` on a specific task profile) keeps subsequent turns of the same session pinned to the same source and model as long as it is neither in cooldown nor over budget.

For spend control, `dailyTokenBudget` caps usage per calendar day in the configured `budgetTimezone`. When a source hits its cap, `budgetAction` lets you either `warn` (log the alert and keep going) or `block` (cut off that source and shift traffic to the remaining candidates). To keep today's usage intact across DSH restarts, configure `persistence.path` to append state and counters to a local JSONL file.

### 3. Horizontal fallback and vertical escalation

Model failures usually fall into two buckets: a source is rate-limited or unavailable (`429`, `5xx`, or an OpenRouter `INVALID_REQUEST` reporting no allowed providers for the selected model), in which case a peer pool can take over; or the model itself is out of its depth and looping on the same error.

Horizontal fallback handles the first case. When a source returns `429`, the router reads the `Retry-After` header and places that source in a dynamic cooldown clamped between 5 seconds and 10 minutes, keeping new turns away until the window clears. Stable errors such as the OpenRouter `INVALID_REQUEST` above fall back right away instead of burning retries.

Vertical escalation handles the second. If you normally run on a lightweight model to save quota, you can set `escalateTo`, `escalateAfterFailures`, and `escalateKeywords`. Once a task fails consecutively past your threshold, or your prompt includes a trigger keyword such as `deep-debug`, the router automatically steps up to the stronger target profile.

![Task Profile editor in Quota Router showing the coding profile with forced cache affinity, vertical escalation to hard-coding after 2 failures, and deep-debug as an escalation keyword](/images/projects/quota-router-v2/profile-escalation-editor.webp)
*Configuring sticky cache affinity, failure-count escalation, and keyword triggers from `coding` to `hard-coding`.*

With `notifyOnSwitch` enabled, DSH surfaces a notice and emits a `quota-router/switch` event whenever a route changes. Every turn also produces a `Route Receipt`, and you can inspect live source health, cooldown timers, and today's token burn anytime via `quota_router_status`.

### 4. One-minute setup: CLI, setup skill, and Web UI

Installation takes one command:

```bash
dsh plugin add @liyuk/dsh-quota-router
```

You do not need to read a full configuration manual before trying it. The package bundles a `configure-quota-router` skill: tell DSH in plain language which model sources you have, which hours to avoid, and what daily token cap you want, and it writes the matching rules for you. The repository also includes a `Provider Pool Cookbook` (`docs/provider-pool-cookbook.md`) for common multi-pool setups.

If you prefer clicking through options, open **Settings → Quota Router** in the DSH Web UI (with light and dark theme support) to adjust source priorities, peak schedules, sticky routing, escalation rules, and budget limits, alongside a clear view of what the plugin owns versus DSH.

![Quota Router overview in DSH Settings showing active policy status, source and profile counts, and four boundary cards covering user config, plugin routing, DSH infrastructure, and non-goals](/images/projects/quota-router-v2/settings-overview.webp)
*The Settings → Quota Router overview spells out the boundary between your policy rules, plugin switching, and DSH infrastructure.*

## Why a pure policy layer instead of a pool or an LLM judge

In the DSH ecosystem, tools like `free-best-router`, `dsh-connect-qoder`, and `dsh-key-rotation` solve the supply side: they aggregate free channels, subscription accounts, or rotating API keys into usable model sources. Quota Router does not compete with them. It sits above them as the routing policy. You can wire key rotation or third-party connectors into DSH first, then let Quota Router decide who handles daytime traffic, who takes over at night, and who gets cut off at the daily cap.

The other common pattern is an LLM-as-a-Judge router that asks a small model to pick the right model before every turn. That approach is flexible, but it adds extra inference latency and token overhead on every request, and the same prompt can receive different routing decisions twice in a row. Quota Router opts for a deterministic rule engine: zero extra inference latency, zero judge token cost, and every selection or fallback decision traces straight back to your config and its `Route Receipt`.

## Current release and scope

The current release is `v2.0.1` (`active`), built for DSH `v0.2.3+ / v0.3.0-rc.2`, React 19, and `@deepseek-ai/schemastery`.

To keep its boundaries clean, there are a few things Quota Router intentionally does not do: it does not store or manage API keys and account credentials, it does not ship third-party provider adapters, and it is not a multi-currency billing ledger. Its budget guardrails count tokens to stop runaway usage early, not to replace your provider's actual invoice.

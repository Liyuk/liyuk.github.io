---
title: "domain-config-engine: 4-Domain Coupling Governance and Immutable Config Contracts"
seoTitle: "domain-config-engine: 4-Domain Coupling Governance"
description: "A zero-dependency Node 24 and strict TypeScript configuration governance engine that isolates trade, marketing, funds, and commission behind immutable contracts and blocks double bleeds, early payouts, and silent 200 OK failures in CI."
primaryQuery: "four-domain configuration governance and coupling guardrails"
searchIntent: project
relatedQueries: ["trade marketing funds commission coupling", "multi-country config inheritance provenance", "CI blast radius config guardrails", "preventing shadow transaction logic in config"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/domain-config-engine
hero:
  src: /images/projects/domain-config-engine/hero.webp
  alt: "domain-config-engine v2.0.0 4-Domain Coupling Workbench showing UK Web promo-affiliate controls and fault triggers on the left, and immutable Trade, Marketing, Funds, and Commission contracts with unit economics on the right"
  caption: "The live workbench (?tab=overview): switching market, channel, or scenario recomputes the four-domain contract pipeline and platform unit economics in integer cents."
draft: true
tags: [open-source, typescript, architecture, systems-design, governance, provenance, risk-management]
translationKey: 2026/12/domain-config-engine
---

When a multi-country commerce platform runs into trouble, the cause is rarely a missing key-value store. It usually begins with one `if country == UK and channel == web` check on a single page: the page writes its own rule, checkout pricing writes another, a promo campaign layers on a temporary discount, and settlement and creator payouts each add their own exceptions. Every rule looks reasonable on its own, and every endpoint still returns HTTP 200 OK. Then the next day's reconciliation shows the platform bleeding cash. Either marketing launched a 100%-platform-funded 20% coupon while commission still paid creators 15% on undiscounted gross GMV (double bleed), or trade kept a 14-day refund window and cash on delivery (COD) open while commission released creator payouts the next day (`T+1`) on order placement (bad-debt payout).

I traced the boundary failure behind both incidents in [Keeping Differences in Configuration: Architecture for Multi-Domain Platforms](/en/writing/2026/08/configuration-driven-multi-domain-platform/) and [Shared Core and Local Variation: How Multi-Region Systems Evolve](/en/writing/2023/03/shared-core-and-local-variation/). What these platforms actually miss is not JSON storage, but domain write boundaries and cross-domain invariants. Following the design judgment in those two essays, I built [domain-config-engine](https://github.com/Liyuk/domain-config-engine) (currently `v2.0.0`) on Node 24 and strict TypeScript with zero third-party runtime dependencies. It turns coupling governance across **Trade (`trade`), Marketing (`marketing`), Funds (`funds`), and Commission (`commission`)** into a runnable rule kernel, CI pre-merge gates, and a static browser workbench.

## Why the four domains break each other, and how immutable contracts stop them

If all you need is storing parameters such as "enable Apple Pay in the UK" or "apply 10% tax-inclusive pricing in Japan," a flat feature flag or JSON store works fine. What actually drains money on a multi-country platform is an upstream rule changing an assumption that downstream logic still relies on, or one domain directly overwriting another domain's fields.

`domain-config-engine` locks that boundary down with a one-way pipeline and a three-axis evaluation model: `Scope Hierarchy (global -> region -> country -> channel)` times `4 Isolated Layers (Capability / BusinessPolicy / Presentation / Orchestration)` times `4 Merge Strategies (override / additive_union / restricted_intersect / locked_floor)` producing an `Immutable 4-Domain Pipeline`.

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

Around that layout, four design choices deliberately go against how typical flag or config centers operate:

**First, downstream domains read frozen upstream contracts and cannot mutate upstream facts.** Inside `evaluateDomainPipeline` in `src/orchestration/pipeline.ts`, each request is normalized once at the edge into a SHA-256-fingerprinted `RuntimeContext`, then evaluated in strict order. `TradeQuoteContract` fixes the quote currency, tax display mode, fulfillment state machine, refund window, and COD cap. `MarketingPromoContract` reads that trade contract solely to calculate customer discounts and the platform-versus-merchant subsidy split, without touching tax rules or settlement holds. `FundsSettlementContract` reads the first two contracts, narrows allowed payment rails, enforces the 3DS/KYC floor, and calculates PSP fees plus `T+N` net settled cash. Finally, `CommissionPayoutContract` reads all three upstream contracts to compute creator commission and per-order platform unit economics in integer cents:

`net_settled_cash - tax_remittance - processing_fee - platform_promo_subsidy - creator_commission = platform_net_margin_cents`

All arithmetic runs in integer cents so currency conversions and tax splits never suffer floating-point drift.

**Second, write permissions and cross-domain coupling checks run in CI before merge.** In `src/layers/registry.ts`, each of the 27 typed keys declares an `owning_domain`, layer, merge strategy, review TTL, and `blast_radius` (`money`, `entitlement`, `safety`, `privacy`, and others). `assertDomainWriteAccess` blocks cross-domain writes outright, while `src/guardrails/linter.ts` (`dce lint`) catches combinations where each domain looks valid alone yet bleeds money together:

| Guardrail code | Failure scenario caught | Trigger condition |
|---|---|---|
| `DCE_CROSS_DOMAIN_WRITE` | A marketing PR directly sets `funds.settlement.hold_days` to `1` | Author domain does not match the key's `owning_domain` |
| `DCE_MARGIN_DOUBLE_BLEED` | A 100%-platform 20% coupon stacks with 15% commission on pre-promo gross GMV, or net margin drops below the floor | `platform_100` with discount `>= 15%` paired with `gross_pre_promo`, or `platform_net_margin_pct < 5%` |
| `DCE_PAYOUT_BEFORE_SETTLEMENT` | Trade permits a 14-day refund window or COD while commission pays out at `T+1` or `order_placed` | `commission.payout_hold_days < max(funds.settlement.hold_days, ceil(refund_hours / 24))`, or COD enabled with `payout_trigger = 'order_placed'` |
| `DCE_CLAWBACK_RISK_UNPROTECTED` | Refund clawback is disabled or high-value COD bypasses verification floors | Refund window open with `clawback_on_refund = false`, or `trade.cod.max_order_usd > 150` while verification floor `< 2` |

The linter also enforces `DCE_LOCKED_FLOOR_VIOLATION`, `DCE_STATUTORY_TAX_DISPLAY`, a rule complexity budget (`Explanation Cost <= 20`) to reject shadow-transaction expressions, and `DCE_SILENT_200_CONTRACT_DROP` when required price or currency presentation fields go missing. Legacy `commerce.*` schemas remain lintable alongside the four-domain keys so teams do not have to rewrite existing rules in one shot.

**Third, child markets can subtract items safely using `restricted_intersect`.** Standard market inheritance models usually offer only full replacement (`override`) or addition (`additive_union`). That breaks down when the EU parent allows SEPA, the UK market needs to drop SEPA, and product teams must not sneak in an unapproved rail such as `crypto_voucher`. `restricted_intersect` lets a child scope narrow an inherited allowlist while failing validation if any unapproved item is added. When the exact same regional override appears across three or more markets, `dce promote` flags it for promotion into the `global` core, putting the "wait for three stable recurrences before abstracting" threshold from [Shared Core and Local Variation](/en/writing/2023/03/shared-core-and-local-variation/) into tooling.

**Fourth, a 30-cell blast-radius matrix and a 10-state release flow backstop every change, with AI agents kept out of the approval seat.** The built-in dataset spans 5 markets (`US`, `UK`, `JP`, `SG`, `ID`), 3 product types (`retail`, `digital_goods`, `b2b`), and 2 channels (`app`, `web`), giving 30 runtime cells. Changing a global or regional rule updates the **CI Guardrails & Cross-Domain Rules** tab (`?tab=guardrails`) and CLI diff to highlight every affected cell with exact before-and-after values.

![Tab 3 CI Guardrails & Cross-Domain Rules view showing the Double Bleed preset triggering CI PR MERGE GATE BLOCKED across the 30-cell blast-radius matrix](/images/projects/domain-config-engine/guardrails.webp)
*The CI Guardrails tab (?tab=guardrails): proposing `"gross_pre_promo"` for `commission.base_formula` marks all 30 market-by-product-by-channel cells and blocks the merge gate with explicit diagnostic codes.*

On the release side (`src/release/`), high-impact changes walk through 10 states: `Draft -> Validating -> PendingReview -> Scheduled -> Canary -> Active`, plus `Deprecated`, `Archived`, `Rejected`, and `RolledBack`. Changes tagged `money`, `safety`, or `privacy` require two distinct human sign-offs (`domain_owner !== regional_lead`). An AI agent connected over `--mcp` can run read-only diagnostics and submit `Draft` proposals, but attempting to approve a release immediately throws `AGENT_APPROVAL_FORBIDDEN`. During Canary, any spike in `silent_200_price_drops` triggers an O(1) rollback to the previous immutable `snapshot_hash`. Downstream callers receive clean DTOs via `projectToDomainConsumer()` and `evaluateOfrepBulk()`, with internal config tree node IDs stripped so application code never binds to config-tree internals.

## Why not just use LaunchDarkly, Shopify Markets, OPA, or OpenFeature

Before settling on this architecture, I compared four tools commonly reached for in configuration and policy setups against the same December 2026 product baselines:

| Option | Real strengths | Actual gap for 4-domain coupling governance |
|---|---|---|
| **LaunchDarkly** | Mature SaaS console, 30+ SDKs, release pipelines, and guarded rollouts | Flat flag/JSON model lacks 4-layer semantic isolation (`Capability`, `BusinessPolicy`, `Presentation`, `Orchestration`) and hierarchical market inheritance (`override` vs. `restricted_intersect`); approval workflows sit behind the Enterprise tier |
| **Shopify Markets** | Strong model for market context resolution, tax-inclusive pricing, and regional catalogs | Tied to Shopify's commerce domain and cannot govern independent commission, search, or risk services; child markets cannot subtract individual items from parent additive catalogs |
| **OPA / Rego** | CNCF-graduated stateless policy evaluator (`PDP`) with solid unit testing and Wasm bundles | Evaluates individual policy queries without 4-layer config semantics, field-level inheritance provenance, or a built-in two-person approval and Canary rollback state machine |
| **OpenFeature (`OFREP`)** | CNCF-incubating vendor-neutral flag API and remote evaluation protocol | Built as a downstream runtime evaluation standard rather than an upstream coupling and money-leak linter; works well as an export target (`src/adapters/ofrep.ts`) rather than a replacement |

Rather than inventing another runtime flag protocol, `domain-config-engine` focuses on upstream domain boundaries, four-domain contract evaluation, and CI guardrails, then exports standard OpenFeature / OFREP v1 payloads for downstream services to consume.

## How to use it

To see the four domains collide in under 30 seconds, start with the static browser workbench:

1. Open the [domain-config-engine live workbench](https://liyuk.github.io/domain-config-engine/) (switchable between `EN` and `中文` in the top bar).
2. On the left panel, pick a market (`US`, `UK`, `JP`, `SG`, or `ID`), channel (`Web` or `iOS App`), and order gross (`$100`, `$250`, or `$500`). Click any fault button under **Trigger Cross-Domain Coupling Faults**, such as "Platform 20% Coupon × Gross Commission (Double Bleed)" or "14d Refund / COD × T+1 Early Payout". The four contract cards and the integer-cent unit economics bar turn red immediately and show the CI PR Gate block.
3. Switch to `3. CI Guardrails & Cross-Domain Rules` to inspect the 30-cell blast-radius diff, or click **CI PR Gate Snippet** in the header to copy the [GitHub Action workflow](https://github.com/Liyuk/domain-config-engine/blob/main/examples/github-action/dce-lint.yml).

To run the CLI locally or integrate the engine into CI and TypeScript projects (requires Node `24.18.0`):

```bash
git clone https://github.com/Liyuk/domain-config-engine.git
cd domain-config-engine
npm ci

# Run strict TypeScript check and all 34 unit, CLI, and MCP tests
npm run typecheck
npm test

# Resolve UK Web config and export a clean Trade contract DTO
node bin/dce.mjs resolve --country UK --channel web --contract trade

# Trace field-level provenance after restricted_intersect narrows EU rails for UK Web
node bin/dce.mjs resolve --country UK --channel web --key funds.payment.allowed_methods --explain

# Trigger double-bleed, early-payout, or strict custom-rule linting in CI
node bin/dce.mjs lint --scenario double_bleed
node bin/dce.mjs lint --scenario payout_before_settlement
node bin/dce.mjs lint --file examples/github-action/sample-rules.json --strict

# Simulate a 30-cell blast-radius diff and a 10-state Canary silent-failure rollback
node bin/dce.mjs diff --scenario silent_200
node bin/dce.mjs release --scenario uk_bnpl_rollout --canary-fail
```

You can also run the pre-merge gate in an existing repository without cloning this one:

```bash
npx --yes --package=domain-config-engine@^2.0.0 dce lint --file config/domain-rules.json --strict
```

In TypeScript code, the core entry point is `evaluateDomainPipeline(registry, rules, context, orderGrossUsd)`, which returns the four read-only contracts and the integer-cent margin breakdown. To connect an MCP client for read-only provenance inspection and `Draft` proposals, start the stdio server with `node bin/dce.mjs --mcp`.

## Current status, real limits, and what it skips

The project is at `v2.0.0` (`active`). It passes strict `tsc --noEmit`, 34 `node --test` unit, CLI, and MCP integration tests, and headless Chromium checks at 1440×900 across all 5 markets, 2 channels, 3 scenarios, 4 coupling fault injections, and 4 tabs. Before putting it into a production control plane, three deliberate engineering limits matter:

1. **In-memory snapshots and JSON exports, with no distributed persistence backend.** `ReleaseGovernanceEngine` does not bundle PostgreSQL optimistic-locking tables or an etcd/Redis watch adapter yet; production control planes need to back snapshots with transactional storage.
2. **Static build-time TypeScript schema registration, with no hot-loaded external DSL.** All four layers register through `LayerRegistry` at compile time rather than loading external schemas or Wasm plugins over the network.
3. **Conservative Canary and MCP surfaces.** Canary rollback takes structured `CanaryMetrics` snapshots without embedding a Prometheus or OpenTelemetry scraper, and the built-in MCP server is intentionally restricted to read diagnostics and `Draft` proposals.

Just as clear is what `domain-config-engine` leaves out on purpose. It is not a simple boolean toggle panel for single-country teams, not a Bayesian or CUPED experimentation warehouse, not a replacement for Nacos, Apollo, or Vault for microservice live connections and secret storage, and not an order or accounting database. It governs only the contract boundaries and coupling invariants between trade, marketing, funds, and commission as context shifts. Issues and additional multi-region coupling cases are welcome in the [GitHub repository](https://github.com/Liyuk/domain-config-engine).

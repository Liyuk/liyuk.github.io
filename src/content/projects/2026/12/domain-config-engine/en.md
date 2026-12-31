---
title: "domain-config-engine: Four-Domain Coupling Governance and Immutable Config Contracts"
seoTitle: "domain-config-engine: 4-Domain Coupling Governance"
description: "A Node 24 and strict TypeScript configuration governance engine that isolates trade, marketing, funds, and commission behind read-only contracts and blocks double bleeds, early payouts, and silent HTTP 200 failures before merge."
primaryQuery: "four-domain configuration governance and coupling guardrails"
searchIntent: project
relatedQueries: ["trade marketing funds commission coupling", "multi-country config inheritance provenance", "CI blast radius config guardrails", "preventing shadow transaction logic in config"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/domain-config-engine
websiteUrl: https://liyuk.github.io/domain-config-engine/
highlight: "Open source · 4-domain guardrail workbench"
hero:
  src: /images/projects/domain-config-engine/hero.webp
  alt: "domain-config-engine v2.0.0 4-Domain Coupling Workbench showing UK Web promo-affiliate controls and fault triggers on the left, and immutable Trade, Marketing, Funds, and Commission contracts with unit economics on the right"
  caption: "The overview tab (?tab=overview): switching market, channel, or scenario recomputes the four-domain contract pipeline and platform unit economics in integer cents."
draft: false
tags: [open-source, typescript, architecture, systems-design, governance, provenance, risk-management]
translationKey: 2026/12/domain-config-engine
---

On a multi-country commerce platform, the costliest incidents rarely look like outages. Every endpoint returns HTTP 200 OK, error dashboards stay flat, and the leak only surfaces in the next morning's finance reconciliation.

Early on, I assumed config incidents came down to broken JSON syntax or stale caches. Once you operate multi-country checkout alongside creator payouts, you learn that the worst money leaks pass every single-domain validation check cleanly. The first pattern is a double bleed (`DCE_MARGIN_DOUBLE_BLEED`): the night before a campaign, marketing launches a 100%-platform-funded 20% coupon, while commission still pays creators 15% on undiscounted `gross_pre_promo` GMV. Customers pay less, creators still collect a cut of the list price, and neither marketing nor commission flags an error on its own rules. The second pattern is paying out before cash settles (`DCE_PAYOUT_BEFORE_SETTLEMENT`): trade keeps a 14-day self-serve refund window open, or enables cash on delivery (COD) in Southeast Asia, while commission releases creator payouts at `T+1` or directly on `order_placed`. When the parcel gets refused at the door or the buyer refunds on day ten, the payout has already left the platform.

I traced both boundary failures in [Keeping Differences in Configuration: Architecture for Multi-Domain Platforms](/en/writing/2026/08/configuration-driven-multi-domain-platform/) and [Shared Core and Local Variation: How Multi-Region Systems Evolve](/en/writing/2023/03/shared-core-and-local-variation/). What multi-country platforms lack is rarely a JSON store; it is domain write boundaries and cross-domain invariants. Following the architecture judgment in those two essays, I built [domain-config-engine](https://github.com/Liyuk/domain-config-engine) (currently `v2.0.0`) on Node 24 and strict TypeScript. It packages coupling governance across **Trade (`trade`), Marketing (`marketing`), Funds (`funds`), and Commission (`commission`)** into a deterministic contract pipeline, GitHub Actions PR gates, and an interactive [live workbench](https://liyuk.github.io/domain-config-engine/) in the browser.

## Why single-domain flags cannot block cross-domain breakage

If a platform only stores independent constants like "enable Apple Pay in the UK" or "display 10% tax-inclusive prices in Japan," a flat feature flag store or JSON bucket works fine. Once `if country == UK and channel == web` spreads across services, flat flags lose control in three ways at once.

First, **conditions get re-interpreted independently**. Page rendering reads one country header, checkout pricing reads IP geolocation, and marketing and settlement each maintain separate market mappings. Even when they start out aligned, a local edit in one service makes downstream behavior fork silently behind HTTP 200 OK responses. Local payment mechanics make this divergence worse: JPY uses zero decimal places, IDR uses zero decimals on Adyen yet requires two decimals ending in `00` on Stripe, and asynchronous rails settle on completely different clocks (US ACH takes 4 days, Japanese Konbini takes 3 days, and European SEPA takes `T+6`). Treating localization as string translation causes code to ship or settle orders as soon as `checkout.session.completed` fires, turning timing gaps into bad debt.

Second, **cross-domain edits and naive inheritance distort invariants**. A campaign PR reaches across and sets `funds.settlement.hold_days` to `1`, or drops UK 3DS verification from `2` down to `0`. Meanwhile, most config centers only support full replacement (`override`) or additive merging (`additive_union`). When EU rules allow SEPA transfers, the UK child market must subtract SEPA, and product teams must be blocked from sneaking in an unapproved `crypto_voucher` method, neither replacement nor addition handles subtraction safely. Internal node IDs cause another failure mode: when application code hardcodes raw tree node identifiers, introducing nested sub-markets breaks targeting silently.

Third, **configuration quietly turns into a shadow transaction engine**. As soon as config values carry expressions like `price * 0.8 - tax`, deep conditional branches, or cross-service state checks, configuration stops acting as a parameter boundary and becomes unreviewed production transaction code. Well-known industry incidents point to the same hazard: Knight Capital lost `$440M` to `$460M` in 45 minutes after a partial deployment reactivated a dormant 2003 flag bit, and Slack suffered a 6-hour outage when rolling back a boolean flag left stale HAProxy routing state behind. Without explicit owners, review TTLs, and complexity caps, flat toggles turn into landmines.

To lock down all three failure modes without building another generic rule engine, `domain-config-engine` organizes 27 typed keys in `src/layers/registry.ts` across three orthogonal axes: `Scope Hierarchy (global -> region -> country -> channel)`, `4 Isolated Layers (Capability / BusinessPolicy / Presentation / Orchestration)`, and `4 Merge Strategies (override / additive_union / restricted_intersect / locked_floor)`. Every key declares an `owning_domain`, layer, safe fallback `default_value`, `ttl_or_review_date`, and `blast_radius` (`money`, `entitlement`, `safety`, `privacy`, `high_traffic`, or `cosmetic`), with `money`, `safety`, and `privacy` automatically deriving a `critical` risk tier. Above all, it assigns strict write ownership across the four core domains:

| Domain | Owned Facts | Read-Only Upstream Contracts | Forbidden Writes |
| --- | --- | --- | --- |
| **Trade (`trade`)** | Quote currency, statutory tax mode and rate, fulfillment state machine, refund window, COD cap | `RuntimeContext` | Marketing subsidy split, Funds `T+N` hold, Commission payout math |
| **Marketing (`marketing`)** | Promo discount percentage, stacking rules, platform/merchant subsidy split, campaign banner | `TradeQuoteContract` | Statutory tax display, `funds.settlement.*`, Commission base formula and payout trigger |
| **Funds (`funds`)** | Allowed payment rails, 3DS/KYC floor, PSP fee bps, `T+N` settlement hold | `Trade` + `Marketing` contracts | Coupon discounts, creator affiliate rate, refund window duration |
| **Commission (`commission`)** | Base formula, affiliate rate bps, payout hold and trigger event, refund clawback toggle | `Trade` + `Marketing` + `Funds` contracts | Tax basis, promo subsidy split, payment risk verification floor |

Three structural barriers enforce these layers: `Capability` accepts only boolean enablement switches, `Orchestration` accepts only bounded stage sequences (`orchestration.order.stages`), and `Presentation` is structurally barred from pricing or settlement math. Any rule change whose `author_domain` does not match the key's `owning_domain` fails `assertDomainWriteAccess`, and presentation rules referencing trade or funds fields are rejected immediately. During resolution, `resolveSchemaCell` (`src/resolver/engine.ts`) walks `schema default -> global -> region -> country -> channel` plus facet specificity (`industry`, `user_state`, `campaign_stage`) in a single pass: `restricted_intersect` lets child scopes narrow parent allowlists while logging unauthorized additions into `blocked_additions`, and `locked_floor` records a `locked_clamp` step whenever a child scope attempts to drop below `floor_value` so the linter blocks it before merge.

## The four-domain immutable contract pipeline and 30-cell blast radius

Static write ACLs alone cannot stop cross-domain leaks, because in both opening incidents marketing only touched discount keys and commission only touched payout keys. Catching rules that look valid in isolation yet bleed money together requires evaluating the four domains in a fixed one-way order and running that pipeline as a pre-merge PR check.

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

Inside `evaluateDomainPipeline` (`src/orchestration/pipeline.ts`), every request is normalized once at the edge into an immutable, SHA-256-fingerprinted `RuntimeContext` covering country, industry, channel, user state, and campaign stage. Each stage runs strictly left to right and freezes its output contract with `Object.freeze()`. Arithmetic runs in integer cents and basis points (`bps`) so multi-currency and tax splits never accumulate floating-point drift. If any rule attempts to read raw request attributes (`raw_attribute_reads`) instead of consuming the normalized context, `DCE_RAW_ATTRIBUTE_LEAK` rejects it outright.

Walking a UK Web `$200.00` (`20000` cents) retail order through the pipeline makes the arithmetic concrete. First, `TradeQuoteContract` fixes UK statutory `tax_inclusive` pricing at 20% VAT (`2000` bps): back-calculating yields a `16667`-cent tax basis, `3333` cents (`$33.33`) in tax remittance, and `20000` cents payable before promos, alongside the refund window and fulfillment state machine (`online_preauth` or `cod_delivery_confirm`). Second, `MarketingPromoContract` reads that frozen trade contract; under a 20% platform-funded coupon (`platform_100`), the discount is `4000` cents (`$40.00`), cutting customer payable to `16000` cents (`$160.00`) without touching tax basis or settlement holds. Third, `FundsSettlementContract` reads the first two contracts, narrows EU payment rails to drop `SEPA` via `restricted_intersect`, enforces `funds.fraud.verification_floor >= 2` via `locked_floor`, and calculates a `290` bps PSP processing fee (`464` cents, or `$4.64`) against `16000` cents of net settled cash.

At step four, `CommissionPayoutContract` exposes the fork. Under `net_after_promo_and_tax` (`16000 - 3333 = 12667` cents), a 15% creator commission equals `1900` cents (`$19.00`). Flipping `commission.base_formula` to `gross_pre_promo` restores the commission basis to `20000` cents, paying the creator `3000` cents (`$30.00`), an extra `$11.00` leaked on a single order. Putting every integer-cent deduction into the unit-economics equation gives:

`net_settled_cash - tax_remittance - processing_fee - platform_promo_subsidy - creator_commission = platform_net_margin_cents`

After subtracting `3333` cents for VAT, `464` cents in PSP fees, `4000` cents in platform subsidy, and `3000` cents in creator payout, only `5203` cents remain before merchant settlement is even counted. Instead of waiting for month-end finance reports, `src/guardrails/linter.ts` (`dce lint`) blocks these coupling defects during PR validation:

- **`DCE_CROSS_DOMAIN_WRITE`**: Rejects any rule whose `author_domain` differs from the schema's `owning_domain`, such as a marketing PR editing `funds.settlement.hold_days`.
- **`DCE_MARGIN_DOUBLE_BLEED`**: Blocks any `platform_100` discount `>= 15%` paired with `gross_pre_promo` commission, or any resolved context where `platform_net_margin_pct < 5%`.
- **`DCE_PAYOUT_BEFORE_SETTLEMENT`**: Rejects configurations where `commission.payout_hold_days < max(funds.settlement.hold_days, ceil(refund_hours / 24))`, or where `cod` is enabled alongside `commission.payout_trigger = 'order_placed'`.
- **`DCE_CLAWBACK_RISK_UNPROTECTED`**: Blocks open refund windows paired with `clawback_on_refund = false`, and blocks `trade.cod.max_order_usd > 150` whenever `funds.fraud.verification_floor < 2`; exceeding the KYC-free COD ceiling (`$300` or legacy `Rp 3,000,000`) also triggers `DCE_RISK_CEILING_EXCEEDED`.
- **Structural and silent-failure guards**: `DCE_LOCKED_FLOOR_VIOLATION` stops child scopes from weakening safety or privacy floors; `DCE_STATUTORY_TAX_DISPLAY` rejects switching `UK` (VAT), `JP` (10% tax-inclusive), or `SG` (9% GST) to `tax_exclusive`; `DCE_SILENT_200_CONTRACT_DROP` catches presentation changes that strip `price` or `currency` from `presentation.product_card.fields` while checkout remains active with no fallback contract, or `restricted_intersect` narrowing allowed payment rails down to zero; and `DCE_SHADOW_TRANSACTION` plus the complexity budget (`Explanation Cost`, computed as `condition_depth * 3 + cross_domain_refs * 5 + coupled_fields * 2 + expr_mutation (10) + external_deps * 4`, warning above `12` and failing above `20`) reject transaction expressions disguised as config. `DCE_ZERO_HIT_STALE_RULE` and `DCE_EXPIRED_RULE_TTL` surface unused or expired overrides, while legacy `commerce.*` and `growth.*` keys remain lintable alongside the four-domain keys for gradual migration.

Passing one context cell does not guarantee safety across other markets. `computeBlastRadiusDiff` evaluates every patch against a 30-cell matrix spanning 5 markets (`US`, `UK`, `JP`, `SG`, `ID`), 3 product types (`retail`, `digital_goods`, `b2b`), and 2 channels (`app`, `web`). Both the CLI diff and the browser workbench's **CI Guardrails & Cross-Domain Rules** tab (`?tab=guardrails`) render cell-by-cell before-and-after values plus any expansions blocked by `restricted_intersect` or `locked_floor`. When an identical regional override recurs across `>= 3` markets, `dce promote` flags it for consolidation into the `global` core, turning the "three stable recurrences before abstracting" rule from [Shared Core and Local Variation](/en/writing/2023/03/shared-core-and-local-variation/) into an automated check.

![Tab 3 CI Guardrails & Cross-Domain Rules view showing the Double Bleed preset triggering CI PR MERGE GATE BLOCKED across the 30-cell blast-radius matrix](/images/projects/domain-config-engine/guardrails.webp)
*The CI Guardrails tab (?tab=guardrails): setting `commission.base_formula` to `"gross_pre_promo"` alongside a 20% platform-funded coupon flags all 30 market-by-product-by-channel cells and blocks the merge gate with explicit diagnostic codes.*

Once a change clears linting, `src/release/state-machine.ts` moves it through a 10-state release lifecycle: `Draft -> Validating -> PendingReview -> Scheduled -> Canary -> Active`, plus `Deprecated`, `Archived`, `Rejected`, and `RolledBack`. Any change touching `money`, `safety`, or `privacy` requires independent sign-off from both `domain_owner` and `regional_lead` (`domain_owner !== regional_lead`). AI agents connected via `--mcp` can inspect provenance and submit `Draft` proposals, but attempting to approve or activate a release throws `AGENT_APPROVAL_FORBIDDEN`. During `Canary`, default thresholds allow zero `silent_200_price_drops` and zero `entitlement_mismatches` (alongside `<= 2%` attribution drop and `<= 0.5%` 5xx rate), triggering an O(1) rollback to the previous immutable `snapshot_hash` on breach. Downstream services consume sanitized DTOs via `projectToDomainConsumer()` and `evaluateOfrepBulk()`, stripping internal config tree node IDs so product code never couples to config-tree internals.

## Comparing LaunchDarkly, Shopify Markets, OPA, and OpenFeature

Before writing the engine, I evaluated four widely used tools against the same December 2026 baselines and multi-domain coupling constraints to see where each one fits and where gaps remain.

**LaunchDarkly** gives teams a mature SaaS control plane, 30+ SDKs, guarded rollouts, and stale-flag detection. Yet its data model remains flat flags and JSON payloads without four-layer semantic isolation (`Capability`, `BusinessPolicy`, `Presentation`, `Orchestration`) or hierarchical subtraction (`override` vs. `restricted_intersect`). Approval workflows sit behind the Enterprise tier, and the platform does not model unit-economics coupling across independent business domains.

**Shopify Markets** is one of the cleanest production references for splitting per-request Market Context (`@inContext`) from a shared commerce core and separating Presentment, Shop, and Settlement currencies. Its boundary is that it governs Shopify's own commerce stack, not standalone affiliate, search, or settlement-risk services. Its documented inheritance model also prevents child markets from subtracting individual entries from parent additive catalogs, and hardcoding raw `market.id` or `handle` keys already forced a migration away from deprecated identifiers (deprecated in April 2025, scheduled for removal in January 2027) once nested sub-markets shipped, which is directly why `domain-config-engine` strips internal node IDs at export time.

**OPA / Rego**, as a CNCF-graduated stateless policy evaluator (`PDP`), handles declarative authorization checks, unit tests, and Wasm bundle distribution well. However, Rego answers point policy queries without a four-layer config registry, field-level market provenance, domain write ACLs, or a built-in two-person approval and Canary rollback state machine. Building four-domain coupling governance on OPA alone still requires designing the entire control plane and blast-radius diff layer around it.

**OpenFeature (`OFREP`)** is a CNCF-incubating vendor-neutral flag API and remote evaluation protocol designed for downstream runtime consumption, not upstream config governance or pre-merge money-leak linting. Rather than inventing another runtime client protocol, `domain-config-engine` handles upstream domain boundaries, contract evaluation, and CI guardrails, then exports standard OpenFeature / OFREP v1 payloads via `src/adapters/ofrep.ts`.

## Wiring the GitHub Actions PR gate and where config ends

To inspect how the four contracts interact before touching a repository, start in the [live workbench](https://liyuk.github.io/domain-config-engine/) (`EN / 中文` switchable in the header). Pick a market (`US`, `UK`, `JP`, `SG`, or `ID`), channel, and gross order amount on the left, click one of the fault triggers, and watch the four contract cards, integer-cent unit economics bar, and the 30-cell matrix under `?tab=guardrails` flag the exact failure codes. Clicking **CI PR Gate Snippet** copies the [GitHub Action workflow](https://github.com/Liyuk/domain-config-engine/blob/main/examples/github-action/dce-lint.yml) directly.

Existing repositories can run pre-merge linting without cloning this codebase via `npx`, while TypeScript projects running Node `24.18.0` can call `evaluateDomainPipeline(registry, rules, context, orderGrossUsd)` directly:

```bash
# Run strict pre-merge checks in an existing repository's CI workflow
npx --yes --package=domain-config-engine@^2.0.0 dce lint --file config/domain-rules.json --strict

# Clone locally to run strict typechecking and all 34 unit, CLI, and MCP tests
git clone https://github.com/Liyuk/domain-config-engine.git
cd domain-config-engine
npm ci && npm run typecheck && npm test

# Resolve UK Web config and export a clean Trade contract DTO
node bin/dce.mjs resolve --country UK --channel web --contract trade

# Inspect field provenance after restricted_intersect narrows EU rails for UK Web
node bin/dce.mjs resolve --country UK --channel web --key funds.payment.allowed_methods --explain

# Simulate double bleed, early payout, 30-cell diff, and Canary silent-200 rollback
node bin/dce.mjs lint --scenario double_bleed
node bin/dce.mjs lint --scenario payout_before_settlement
node bin/dce.mjs diff --scenario silent_200
node bin/dce.mjs release --scenario uk_bnpl_rollout --canary-fail
```

The project is at `v2.0.0` (`active`), passing strict `tsc --noEmit`, 34 `node --test` cases, and headless Chromium interaction checks at `1440×900` across all 5 markets, 2 channels, 4 coupling faults, and 4 workbench tabs. Before deploying it as a production control plane, three implementation boundaries matter. First, `ReleaseGovernanceEngine` stores snapshots in memory and exports JSON without bundled PostgreSQL optimistic-locking tables or an etcd/Redis watch backend. Second, schema keys register statically in TypeScript at build time via `LayerRegistry` with no hot-loaded external DSL or Wasm plugin sandbox. Third, Canary rollback reacts to caller-supplied `CanaryMetrics` snapshots rather than running an embedded Prometheus or OpenTelemetry scraper, and `node bin/dce.mjs --mcp` exposes only read diagnostics and `Draft` proposals.

An equally important architectural boundary governs what stays out of config altogether. Once a rule pushes past `Explanation Cost > 20`, or needs multi-step fulfillment state transitions, loops, or cross-table locking, it belongs in a **domain plugin, explicit protocol, or dedicated state machine** rather than rule JSON. Just as intentionally, `domain-config-engine` is not a boolean toggle board for single-country teams, not a Bayesian or CUPED experimentation warehouse, not a replacement for Nacos, Apollo, or Vault for service discovery and secret custody, and not an order or accounting database. It guards the contract line between trade, marketing, funds, and commission before a config change merges.

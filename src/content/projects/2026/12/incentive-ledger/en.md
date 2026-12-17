---
title: "incentive-ledger: A Double-Entry Kernel and Console for Billing Credits and Promo Subsidies"
seoTitle: "incentive-ledger: Double-Entry Billing Credits Ledger"
description: "A zero-dependency Python 3.12 double-entry kernel and six-view TypeScript console enforcing four-ledger separation, FIFO expiring lots, tri-timestamp attribution gates, proportional partial-refund clawbacks, and a $0.00 trial balance."
primaryQuery: "double-entry billing credits and promo subsidy ledger"
searchIntent: project
relatedQueries: ["proportional clawback on partial refund", "separating promo liability and budget ledgers", "tri-timestamp attribution reconciliation diff", "open-source promo engine vs financial ledger"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/incentive-ledger
hero:
  src: /images/projects/incentive-ledger/hero.webp
  alt: "incentive-ledger v1.3.0 Overview console showing total credits granted, redeemed amount, outstanding liability, net reclaimed amount, live quick-action buttons, and user wallet breakdown"
  caption: "The Overview tab (?tab=overview): four live quick actions post balanced double-entry journal entries into the browser ledger while the header and sidebar verify a $0.00 trial balance."
draft: true
tags: [open-source, python, typescript, systems-design, settlement, auditability, risk-management]
translationKey: 2026/12/incentive-ledger
---

Once a growth or billing system goes live, the hardest problems are rarely about how to configure a coupon. They show up in three questions when the numbers stop adding up: why did these 200 points vanish, how do you claw back cashback after a 50% partial refund when the user has already spent part of it (and who absorbs the gap), and when an ad network delivers a conversion callback three days late at midnight, should it settle under today's edited campaign rules or the rules active when the order actually happened?

I broke down that gap in [How a Marketing Campaign Becomes a Growth System: From Transaction Facts to Auditable Entitlements](/en/writing/2026/08/referral-rewards-fraud-control/). Promotion engines calculate cart discounts while financial core ledgers move money, leaving an unowned zone in between. Promo tools often fold wallet balances, marketing expense pools, and expiring points into a single `user_credits` table, which breaks down on partial refunds, device-cluster fraud holds, or late attribution callbacks. Core financial ledgers keep debits and credits tight, yet know nothing about rule versions pinned to event timestamps, exclusivity groups, FIFO expiring lots, or proportional clawbacks. To connect campaign pricing rules with double-entry conservation, I built [incentive-ledger](https://github.com/Liyuk/incentive-ledger) (currently `v1.3.0`): a zero-dependency Python 3.12 standard-library ledger kernel paired with a strict TypeScript six-view console compiled into a single HTML file (with live `EN / 中文` switching).

## Why a gap opens between promo engines and core ledgers

The moment credits and points sit in a mutable `balance` column updated in place, three distinct quantities blur together: settled external cash, unredeemed liability owed to users, and remaining budget available for active campaigns. The kernel separates accounting into four bounded ledgers behind a tri-timestamp ingestion gate that catches out-of-order and late callbacks:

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

Four hard boundaries enforce this layout in integer minor units (`cents`, explicitly rejecting floats):

1. **`CashSettlementFact` consumes external cash facts read-only.** Settled payments, refunds, and chargebacks enter strictly from payment-gateway webhooks. Fraud freezes or reward clawbacks never alter the cash record of an order a user already paid for.
2. **`EntitlementLedger` tracks FIFO expiring benefit lots.** Points, cashback, scoped coupons, and quotas are recorded as grant lots, burned oldest-first (`FIFO`) at redemption, and constrained by `available = granted + adjusted - used - expired - frozen - reversed`.
3. **`BudgetLedger` separates committed liabilities from realized spend.** Marketing pools distinguish `committed_outstanding` (granted credits not yet redeemed) from `spent_realized` (subsidies actually burned at checkout) under `available_budget = allocated - committed_outstanding - spent_realized - frozen + returned`, pausing campaigns automatically when a pool hits its cap.
4. **`PriceSnapshot` pins pricing receipts to `occurred_at`.** Each `Quote -> Commit -> Charge -> Settle` snapshot binds to the rule version and exclusivity group active at `occurred_at`. Inbound events carry `occurred_at`, `received_at`, and `decided_at`, so a callback arriving days late never re-prices an older order under newer rules. Duplicate callbacks, late windows, cross-channel reattribution conflicts, and clawback gaps route into a typed `ReconciliationDiff` queue (`duplicate_event`, `window_late`, `reattribution_conflict`, `clawback_deficit`, `amount_mismatch`, `state_mismatch`).

Partial refunds and abuse freezes are where this separation earns its keep. On a partial refund, the kernel first freezes and reverses unspent credit lots in the user's wallet, then returns recovered commitments to `BudgetLedger`. If the user already spent part of the reward before refunding, the kernel refuses to push the wallet balance negative and logs the shortfall as an explicit `clawback_deficit` diff item for manual adjustment or future offset. Manual risk waivers and adjustments (`PENDING_APPROVAL`) require four-eyes sign-off (`approver_id != proposer_id`).

## Six console views and live balance checks

Instead of leaving ledger mechanics buried in CLI logs, the frontend console follows the layout patterns of Modern Treasury Ledgers, Stripe Billing Credits, and Talon.One across six linked views:

- **Overview (`?tab=overview`)**: Displays live totals for granted credits, redeemed usage, outstanding liability, and reclaimed risk amounts. Four quick actions (`+ Issue $20 Credit`, `Checkout $89 Order`, `Refund & Clawback`, and `Hold / Freeze Account`) post immutable, balanced journal entries and refresh balances immediately.
- **Chart of Accounts (`?tab=accounts`)**: Organizes accounts under `LIABILITY · User Credit Wallet`, `EXPENSE · Promo Subsidy`, `ASSET · Platform Funding Pool`, `REVENUE · Settled Orders`, and `EQUITY`, showing `Pending`, `Posted`, and `Available` balances per wallet and campaign.
- **Journal Entries (`?tab=journal`)**: Clicking any journal row opens a right-side inspector drawer verifying `Σ Debit == Σ Credit` down to `$0.01`, alongside `idempotency_key`, `correlation_id`, and the raw JSON payload.

![Journal Entries view with the right-side inspector drawer verifying balanced debit and credit lines, idempotency keys, and JSON payload for je_00014](/images/projects/incentive-ledger/journal-inspector.webp)
*Journal Entries tab (?tab=journal): opening `je_00014` (`$89.00` checkout) shows `Stripe Settled Cash Clearing ($69.00) + user_alice Credit Wallet ($20.00) == Settled Order Revenue ($89.00)`.*

- **Campaigns & Simulator (`?tab=campaigns`)**: Lists rule versions, exclusivity groups, and budget pool utilization for campaigns (`welcome_20`, `q4_vip_cashback`, `referral_25`, `loyalty_2x`, `flash_credit_250`, `social_invite_40`), paired with a live checkout promo calculator. Adjust cart subtotal (`$25-$300`), coupon code, user tier (`New`, `Standard`, or `VIP`), and FIFO wallet credit burn to inspect discount stacking, margin warnings, and one-click ledger posting.

![Campaigns & Simulator view showing the live checkout promo calculator, discount stacking order, low-margin warning, and promotional budget pools](/images/projects/incentive-ledger/campaigns-calculator.webp)
*Campaigns & Simulator tab (?tab=campaigns): combining `WELCOME20`, VIP tier discount, and FIFO wallet credit burn on a `$120.00` cart triggers a `LOW MARGIN (3.6%)` warning above the active campaign budget table.*

- **Clawbacks & Risk (`?tab=clawbacks`)**: Includes four adversarial scenarios (a six-account same-device self-referral ring, split-order threshold gaming, proportional partial-refund clawbacks, and VIP goodwill waivers) with one-click offsetting reversals, balance freezes, and a four-eyes approval queue.
- **Reconciliation (`?tab=reconciliation`)**: Computes the live trial balance (`Assets + Expenses = Liabilities + Revenue + Equity`), checks `Difference = $0.00` plus five conservation invariants, exports full journal CSV and trial-balance JSON, and provides an **Embed Kernel** modal with the Python integration snippet.

## Comparing Voucherify, TigerBeetle, OfferKit, and Medusa

Before writing code, I checked four established product categories against the same ledger and risk requirements using December 2026 repositories and vendor documentation:

| Option | Positioning and license | Practical boundary for incentive ledgers and clawbacks |
|---|---|---|
| **Voucherify / Talon.One** | Commercial SaaS promo and loyalty engines (Voucherify from \$650/mo; Talon.One enterprise quote) | Mature rule builders and webhooks, but raw cart and user context leaves your network; neither separates committed liability from realized promo expense across four ledgers or computes counterfactual holdout P&L |
| **TigerBeetle / Formance / Blnk** | Financial core ledgers (TigerBeetle Apache-2.0, Formance MIT core with \$120K/yr enterprise tier, Blnk Apache-2.0) | Strong atomic transfers and core accounting, yet unaware of rule versions pinned to `occurred_at`, exclusivity groups, device-cluster holds, or proportional partial-refund clawbacks |
| **OfferKit** | MIT-licensed TypeScript self-hosted agent-first promo engine | Clean split between `validate` and idempotent `redeem`, but explicitly omits reversals (no rollback endpoint; cancelling an order does not reverse redemptions) and lacks a budget liability ledger |
| **Medusa (`@medusajs/promotion`)** | MIT-licensed headless commerce framework and promotion module | Supports order rollbacks via its Workflows SDK, but promotion rules stay tightly coupled to e-commerce cart and ORM models rather than acting as a standalone cross-product boundary kernel |

`incentive-ledger` targets the space between those tools: not a high-TPS general bank storage engine and not an ORM-bound storefront plugin, but a focused kernel for credit entitlements, budget liabilities, late attribution, and proportional clawbacks.

## How to use it

To walk through the double-entry posting and clawback loop in 30 seconds, start with the browser console:

1. Open the [incentive-ledger live console](https://liyuk.github.io/incentive-ledger/) (switchable between `EN` and `中文` in the top bar, preloaded with 12 synthetic journal entries).
2. In **Overview**, click `+ Issue $20 Credit` and `Checkout $89 Order`, then open **Journal Entries** and select `je_00014` or `je_00013` to inspect the balanced debit/credit lines in the right-side drawer. Next, adjust cart amounts in **Campaigns & Simulator** to check net margin, trigger a partial-refund reversal in **Clawbacks & Risk**, and confirm `Difference = $0.00` in **Reconciliation**.

To run the Python kernel, 30-day deterministic simulation, and CLI locally (requires Python `>= 3.12` with zero `pip` dependencies; rebuilding the static console requires Node 24):

```bash
git clone https://github.com/Liyuk/incentive-ledger.git
cd incentive-ledger

# 1. Run Python unit and integration tests
PYTHONPATH=src python3 -m unittest discover -s tests -v

# 2. Run the 30-day deterministic 6-campaign simulation and $0.00 conservation check
PYTHONPATH=src python3 -m incentive_ledger demo
PYTHONPATH=src python3 -m incentive_ledger verify

# 3. Trace partial-refund clawbacks, FIFO expiring lots, and open diff items
PYTHONPATH=src python3 -m incentive_ledger trace u_clawback_demo
PYTHONPATH=src python3 -m incentive_ledger trace u_points_fifo
PYTHONPATH=src python3 -m incentive_ledger diffs --status open

# 4. Optional: typecheck and rebuild the standalone docs/index.html console
npm ci && npm run typecheck && npm run build:demo
```

Across a 30-day synthetic window (`2026-11-15` to `2026-12-14`), `demo_gen.py` executes 402 events, 226 cash facts, 185 grant lots, 601 price snapshots, and 8 diff tickets: `$6,414.00` issued (`$1,474.00` redeemed, `$4,900.00` outstanding liability including `$200.00` held for risk, and `$40.00` clawed back), keeping trial-balance and four-ledger drift at `$0.00`. To embed the kernel inside a Python service, import `IncentiveKernel`, register a `CampaignVersion`, and call `process_event()` followed by `verify_reconciliation()`.

## Current status, real limits, and what it skips

The project is at `v1.3.0` (`active`), passing its Python standard-library test suite, 30-day `$0.00` conservation verification, and strict TypeScript build checks. Before deploying it into a multi-node production stack, three architectural limits matter:

1. **In-memory storage with no bundled database row-lock migrations.** Ledger state currently lives in memory and JSON/CSV exports without PostgreSQL schema migrations or row-locking adapters.
2. **Concurrent budget-pool contention is verified in single-process semantics only.** Multi-worker production deployments must back budget deductions and idempotency keys with database unique constraints and row-level locks.
3. **The browser console is a synchronous mirror; the Python kernel is the source of truth.** Frontend logic in `web/src/engine.ts` exists for interactive inspection and verification in the browser, while production accounting should rely strictly on `IncentiveKernel` and `verify_reconciliation()`.

What `incentive-ledger` leaves out is equally explicit: it is not a payment gateway or bank clearinghouse (no card acquiring, ACH transfers, or money custody), not a full storefront with SKU catalogs, inventory, or shipping, not an outbound email or SMS delivery service, and not a W-9/1099 creator tax-payout platform. Bug reports and additional reconciliation edge cases are welcome in the [GitHub repository](https://github.com/Liyuk/incentive-ledger).

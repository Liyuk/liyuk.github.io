---
title: "incentive-ledger: A Double-Entry Kernel and Console for Billing Credits and Promo Subsidies"
seoTitle: "incentive-ledger: Double-Entry Credits Ledger"
description: "A Python 3.12 standard-library double-entry kernel and six-view TypeScript console enforcing four-ledger separation, FIFO expiring lots, tri-timestamp attribution gates, proportional partial-refund clawbacks, and a $0.00 trial balance."
primaryQuery: "double-entry billing credits and promo subsidy ledger"
searchIntent: project
relatedQueries: ["proportional clawback on partial refund", "separating promo liability and budget ledgers", "tri-timestamp attribution reconciliation diff", "open-source promo engine vs financial ledger"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/incentive-ledger
websiteUrl: https://liyuk.github.io/incentive-ledger/
highlight: "Open source · Double-entry promo ledger"
hero:
  src: /images/projects/incentive-ledger/hero.webp
  alt: "incentive-ledger v1.3.0 Overview console showing total credits granted, redeemed amount, outstanding liability, net reclaimed amount, live quick-action buttons, and user wallet breakdown"
  caption: "The Overview tab (?tab=overview): four live quick actions post balanced double-entry journal entries into the browser ledger while the header and sidebar verify a $0.00 trial balance."
draft: false
tags: [open-source, python, typescript, systems-design, settlement, auditability, risk-management]
translationKey: 2026/12/incentive-ledger
---

Tracing one ordinary `$89.00` checkout from grant to refund shows quickly where most growth-system accounting goes wrong.

Suppose `user_alice` holds a `$20.00` welcome credit (`welcome_20`). At checkout her cart totals `$89.00`, so she burns `$20.00` from her wallet and pays `$69.00` on her card through Stripe. If the application stores credits in a mutable `user_credits` table, the checkout handler looks deceptively clean: record `$69.00` on the order and run `balance -= 2000` on the wallet.

The next morning's reconciliation, or a refund on that same order, breaks three numbers at once. First, **order revenue is wrong**: the customer bought `$89.00` of goods, yet revenue was booked as `$69.00` of cash with no clean accounting line showing whether the `$20.00` promo subsidy reduced revenue or hit marketing expense. Second, **unredeemed liability blurs into spent budget**: before `user_alice` checked out, the platform owed her `$20.00` of unburned entitlement (`committed_outstanding`); only at redemption did it turn into realized marketing cost (`spent_realized`). Collapsing both into one balance hides how much liability is still sitting in user wallets and keeps budget pools from pausing cleanly when they hit their cap. Third, **refunds fail whenever rewards were already spent**: if that `$89.00` order earned cashback and the buyer asks for a partial or full refund after spending part of it, `balance -= 2000` either drives the wallet into an illegal negative balance or silently drops the unrecovered loss instead of logging an auditable `clawback_deficit`. Worse, if an ad-network callback arrives three days late after the campaign's threshold changed yesterday, re-evaluating the order directly applies today's rules to an older purchase.

I mapped that ownership gap in [How a Marketing Campaign Becomes a Growth System: From Transaction Facts to Auditable Entitlements](/en/writing/2026/08/referral-rewards-fraud-control/). Promo engines calculate cart discounts and financial core ledgers move money, leaving an unowned zone in between. To connect campaign rules, late attribution, and double-entry conservation in one place, I built [incentive-ledger](https://github.com/Liyuk/incentive-ledger) (currently `v1.3.0`): a Python 3.12 standard-library four-ledger kernel paired with a single-file TypeScript six-view [live console](https://liyuk.github.io/incentive-ledger/) (`EN / 中文` switchable in the header) to inspect the entire path from grant to partial-refund clawback.

## Splitting one transaction across four bounded ledgers

Fixing `balance -= 2000` does not start with adding more status flags. It starts by separating four distinct accounting quantities that never belonged in one column, guarded at ingestion by a tri-timestamp gate that isolates out-of-order and late callbacks.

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

Every calculation in the kernel runs in integer minor units (`cents`), rejecting `float` inputs at the boundary so rounding drift never accumulates across splits or partial refunds. Four ledgers keep ownership strict:

1. **`CashSettlementFact` consumes external cash facts read-only.** Settled payments (`payment_settled`), refunds (`refund_settled`), and chargebacks (`chargeback_settled`) enter only from payment-gateway events. Fraud holds or reward clawbacks never alter what the customer actually paid on a settled order. For the `$89.00` order, `CashSettlementFact` records only the `$69.00` cleared through Stripe and its processing fee, never mixing the `$20.00` coupon into bank cash.
2. **`EntitlementLedger` tracks FIFO expiring lots.** Points, cashback, scoped coupons, and quotas are issued as discrete `EntitlementLot` records rather than one pooled counter. Redemptions burn the oldest-expiring eligible lot first (`FIFO`) under the strict conservation rule `available = granted + adjusted - used - expired - frozen - reversed`. That makes every point expiration or order consumption traceable back to its exact grant lot.
3. **`BudgetLedger` separates committed liabilities from realized spend.** When the platform grants `user_alice` her `$20.00` credit, the budget pool posts a `RESERVE` entry moving funds from available budget into `committed_outstanding`. Only when she redeems that `$20.00` at checkout does `REALIZE` transfer the amount from `committed_outstanding` to `spent_realized`. Available budget stays pinned to `available_budget = allocated - committed_outstanding - spent_realized - frozen + returned`, automatically pausing campaigns once a pool reaches zero.
4. **`PriceSnapshot` pins pricing receipts to `occurred_at`.** Each `Quote -> Commit -> Charge -> Settle` snapshot binds permanently to the `CampaignVersion` and `exclusivity_group` active at `occurred_at`. Inbound events carry `occurred_at` (when the user acted), `received_at` (when the webhook arrived), and `decided_at` (when the kernel evaluated it), so a conversion callback arriving three days late never re-prices an older order under edited rules. Duplicate callbacks (`duplicate_event`), late windows (`window_late`), cross-channel conflicts (`reattribution_conflict`), amount or state mismatches, and clawback shortfalls (`clawback_deficit`) route into a typed `ReconciliationDiff` queue. Meanwhile, probabilistic multi-touch attribution weights stay isolated under a read-only `MEASUREMENT` number category so analytics models can never write to financial ledgers.

When a refund lands, `apply_proportional_clawback` in `src/incentive_ledger/clawback.py` computes the cumulative refund ratio in exact `Decimal` arithmetic (`min(1, cumulative_refunded / original_gross)`, rounded `ROUND_HALF_UP` minus amounts already clawed back or logged as deficit so subsequent partial refunds never double-count). It reverses any already-frozen units first (`REVERSE`), then freezes unspent available units (`FREEZE`) and appends negative `REVERSE` entries while returning recovered commitments to `BudgetLedger` via `release_commit`. If the buyer already spent part of the grant before refunding (`recovered < delta_owed`), the kernel refuses to push the wallet below zero and logs the remainder as an explicit `clawback_deficit` diff ticket for manual adjustment or future offset. Manual risk waivers and adjustments (`PENDING_APPROVAL`) pass through a mandatory four-eyes gate (`approver_id != proposer_id`).

## Inspecting double-entry lines and the \$0.00 trial balance across six views

CLI summaries verify totals, yet inspecting individual debit and credit legs is much faster when you can click through a live ledger. Following layout conventions from Modern Treasury Ledgers, Stripe Billing Credits, and Talon.One, the static console exposes the `$89.00` checkout and refund loop across six linked views.

In **Overview (`?tab=overview`)**, top KPI cards track total granted credits, redeemed usage, outstanding liability, and net reclaimed risk amounts alongside four live action buttons (`+ Issue $20 Credit`, `Checkout $89 Order`, `Refund & Clawback`, and `Hold / Freeze Account`) that post balanced journal entries directly into the browser ledger. Issuing `$20.00` and running the `$89.00` checkout updates **Chart of Accounts (`?tab=accounts`)** across all five accounting classes (`ASSET`, `EXPENSE`, `LIABILITY`, `REVENUE`, `EQUITY`), separating `Pending`, `Posted`, and `Available` balances so rewards still sitting in a 24-hour cooling hold remain visible without becoming spendable.

Opening `je_00014` in **Journal Entries (`?tab=journal`)** slides out the right-side inspector drawer with line-by-line verification down to `$0.01`: debits of `$69.00` to `Stripe Settled Cash Clearing` and `$20.00` to `user_alice Credit Wallet` equal the `$89.00` credit to `Settled Order Revenue`, with zero drift, `idempotency_key`, `correlation_id`, and raw JSON payload attached. Full order revenue is recognized cleanly, wallet liability drops by `$20.00`, and cash clearing rises by `$69.00` in one balanced entry.

![Journal Entries view with the right-side inspector drawer verifying balanced debit and credit lines, idempotency keys, and JSON payload for je_00014](/images/projects/incentive-ledger/journal-inspector.webp)
*Journal Entries tab (?tab=journal): opening `je_00014` (`$89.00` checkout) shows `Stripe Settled Cash Clearing ($69.00) + user_alice Credit Wallet ($20.00) == Settled Order Revenue ($89.00)`.*

To test non-fixed carts, **Campaigns & Simulator (`?tab=campaigns`)** pairs active campaign budget bars (`welcome_20`, `q4_vip_cashback`, `referral_25`, `loyalty_2x`, `flash_credit_250`, `social_invite_40`) with a live checkout calculator. Dragging cart subtotal (`$25` to `$300`), toggling `WELCOME20`, switching user tiers (`New`, `Standard`, or `VIP`), and enabling FIFO wallet credit burn recomputes stacking order and net margin in real time (for example, stacking promos on a `$120.00` cart raises a `LOW MARGIN (3.6%)` alert), with one-click posting back to the live ledger.

![Campaigns & Simulator view showing the live checkout promo calculator, discount stacking order, low-margin warning, and promotional budget pools](/images/projects/incentive-ledger/campaigns-calculator.webp)
*Campaigns & Simulator tab (?tab=campaigns): combining `WELCOME20`, VIP tier discount, and FIFO wallet credit burn on a `$120.00` cart raises a `LOW MARGIN (3.6%)` warning above the active campaign budget table.*

In **Clawbacks & Risk (`?tab=clawbacks`)**, four prebuilt adversarial cases walk through a six-account self-referral ring sharing device fingerprint `dev_fraud_ring_99`, split-order threshold gaming (`$200.00` split into three orders inside four minutes for `$60.00` in stacked bonuses), `user_carol`'s `$100.00` partial return on a `$185.00` order triggering a `$20.00` proportional clawback, and a `$15.00` VIP goodwill waiver queued for four-eyes sign-off. Executing an action posts offsetting reversals or moves balances into `liab:held_frozen`. Finally, **Reconciliation (`?tab=reconciliation`)** computes the live trial balance (`Assets + Expenses = Liabilities + Revenue + Equity`), checks `Difference = $0.00` across five conservation invariants, exports journal CSV and trial-balance JSON, and opens an **Embed Kernel** snippet for Python services.

## Where promo engines and core financial ledgers miss each other

Before building `incentive-ledger`, I reviewed four established tool categories using December 2026 repositories and vendor documentation. Each solves its own layer well, and each stops right at the boundary where incentive accounting breaks.

Commercial promotion SaaS platforms like **Voucherify** (listed from `$650/month`) and **Talon.One** (enterprise pricing) bring mature campaign builders, webhooks, and operator UIs. Adopting them sends raw cart and customer context outside your own infrastructure, and because they sit on the marketing side of the boundary, neither enforces a four-ledger split between committed liability and realized subsidy expense or models counterfactual `treatment - control` holdout P&L.

At the other end sit core financial ledgers such as **TigerBeetle** (Apache-2.0), **Formance Ledger** (MIT core with expiring wallets, reconciliation, and audit logs gated to its `$120K/year` Enterprise tier), and **Blnk** (Apache-2.0). TigerBeetle delivers high-throughput atomic transfers and Formance encodes multi-leg splits cleanly in Numscript, yet both are financial storage primitives. Neither understands campaign rule versions pinned to `occurred_at`, exclusivity groups, device-cluster fraud holds, or proportional partial-refund clawbacks.

Newer open-source promotion tools leave a different gap. **OfferKit** (MIT, TypeScript) cleanly separates `validate` from idempotent `redeem` for agent-first promo flows, yet its documentation states explicitly that it omits reversals (no rollback endpoint; cancelling an order does not reverse redemptions) and maintains no budget liability ledger. **Medusa (`@medusajs/promotion`)** (MIT) handles order rollbacks cleanly through its Workflows SDK, but its promotion rules remain tied to Medusa's e-commerce cart and ORM models rather than acting as a standalone kernel for multi-product credits, API quotas, and cashback.

`incentive-ledger` sits in the narrow gap between those systems: it does not compete with TigerBeetle on 500k TPS banking throughput or with Medusa on storefront carts, focusing strictly on credit entitlements, budget liabilities, late attribution, and proportional clawbacks at `$0.00` drift.

## Running the reconciliation check, and what remains before production storage

Running the Python kernel, unit suite, and deterministic 30-day simulation requires only Python `>= 3.12` and its standard library; Node 24 is only needed if you want to rebuild the standalone `docs/index.html` console:

```bash
git clone https://github.com/Liyuk/incentive-ledger.git
cd incentive-ledger

# 1. Run Python standard-library unit and integration tests
PYTHONPATH=src python3 -m unittest discover -s tests -v

# 2. Run the 30-day 6-campaign simulation and $0.00 conservation check
PYTHONPATH=src python3 -m incentive_ledger demo
PYTHONPATH=src python3 -m incentive_ledger verify

# 3. Trace partial-refund clawbacks, FIFO expiring lots, and open diff tickets
PYTHONPATH=src python3 -m incentive_ledger trace u_clawback_demo
PYTHONPATH=src python3 -m incentive_ledger trace u_points_fifo
PYTHONPATH=src python3 -m incentive_ledger diffs --status open

# 4. Optional: typecheck and rebuild the standalone docs/index.html console
npm ci && npm run typecheck && npm run build:demo
```

Across a 30-day synthetic window (`2026-11-15` to `2026-12-14`), `demo_gen.py` replays 402 events, 226 cash facts, 185 grant lots, 601 price snapshots, and 8 diff tickets: `$6,414.00` issued (`$1,474.00` redeemed, `$4,900.00` outstanding liability including `$200.00` held for risk, and `$40.00` clawed back). Take the anchor account `u_clawback_demo`: after receiving a `$40.00` grant and pre-spending `$25.00`, a 50% partial refund requires reclaiming `$20.00`, so the kernel freezes and reverses the remaining `$15.00` unspent balance (`je_00011`) and records the `$5.00` shortfall as an `open` `clawback_deficit` diff while keeping trial-balance and four-ledger drift at `$0.00`. The second anchor, `u_points_fifo`, verifies 14-day expiring lots burning in FIFO order, and the economics module checks `treatment - control` incremental profit alongside diminishing-returns budget caps. To embed the kernel inside a Python service, import `IncentiveKernel`, register `CampaignVersion` definitions, and call `process_event()` followed by `verify_reconciliation()`; to click through the 12 preloaded synthetic entries interactively, open the [live console](https://liyuk.github.io/incentive-ledger/).

The project is at `v1.3.0` (`active`), with passing Python tests, 30-day conservation checks, and strict TypeScript builds. Moving this kernel behind multi-node production traffic leaves three clear engineering steps and scope boundaries:

1. **In-memory storage still needs database migrations and row locks.** Ledger state currently lives in memory and JSON/CSV exports. Under concurrent multi-worker traffic competing for the same promo budget pool or deduplicating webhooks, journal rows, pool balances, and `idempotency_key` unique constraints must be backed by PostgreSQL transactions and `SELECT ... FOR UPDATE` row-level locks.
2. **The browser console is an inspection mirror, not the system of record.** `web/src/engine.ts` exists so engineers and finance reviewers can step through balanced postings and trial balances interactively; production accounting must rely exclusively on Python `IncentiveKernel` and `verify_reconciliation()`.
3. **Payment rails and storefront state remain out of scope.** `incentive-ledger` is not a PSP or bank clearinghouse (no card acquiring, ACH settlement, or money custody), not a full storefront with SKU catalogs, inventory, or shipping, not an email or SMS sender, and not a W-9/1099 creator tax-payout clearinghouse. Additional reconciliation edge cases and bug reports are welcome in the [GitHub repository](https://github.com/Liyuk/incentive-ledger).

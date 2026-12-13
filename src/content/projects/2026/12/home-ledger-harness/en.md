---
title: "home-ledger-harness: A Local-First Household Ledger and Grocery Price Radar"
seoTitle: "home-ledger-harness: Local-First Household Ledger"
description: "A local-first, AI-agent-driven household ledger and SKU-level grocery price tracker: zero bank sync, deterministic $0.00 Python reconciliation, a 3-step cost ladder, and a single-file HTML dashboard."
primaryQuery: "local-first household ledger receipt tracker"
searchIntent: project
relatedQueries:
  - "household budget without bank sync"
  - "grocery receipt SKU price tracker"
  - "AI coding agent personal finance workflow"
  - "open-source personal finance tools comparison"
createdAt: 2026-12-13
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/home-ledger-harness
draft: true
tags: [open-source, coding-agent, python, typescript, privacy, everyday-life]
translationKey: 2026/12/home-ledger-harness
---

[GitHub Repository](https://github.com/Liyuk/home-ledger-harness) · [Try the 6-Month Synthetic Demo](https://liyuk.github.io/home-ledger-harness/)

The open-source personal finance ecosystem already has mature options: Maybe Finance (now maintained by the community fork Sure) for net-worth dashboards, Actual Budget for local-first envelope budgeting, Firefly III for full-featured self-hosted accounting, and Beancount plus Fava for plain-text double-entry bookkeeping.

Yet when tracking everyday household spending, those tools leave a common gap. A bank feed tells you how much you spent at a given store on a given date, not which grocery items crept up in price, which lines were baby supplies, or which single purchase was a one-off piece of gear. I built [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness) to bring receipt-level SKU price tracking and fixed household baseline accounting into one local workflow.

With a handful of receipt photos, you can follow the workflow to generate a dashboard tailored to your own household without designing product features up front. Whenever you want to add a chart or change a filter later, an AI coding agent can modify the code directly. All examples and numbers below come from the repository's six-month Seattle synthetic dataset ([demo_data notes](https://github.com/Liyuk/home-ledger-harness/blob/main/demo_data/README.md), fixed seed `Seed = 20261213`, zero personal data).

## Why bank feeds and spreadsheets both fall short

Most household budgeting tools push people into one of two awkward compromises:

1. Commercial SaaS tools with automatic bank sync (such as Monarch or YNAB) typically cost over \$100 a year, require handing banking and credit card credentials to aggregators like Plaid, and break when banks rotate MFA prompts. Worse, the ledger still ends at a merchant-level line like `2026-10-14 · COSTCO WHSE · -$248.63`. You cannot tell how much of that bill went to pricier wild salmon, how much went to diapers, and how much was a camping tent or noise-canceling headphones.
2. Manual spreadsheets or plain-text double-entry ledgers force you to transcribe thermal-paper abbreviations such as `KS ORG EGGS 24CT` and `WILD SOCKEYE FILLET`, allocate sales tax and instant discounts across 40 lines by hand, and keep every entry balanced. Most households drop the habit within a few weeks.

`home-ledger-harness` turns the ledger into a local AI agent workflow instead of maintaining a backend database and data-entry UI:

- **Dual-mode input**: Drop grocery receipt photos or store flyers into `inbox/`, or record small cash and service expenses conversationally (`VERBAL_ENTRY`) across 10 life-service pillars (21 subcategories), including 8 grocery food groups, dining out, gas, auto insurance and maintenance, childcare and education, medical and pharmacy (`FSA/HSA`), flights, hotels and tickets, apparel, hair care, pet veterinary care, and gifts.
- **Semantic parsing by an AI agent**: Your AI coding agent (Antigravity, Claude Code, Cursor, Codex, and similar tools) reads [AGENTS.md](https://github.com/Liyuk/home-ledger-harness/blob/main/AGENTS.md), extracts line items from receipt photos, expands cryptic abbreviations, normalizes store names, and writes structured JSON.
- **Deterministic math and rules in Python**: The standard-library script [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py) enforces `$0.00` receipt reconciliation, proportional tax allocation on durable goods, isolation of one-off purchases, and periodic bill amortization. Passing `--data-dir` and `--out-html` keeps your private ledger completely outside the open-source repository.
- **Single-file offline dashboard**: [`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) compiles the strict TypeScript frontend into one self-contained HTML file, and `serve.sh` automatically refreshes the open browser tab within about 2.5 seconds after each rebuild.

```mermaid
flowchart LR
    A["Receipt Photos, Flyers & Verbal Notes (inbox/ or VERBAL_ENTRY)"] --> B["Stage 1: VLM / Chat Extraction (10 Pillars, $/lb, Tax, JSON Schema)"]
    B --> C["Stage 2: core.py Gate ($0.00 Reconciliation & Amortization)"]
    C -- "Mismatch or Ambiguous (<5%)" --> D["Escalate to Strong Vision Pass or User Check"]
    D --> C
    C -- "100% Reconciled" --> E["Local Private JSON Ledger (--data-dir or data/)"]
    E --> F["build_site.py (Strict TS Compile & Single-File HTML)"]
    F --> G["Local 3-Tab Dashboard (serve.sh 2.5s Live Reload)"]
```

## Six-month Seattle synthetic demo: from noisy totals to clear baselines

To verify the full workflow without exposing personal records, the repository ships with a deterministic synthetic data generator, [`generate_demo_data.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/generate_demo_data.py) (`Seed = 20261213`):

- **Fictional household**: Jordan & Taylor, living in Seattle / Eastside, WA, with one three-year-old toddler, one pet, and two cars.
- **Dataset scale**: Six consecutive months from `2026-07` to `2026-12`, totaling 164 receipts, 601 line items, and 22 whitelist SKUs, all passing `$0.00` reconciliation.
- **Before and after arc**: The first three months (`2026-07` to `2026-09`) model unreviewed spending; the last three months (`2026-10` to `2026-12`) model adjustments made after a late-September review of subscriptions and store routing.

### Tab 1 Overview: six months of Before and After reconciliation

![Home Ledger Harness Overview tab showing the monthly reconciliation table, HYSA reserve, and spending trends](/images/projects/home-ledger-harness/tab1-overview.webp)
*Screenshots show the repository's earlier 153-receipt synthetic demo build (`Seed = 20261213`); the table below reflects the updated 164-receipt synthetic dataset.*

In **Tab 1 (Overview / 总账与大头)**, every figure rolls up dynamically from receipt items and fixed-bill rules:

| Phase | Month | Fixed monthly outflow | Regular daily variable (grocery, household, dining) | One-off durables and travel | Full amortized monthly total (incl. \$280 prepaid amortization) |
|---|---|---:|---:|---:|---:|
| Before | `2026-07` | \$5,895.00 | \$1,788.16 | \$307.60 (REI tent incl. tax) | \$8,270.76 |
| Before | `2026-08` | \$5,900.00 | \$1,760.76 | \$208.37 (standing desk) + \$395.00 (Olympic NP) | \$8,544.13 |
| Before | `2026-09` | \$5,907.00 | \$1,842.05 | \$0.00 | \$8,029.05 |
| After | `2026-10` | \$5,830.00 | \$1,196.19 | \$625.00 (Vancouver 3-day family trip) | \$7,931.19 |
| After | `2026-11` | \$5,842.00 | \$1,379.77 | \$362.72 (ANC headphones incl. tax) | \$7,864.49 |
| After | `2026-12` | \$5,831.00 | \$1,082.82 | \$1,042.08 (Phoenix 3-night family visit + garden) | \$8,235.90 |

After the September review, the demo dataset models three targeted fixes rather than austere belt-tightening:

1. **Canceling forgotten and overlapping subscriptions (`-$85/mo`, or \$1,020 a year)**: `Forgotten Boutique Fitness App` (\$49/mo) and `Overlapping Cloud & Streaming Bundle` (\$36/mo) carry `effective_to: "2026-09"` and drop off automatically in October.
2. **Changing grocery and fuel routing**: Everyday meat and eggs move from higher-priced specialty markets (PCC and QFC) back to Costco, and two-car refueling shifts from neighborhood Shell and Chevron stations (\$4.69 to \$4.99/gal) to Costco Gas (\$3.89 to \$4.19/gal). Late-night corner-market snacks, duplicate pantry buys, and unplanned restaurant stops are trimmed, while haircuts, pet vet visits, auto maintenance, swim lessons, gifts, and `FSA/HSA` pharmacy charges are logged via receipts or `VERBAL_ENTRY` under the corresponding life-service subcategories.
3. **Isolating durables, trips, and special hygiene entries**: July's REI 2-person tent (\$307.60 including exact 10.25% Washington sales tax allocation), November's noise-canceling headphones (\$362.72), and three family trips to Olympic National Park (\$395.00 in August), Vancouver (\$625.00 in October), and Phoenix (\$1,042.08 in December) all route into separate special buckets. The December receipts also exercise all three data-hygiene statuses: `cancelled_pair` (same-day buy-and-return offset), `special_excluded` (isolated cross-month online refund), and `duplicate_merged` (credit-card slip deduplication). Meanwhile, an automatic \$800 monthly transfer to `Emergency HYSA Reserve` is marked `include_in_local_cashflow: false` so savings transfers never count as spending.

Across the six months, average regular variable spending drops from \$1,797/mo in the Before phase (\$1,788, \$1,761, and \$1,842 from July to September) to \$1,220/mo in the After phase (\$1,196, \$1,380, and \$1,083 from October to December). Regular monthly cash outflow (fixed monthly bills plus regular variable spending) falls from \$7,698/mo to \$7,054/mo, saving about \$644/mo (roughly \$7,700 a year).

### Tab 2 Daily Spending and Grocery: store profiles, `$/lb` price radar, dining, and travel

![Home Ledger Harness Daily Spending and Grocery tab showing store profiles, cross-store unit price comparisons, and the 22-SKU whitelist](/images/projects/home-ledger-harness/tab2-grocery.webp)
*The Daily Spending and Grocery tab holds five sub-views; shown here are store profiles, cross-store price comparisons, and the 22-SKU whitelist baseline.*

**Tab 2 (Daily Spending & Grocery / 日常开销与超市)** splits into five sub-views (`超市比价与攻略` store strategy, `通胀与菜价雷达` inflation and price radar, `补货·宠物·质保` restock, pet, and warranty, `饮食优化 & 会员` dining optimizer and memberships, and `全量小票与明细库` receipt explorer) to expose line-item detail that bank statements hide:

- **Store roles**: Costco handles meat, seafood, 24-count organic eggs, and toddler bulk items (averaging \$249.31 per trip, with \$112.50 saved through instant discounts over six months). Trader Joe's supplies small-pack dairy, sourdough bread, and organic carrots that hold flat at \$0.99 for all six months. Uwajimaya supplies Asian greens, fresh shiitake mushrooms, and extra-soft organic tofu.
- **Traceable seasonal `$/lb` curves**: Every chart point links back to its exact receipt ID and raw receipt line text. Wild Pacific sockeye salmon drops to roughly \$11.99/lb during the July and August Pacific Northwest season and climbs to about \$15.49/lb in winter (`+29%`). Washington Honeycrisp apples move from around \$2.89/lb in summer down to roughly \$1.49/lb during the October harvest (`-48%`). Shanghai baby bok choy rises from roughly \$1.69/lb in summer to \$2.55/lb in winter (`+51%`). Costco's 24-count organic pasture eggs stay flat at \$8.99 (`0.0%` change) across all six months as a control anchor.
- **22-SKU whitelist price library**: Maintains everyday cross-store reference prices strictly for repeat items the household actually buys and likes, setting the baseline for flyer filtering.
- **Dining monitor and travel/ticket ledger (`饮食优化` sub-tab)**: The dining view aggregates every `receipt_type === "dining"` receipt (32 outings totaling \$1,801.68 in the demo), classifies meals by spend tier, supports switching between `÷3` (three-person family) and `÷2` (two adults) per-person estimates, and tracks regular dining out falling from \$363.77/mo before to \$138.46/mo after (`-61.9%`). The travel and ticket view collects all `road_trip` and `entertainment / 玩乐票务` line items, covering Alaska Airlines round-trip SEA to PHX tickets for three (\$540), six hotel nights across three trips, road-trip gas and ferries, and admissions to Woodland Park Zoo, Museum of Flight, Olympic National Park, Vancouver Aquarium, and Phoenix Zoo, totaling \$2,186.08 in sync with the Overview and Cashflow travel bucket.

### Tab 3 Fixed Base Costs: 3-Step Cost Ladder, payer split, and What-If simulator

![Home Ledger Harness Fixed Base Costs tab showing the 3-Step Cost Ladder, Jordan vs Taylor payer split, and What-If subscription simulator](/images/projects/home-ledger-harness/tab3-cashflow.webp)
*The Fixed Base Costs tab separates monthly cash bills, amortized semi-annual/annual prepaid bills, and one-off special buckets into three steps.*

Many households struggle to pin down a monthly budget because semi-annual auto insurance, annual phone plans, vehicle registration tabs, and one-off gear purchases blur together. **Tab 3 (Fixed Base / 基础大开销)** separates them using a **3-Step Cost Ladder**:

1. **Step 1, Monthly cash outflow (about \$7,051/mo)**: Actual monthly recurring bank debits (\$5,831) plus regular daily variable spending (\$1,220), excluding semi-annual and annual lump-sum bills.
2. **Step 2, True amortized baseline (about \$7,331/mo)**: Step 1 plus monthly amortization of mid- and long-term prepaid bills (\$280/mo, combining \$1,260/6mo two-car insurance, \$420/yr Washington vehicle tabs, and \$420/yr two-line prepaid mobile), reflecting the household's real ongoing monthly run rate.
3. **Step 3, Isolated special buckets (\$2,940.77 recorded total)**: One-off durable goods (\$878.69) and three family trips (\$2,062.08) stay in their own buckets for warranty and trip records without distorting the monthly baseline in Steps 1 and 2.

The page also breaks down fixed costs by payer (Jordan at \$3,468/mo or 56.8%, Taylor at \$2,643/mo or 43.2%, separating monthly cash debits from prepaid amortization) and includes an interactive browser **What-If simulator** where toggling any subscription checkbox immediately recalculates monthly and annual savings across all three steps.

## Comparing open-source and commercial alternatives

Before writing the codebase, I compared seven mainstream open-source and commercial household finance approaches based on their public repositories and product design as of 2025 to 2026:

| Project / Product | Positioning & Traction | Data Input | Data Granularity | Deployment & Ops | Privacy Boundary | AI Integration | Main Limitation |
|---|---|---|---|---|---|---|---|
| **Firefly III** (AGPL-3.0) | Full-featured self-hosted double-entry manager (~24k+ GitHub Stars) | CSV, MT940, CAMT imports, API, manual entry | Merchant/account ledger (manual split possible, no native SKU unit prices) | Moderate to high: PHP + MySQL/MariaDB/PG, usually Docker Compose | 100% self-hosted; user manages server security and backups | No native OCR; community Docker add-ons or n8n | Heavy ops overhead; splitting long grocery receipts by hand is tedious |
| **Actual Budget** (MIT) | Local-first envelope budgeting tool (~25k to 30k+ GitHub Stars) | SimpleFIN/GoCardless bridges or CSV/QFX import | Merchant/category envelope budgets | Moderate: desktop runs SQLite locally; multi-device sync needs Node.js CRDT server | Local SQLite + CRDT with E2EE support | No native receipt OCR; community uses `actual-ai` for categorization | Tied to envelope budgeting workflow; no SKU price radar |
| **Beancount + Fava** (GPL-2.0 / MIT) | Plain-text double-entry accounting standard (~6.3k + ~2.6k Stars) | Python `beangulp` for bank CSV/OFX or hand-written `.beancount` | Accounting-ledger level (multi-currency, cost basis, tax tracking) | Low to moderate ops, steep accounting syntax curve | Plain local text + Git, durable long term | `smart_importer` or LLM OCR converting text to ledger entries | Turning a 40-line grocery receipt into balanced postings is cumbersome |
| **Maybe -> Sure** (AGPL-3.0) | Net-worth and wealth dashboard (`maybe-finance/maybe` ~54.2k Stars archived; continued by `we-promise/sure` ~16k to 19.5k+ Stars) | Bank connectors (Plaid, SimpleFIN, etc.) or CSV import | Account and net-worth level (cards, portfolios, mortgages) | High: Ruby on Rails + Hotwire + PostgreSQL full-stack containers | Self-hosted; live bank sync still relies on external aggregators | Community experiments like `sure-mcp-server` | Wealth-dashboard focus; does not track grocery unit costs or spending habits |
| **ezBookkeeping** (MIT) | Lightweight self-hosted expense tracker (~6k+ GitHub Stars) | Web/PWA manual entry, CSV/Excel/OFX/Beancount imports | Transaction/category level (income, transfers, attachments, maps) | Low (containerized): Go backend (~30MB RAM) + Vue 3 + SQLite/MySQL/PG | Self-hosted with 2FA, Passkeys, and OIDC | Official MCP Server and Agent Skills | Still a database-backed form app; lacks per-unit grocery tracking and 3-step amortization |
| **AI Receipt Trackers** (e.g., BiteSpend, GroceryTracker Pro) | Mobile AI receipt scanning and grocery price apps | Phone camera or PDF upload, cloud OCR | SKU line-item level (store price history, personal inflation) | Zero setup via App Store or Google Play | Hosted cloud accounts; receipts uploaded to vendor servers | Core product is cloud Vision OCR and SKU normalization | Closed-source subscriptions with scan caps; tracks groceries without rent, insurance, or annual bills |
| **Commercial SaaS** (Monarch / YNAB) | US personal finance leaders (Monarch ~\$99.99/yr; YNAB ~\$109/yr) | Plaid, MX, and Finicity automatic bank/investment sync | Merchant transaction and net-worth level (rarely SKU-level) | Zero setup (cloud SaaS + mobile apps) | Transaction history held by third-party bank aggregators | Subscription detection, category prediction, basic Q&A | High annual fee, frequent Plaid MFA disconnects, big-box stores stay opaque |
| **`home-ledger-harness`** (MIT) | AI-harness-native local household ledger and SKU price radar | Receipt photos and flyers in `inbox/`, or verbal chat notes parsed by AI agents | SKU line items + `$/lb` / `$/gal` + `$0.00` receipt reconciliation | No backend server: zero Docker, zero database, Python stdlib builds single HTML | 100% local-first: `data/`, `inbox/`, and `outputs/` gitignored by default | Agent as operator via `AGENTS.md`, JSON Schemas, and Python gates | Deliberately skips bank sync, stock net worth, and tax-ready double-entry reports |

That comparison also makes clear who should **not** use `home-ledger-harness`:

- If you need automatic syncing across ten or more credit cards, checking accounts, and brokerage holdings with zero photo capture, **Monarch Money**, **Actual Budget** (paired with SimpleFIN or GoCardless), or **Sure** will suit you much better.
- If you need strict double-entry debits and credits, balance sheets, multi-currency gains, and tax-grade audit trails, **Beancount + Fava** or **Firefly III** are the right tools.
- If you rarely shop at large supermarkets, mostly pay via quick single-item mobile scans, and do not use a local AI coding agent, **ezBookkeeping** or a standard mobile expense tracker will feel much lighter.

`home-ledger-harness` fits households that care about keeping receipt data local, shop regularly at supermarkets and warehouse clubs, want to track grocery price changes alongside fixed monthly bills, and already use AI coding agents for local scripts and files.

## What else grows cleanly on this JSON base

Because the underlying ledger is a small set of schema-validated JSON files, adding a new capability mostly means adding a rule in `AGENTS.md` and a view in the frontend. Three extensions fit naturally on top of the current codebase:

1. **Reverse Flyer Filtering against the whitelist**: Traditional store flyers hand you 200 discounted items and tempt you into impulse buys. With `whitelist_prices.json` populated, you can drop a weekend flyer screenshot or promo email into `inbox/`. The AI agent filters out roughly 95% of unrelated promotions against the household's 22-SKU whitelist, converts matched items to after-tax unit or `$/lb` prices, and compares them against historical normal prices to separate real deals from inflated-list fake sales.
2. **Decoupled upstream engine and external private data**: Many self-hosted projects tangle personal edits and private data inside one repository, making `git push` risky and upstream updates painful. `home-ledger-harness` keeps the engine (`core.py`, `build_site.py`, `export_csv.py`, `app/web/src/`) separate from personal records, which can live in any external folder outside the git checkout:

   ```bash
   python3 app/scripts/core.py --data-dir /path/to/private/data
   python3 app/scripts/export_csv.py --data-dir /path/to/private/data --out-dir /path/to/private/outputs
   python3 app/scripts/build_site.py --data-dir /path/to/private/data --out-html /path/to/private/outputs/index.html
   ```

3. **Two-tier privacy for optional local price sharing**: If households ever wanted to share observed supermarket unit prices to track local grocery inflation, the architecture requires a hard split between two layers. Layer 1 stays strictly local and never leaves the machine: raw receipt images, rent or mortgage bills, childcare tuition, payer splits, card last-four digits, and monthly totals remain in gitignored directories with zero uploads. Layer 2 is an optional, stripped public price signal exporting only a five-field tuple `(metro_zip3, store_brand, canonical_sku, unit_price_usd, YYYY-MM)`, such as `("981", "Costco", "Wild Pacific Sockeye Salmon", 13.49, "2026-10")`, containing no household identity.

## Engineering choices: Python standard library and framework-free TypeScript

Personal tools usually die in one of two ways: dependency rot six months later, or quiet arithmetic bugs introduced after an AI edit. The codebase keeps its stack deliberately small:

- **Pure Python 3 standard library backend**: [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py) and [`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) need zero third-party `pip` packages and run immediately on macOS and Linux. Line-item reconciliation `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)` (tolerating at most `$0.01` for rare multi-rate tax rounding), durable-good tax proration, and `effective_from / effective_to` date slicing on fixed bills all run in deterministic Python functions with assertion checks, never delegated to a probabilistic model.
- **Strict, framework-free TypeScript frontend**: [`package.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/package.json) declares `typescript` as its only `devDependency`, while [`tsconfig.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/tsconfig.json) enforces `strict: true`, `noImplicitAny: true`, and `noUnusedLocals: true`. [`types.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/types.ts) mirrors the five Draft 2020-12 JSON Schemas under [`schemas/`](https://github.com/Liyuk/home-ledger-harness/tree/main/schemas). When an AI agent adds a new UI card, any field typo or type mismatch fails `npm run typecheck` immediately before breaking the dashboard. Compiled output is inlined by `build_site.py` into a single `index.html` you can open directly from disk.
- **Automated CI checks**: [`.github/workflows/ci.yml`](https://github.com/Liyuk/home-ledger-harness/blob/main/.github/workflows/ci.yml) runs checks on every push: `npm run typecheck`, `npm run build:web`, `python3 app/scripts/core.py --demo` (`$0.00` reconciliation across all 164 synthetic receipts), and `python3 app/scripts/build_site.py --demo` followed by an inline JavaScript syntax check.

The division of labor is straightforward: let AI handle reading thermal receipts, translating shorthand, and logging verbal entries; keep reconciliation and type safety in deterministic scripts; and leave it to the household to decide which costs belong outside the monthly baseline and which staple SKUs are worth tracking. To try it locally, clone [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness) and run `--demo`, or point your AI coding agent at `AGENTS.md` with a few real receipts.

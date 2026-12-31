---
title: "home-ledger-harness: A Local-First Household Ledger and Grocery Price Radar"
seoTitle: "home-ledger-harness: Local-First Household Ledger"
description: "Local-first household ledger and grocery SKU price radar: AI agents parse receipts, Python stdlib enforces $0.00 reconciliation, building one HTML dashboard."
primaryQuery: "local-first household ledger receipt tracker"
searchIntent: project
relatedQueries: ["household budget without bank sync", "grocery receipt SKU price tracker", "AI coding agent personal finance workflow", "open-source personal finance tools comparison"]
createdAt: 2026-12-13
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/home-ledger-harness
draft: false
tags: [open-source, coding-agent, python, typescript, privacy, everyday-life]
translationKey: 2026/12/home-ledger-harness
websiteUrl: https://liyuk.github.io/home-ledger-harness/
highlight: "Open source · Live synthetic demo"
hero:
  src: /images/projects/home-ledger-harness/tab1-overview-v1.webp
  alt: "Home Ledger Harness overview dashboard showing the header controls, year and month filters, four cashflow summary cards, and monthly reconciliation table."
  caption: "Synthetic demo screenshot from v1.0.0 (2026.07–2026.12, 164 receipts and 601 line items, Seed = 20261213)."
---

[GitHub Repository](https://github.com/Liyuk/home-ledger-harness) · [Try the 6-Month Synthetic Demo](https://liyuk.github.io/home-ledger-harness/) · [v1.0.0 Release Notes](https://github.com/Liyuk/home-ledger-harness/releases/tag/v1.0.0)

A bank statement tells you how much you spent at a given store on a given day, not which groceries crept up in price, which lines were baby supplies, or which item was a one-off purchase. Tools like Maybe Finance (now maintained by the community fork Sure) for net worth, Actual Budget for local-first envelope budgeting, Firefly III for self-hosted bookkeeping, and Beancount plus Fava for plain-text double-entry accounting are mature at the account and ledger level. Yet grocery SKU price tracking and fixed household baseline accounting still sit in separate places. I built [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness) to keep both in one local workflow.

Put a few receipt photos in a folder, and the workflow builds a dashboard for your household without having to design a full product up front. Whenever you want to add a chart or change a filter later, an AI coding agent can edit the code directly. All examples and numbers below come from the repository's six-month Seattle synthetic dataset ([demo_data notes](https://github.com/Liyuk/home-ledger-harness/blob/main/demo_data/README.md), fixed seed `Seed = 20261213`, zero personal data).

## Where bank feeds and manual ledgers each fall short

Household budgeting tools usually push people into one of two compromises:

1. Commercial SaaS products with automatic bank sync (such as Monarch or YNAB) typically cost over \$100 a year, require handing banking and credit card credentials to aggregators like Plaid, and break when banks rotate MFA prompts. Even when sync works, the feed still stops at a merchant-level line like `2026-10-14 · COSTCO WHSE · -$248.63`, leaving you guessing how much went to pricier salmon, how much went to diapers, and how much was a camping tent or noise-canceling headphones.
2. Manual spreadsheets or plain-text double-entry ledgers mean typing thermal-receipt abbreviations such as `KS ORG EGGS 24CT` and `WILD SOCKEYE FILLET`, splitting sales tax and instant discounts across 40 lines by hand, and balancing every posting. Most households stop after a few weeks.

`home-ledger-harness` turns expense tracking into a local AI agent workflow. Grocery receipt photos and store flyers go into `inbox/`, while everyday spending without a paper slip can be logged conversationally (`VERBAL_ENTRY`) across 10 life-service pillars (21 subcategories), covering 8 grocery food groups, dining out, gas, auto insurance and maintenance, childcare and education, medical and pharmacy (`FSA/HSA`), flights, hotels and tickets, apparel, hair care, pet veterinary care, and gifts.

Your AI coding agent (Antigravity, Claude Code, Cursor, Codex, and similar tools) reads [AGENTS.md](https://github.com/Liyuk/home-ledger-harness/blob/main/AGENTS.md), reads the receipt image, expands cryptic abbreviations, normalizes store names, and writes structured JSON. All arithmetic and accounting rules live in the standard-library Python script [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py), which enforces `$0.00` line-item reconciliation, tax proration, isolation of durable goods, and periodic bill amortization, while `--data-dir` and `--out-html` keep personal records outside the open-source checkout. From there, [`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py) bundles the strict TypeScript frontend into one offline HTML file, and `serve.sh` automatically refreshes the browser tab within about 2.5 seconds after each rebuild.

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

## Walking through the six-month Seattle synthetic demo

To test the entire pipeline without exposing private records, the repository ships with a deterministic generator, [`generate_demo_data.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/generate_demo_data.py) (`Seed = 20261213`). The fictional household, Jordan & Taylor, lives in Seattle / Eastside, WA, with two adults, one three-year-old toddler, one pet, and two cars. The dataset spans six consecutive months (`2026-07` to `2026-12`), covering 164 receipts, 601 line items, and 22 whitelist SKUs, all passing `$0.00` reconciliation. The first three months model unreviewed spending habits, while the final three months show what changed after a late-September review of subscriptions and store routing.

### Tab 1 Overview: six months before and after optimization

![Home Ledger Harness Overview tab showing the Appearance and Share Center buttons, year and month filters, four cash-flow summary cards, and the monthly reconciliation table](/images/projects/home-ledger-harness/tab1-overview-v1.webp)
*Screenshot from the `v1.0.0` synthetic demo (`2026.07` to `2026.12`, 164 receipts, 601 reconciled line items, `Seed = 20261213`).*

In **Tab 1 (Overview, labeled `总账与大头` in the demo UI)**, every number rolls up dynamically from receipt line items and fixed-bill rules. Above the month bar, a year filter (`年份` in [`overview.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/tabs/overview.ts), switching between all years and individual years such as `2026年`) keeps the monthly reconciliation table easy to scan once records cross a full year:

| Phase | Month | Fixed monthly outflow | Regular daily variable (grocery, household, dining) | One-off durables and travel | Full amortized monthly total (incl. \$280 prepaid amortization) |
|---|---|---:|---:|---:|---:|
| Before | `2026-07` | \$5,895.00 | \$1,788.16 | \$307.60 (REI tent incl. tax) | \$8,270.76 |
| Before | `2026-08` | \$5,900.00 | \$1,760.76 | \$208.37 (standing desk) + \$395.00 (Olympic NP) | \$8,544.13 |
| Before | `2026-09` | \$5,907.00 | \$1,842.05 | \$0.00 | \$8,029.05 |
| After | `2026-10` | \$5,830.00 | \$1,196.19 | \$625.00 (Vancouver 3-day family trip) | \$7,931.19 |
| After | `2026-11` | \$5,842.00 | \$1,379.77 | \$362.72 (ANC headphones incl. tax) | \$7,864.49 |
| After | `2026-12` | \$5,831.00 | \$1,082.82 | \$1,042.08 (Phoenix 3-night family visit + garden) | \$8,235.90 |

After the September review, the dataset does not assume drastic cutbacks; it fixes three specific leaks.

First, two forgotten or overlapping subscriptions drop off, saving \$85 a month (\$1,020 a year): `Forgotten Boutique Fitness App` (\$49/mo) and `Overlapping Cloud & Streaming Bundle` (\$36/mo) set `effective_to` to `2026-09`. Next, grocery and fuel routing changes: everyday meat and eggs move from higher-priced specialty markets (PCC and QFC) back to Costco, and two-car refueling shifts from neighborhood Shell and Chevron stations (\$4.69 to \$4.99/gal) to Costco Gas (\$3.89 to \$4.19/gal). Late-night corner-market snacks, duplicate pantry buys, and unplanned dining drop off, while haircuts, pet vet visits, auto maintenance, swim lessons, gifts, and `FSA/HSA` pharmacy expenses enter the matching subcategories via receipts or `VERBAL_ENTRY`.

Large durables, travel, and special offsetting entries stay separate so they do not skew the monthly run rate. July's REI 2-person tent (\$307.60 including proportional 10.25% Washington sales tax), November's noise-canceling headphones (\$362.72), and three family trips to Olympic National Park (\$395.00 in August), Vancouver (\$625.00 in October), and Phoenix (\$1,042.08 in December) all go into isolated special buckets. The December receipts also exercise three data-hygiene markers: `cancelled_pair` for same-day purchase and return offsets, `special_excluded` for an isolated cross-month online refund, and `duplicate_merged` for credit-card slip deduplication. An automatic \$800 monthly transfer to `Emergency HYSA Reserve` carries `include_in_local_cashflow: false` so internal savings transfers stay out of spending totals.

Under those numbers, regular daily variable spending falls from an average of \$1,797/mo in the first three months (\$1,788, \$1,761, and \$1,842 from July to September) to \$1,220/mo in the final three months (\$1,196, \$1,380, and \$1,083 from October to December). Regular monthly cash outflow (fixed monthly bills plus regular variable spending) drops from \$7,698/mo to \$7,054/mo, a reduction of roughly \$644/mo, or about \$7,700 a year.

### Tab 2 Daily Spending and Grocery: store roles, `$/lb` curves, dining, and travel

![Home Ledger Harness Daily Spending and Grocery tab showing five sub-view buttons, a 72-trip summary banner, and five store profile cards](/images/projects/home-ledger-harness/tab2-grocery-v1.webp)
*The Daily Spending and Grocery tab holds five sub-views (labeled in Chinese in the demo UI); the opening screen summarizes 72 grocery trips alongside visit counts, average baskets, and top categories across five core stores.*

**Tab 2 (Daily Spending & Grocery, `日常开销与超市`)** splits into five sub-views: store strategy, inflation and price radar, restock, pet, and warranty tracking, dining optimizer and memberships, and the full receipt explorer, exposing line-item unit prices that bank statements hide. At the top of the restock view ([`restock.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/tabs/restock.ts)), a quick shopping checklist pulls together restock reminders, whitelist everyday prices, and preferred store labels, letting you filter by store, keep checkmarks in browser `localStorage`, and copy pending items grouped by store in one click.

Each store fills a clear role. Costco covers meat, seafood, 24-count organic eggs, and bulk toddler supplies (averaging \$249.31 per trip, with \$112.50 saved from instant discounts over six months). Trader Joe's supplies small-pack dairy, sourdough bread, and organic carrots held steady at \$0.99 across all six months. Uwajimaya supplies Asian greens, fresh shiitake mushrooms, and extra-soft organic tofu. Every point on the seasonal `$/lb` price radar links back to its receipt ID and raw line text: wild Pacific sockeye salmon dips to roughly \$11.99/lb during the July and August season and climbs to about \$15.49/lb in winter (`+29%`); Washington Honeycrisp apples move from around \$2.89/lb in summer down to \$1.49/lb in the October harvest (`-48%`); Shanghai baby bok choy rises from roughly \$1.69/lb in summer to \$2.55/lb in winter (`+51%`); and Costco's 24-count organic pasture eggs stay flat at \$8.99 (`0.0%` change) as a baseline anchor. The whitelist library maintains everyday cross-store prices strictly for 22 repeat SKUs the household actually buys, forming the filter for weekly store flyers.

The dining optimizer sub-tab also tracks restaurant meals and travel bookings. It aggregates all `receipt_type === "dining"` receipts (32 outings totaling \$1,801.68 in the demo), groups them by spend tier, and toggles between `÷3` (family of three) and `÷2` (two adults) per-person estimates, showing regular dining out drop from \$363.77/mo before optimization to \$138.46/mo after (`-61.9%`). The travel and tickets section gathers all `road_trip` and `entertainment` line items, covering three Alaska Airlines SEA to PHX round-trip tickets (\$540), six hotel nights across three trips, road-trip gas and ferries, plus admissions to Woodland Park Zoo, Museum of Flight, Olympic National Park, Vancouver Aquarium, and Phoenix Zoo, totaling \$2,186.08 and matching the Overview travel bucket.

### Tab 3 Fixed Base Costs: 3-Step Cost Ladder and What-If simulator

![Home Ledger Harness Fixed Base Costs tab showing the 3-Step Cost Ladder cards and the monthly fixed cost summary](/images/projects/home-ledger-harness/tab3-cashflow-v1.webp)
*The Fixed Base Costs tab separates monthly cash bills, amortized semi-annual/annual prepaid bills, and one-off special buckets into three steps.*

When semi-annual auto insurance, annual phone plans, vehicle registration tabs, and one-off gear sit in the same pool, it is hard to see what a household actually spends each month. **Tab 3 (Fixed Base, `基础大开销`)** separates those layers with a **3-Step Cost Ladder**:

1. **Step 1, Monthly cash outflow (about \$7,051/mo)**: Actual monthly recurring bank debits (\$5,831) plus regular daily variable spending (\$1,220), excluding semi-annual and annual lump-sum bills.
2. **Step 2, True amortized baseline (about \$7,331/mo)**: Step 1 plus monthly amortization of mid- and long-term prepaid bills (\$280/mo, combining \$1,260/6mo two-car insurance, \$420/yr Washington vehicle tabs, and \$420/yr two-line prepaid mobile), reflecting the household's real monthly run rate.
3. **Step 3, Isolated special buckets (\$2,940.77 recorded total)**: One-off durable goods (\$878.69) and three family trips (\$2,062.08) stay in separate buckets with warranty and trip notes so they do not pollute Steps 1 and 2.

Fixed bills are also split by payer (Jordan at \$3,468/mo or 56.8%, Taylor at \$2,643/mo or 43.2%, each separating monthly cash debits from prepaid amortization). An interactive **What-If simulator** lets you toggle any subscription checkbox in the browser and immediately watch monthly and annual savings update across all three steps.

## Comparing open-source and commercial options

Before writing code, I compared seven mainstream open-source and commercial personal finance tools against the same criteria using their public repositories and product designs from 2025 to 2026:

| Project / Product | Positioning & Traction | Data Input | Data Granularity | Deployment & Ops | Privacy Boundary | AI Integration | Main Limitation |
|---|---|---|---|---|---|---|---|
| **Firefly III** (AGPL-3.0) | Full-featured self-hosted double-entry manager (~24k+ GitHub Stars) | CSV, MT940, CAMT imports, API, manual entry | Merchant/account ledger (manual split possible, no native SKU unit prices) | Moderate to high: PHP + MySQL/MariaDB/PG, usually Docker Compose | 100% self-hosted; user manages server security and backups | No native OCR; community Docker add-ons or n8n | Heavy ops overhead; splitting long grocery receipts by hand is tedious |
| **Actual Budget** (MIT) | Local-first envelope budgeting tool (~25k to 30k+ GitHub Stars) | SimpleFIN/GoCardless bridges or CSV/QFX import | Merchant/category envelope budgets | Moderate: desktop runs SQLite locally; multi-device sync needs Node.js CRDT server | Local SQLite + CRDT with E2EE support | No native receipt OCR; community uses `actual-ai` for categorization | Tied to envelope budgeting workflow; no SKU price radar |
| **Beancount + Fava** (GPL-2.0 / MIT) | Plain-text double-entry accounting standard (~6.3k + ~2.6k Stars) | Python `beangulp` for bank CSV/OFX or hand-written `.beancount` | Accounting-ledger level (multi-currency, cost basis, tax tracking) | Low to moderate ops, steep accounting syntax curve | Plain local text + Git, easy to archive long term | `smart_importer` or LLM OCR converting text to ledger entries | Turning a 40-line grocery receipt into balanced postings is cumbersome |
| **Maybe -> Sure** (AGPL-3.0) | Net-worth and wealth dashboard (`maybe-finance/maybe` ~54.2k Stars archived; continued by `we-promise/sure` ~16k to 19.5k+ Stars) | Bank connectors (Plaid, SimpleFIN, etc.) or CSV import | Account and net-worth level (cards, portfolios, mortgages) | High: Ruby on Rails + Hotwire + PostgreSQL full-stack containers | Self-hosted; live bank sync still relies on external aggregators | Community experiments like `sure-mcp-server` | Wealth-dashboard focus; does not track grocery unit costs or spending habits |
| **ezBookkeeping** (MIT) | Lightweight self-hosted expense tracker (~6k+ GitHub Stars) | Web/PWA manual entry, CSV/Excel/OFX/Beancount imports | Transaction/category level (income, transfers, attachments, maps) | Low (containerized): Go backend (~30MB RAM) + Vue 3 + SQLite/MySQL/PG | Self-hosted with 2FA, Passkeys, and OIDC | Official MCP Server and Agent Skills | Still a database-backed form app; lacks per-unit grocery tracking and 3-step amortization |
| **AI Receipt Trackers** (e.g., BiteSpend, GroceryTracker Pro) | Mobile AI receipt scanning and grocery price apps | Phone camera or PDF upload, cloud OCR | SKU line-item level (store price history, personal inflation) | Zero setup via App Store or Google Play | Hosted cloud accounts; receipts uploaded to vendor servers | Core product is cloud Vision OCR and SKU normalization | Closed-source subscriptions with scan caps; tracks groceries without rent, insurance, or annual bills |
| **Commercial SaaS** (Monarch / YNAB) | US personal finance leaders (Monarch ~\$99.99/yr; YNAB ~\$109/yr) | Plaid, MX, and Finicity automatic bank/investment sync | Merchant transaction and net-worth level (rarely SKU-level) | Zero setup (cloud SaaS + mobile apps) | Transaction history held by third-party bank aggregators | Subscription detection, category prediction, basic Q&A | High annual fee, frequent Plaid MFA disconnects, big-box stores stay opaque |
| **`home-ledger-harness`** (MIT) | AI-harness-native local household ledger and SKU price radar | Receipt photos and flyers in `inbox/`, or verbal chat notes parsed by AI agents | SKU line items + `$/lb` / `$/gal` + `$0.00` receipt reconciliation | No backend server: zero Docker, zero database, Python stdlib builds single HTML | 100% local-first: `data/`, `inbox/`, and `outputs/` gitignored by default | Agent as operator via `AGENTS.md`, JSON Schemas, and Python gates | Deliberately skips bank sync, stock net worth, and tax-ready double-entry reports |

Who should not use `home-ledger-harness` is equally clear:

- If you want automatic syncing across ten or more credit cards, checking accounts, and brokerage holdings with zero photo capture, **Monarch Money**, **Actual Budget** (with SimpleFIN or GoCardless), or **Sure** fits better.
- If you need strict double-entry debits and credits, balance sheets, multi-currency gains, and tax-grade audit trails, **Beancount + Fava** or **Firefly III** are the right tools.
- If you rarely shop at large supermarkets, mostly pay via quick single-item mobile scans, and do not use a local AI coding agent, **ezBookkeeping** or a standard mobile expense tracker will feel lighter.

`home-ledger-harness` is built for households that keep receipt records local, shop regularly at supermarkets and warehouse clubs, want grocery unit prices tracked alongside fixed monthly bills, and already use AI coding agents on local files and scripts.

## What else plugs into this JSON base

Because the ledger sits in schema-validated local JSON files, new features usually only take a rule update in `AGENTS.md` and a small frontend view.

**Reverse Flyer Filtering against the whitelist.** Store flyers normally throw hundreds of discounted items at you and invite impulse buys. The repository now ships with a standard-library Python 3 CLI, [`filter_flyer.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/filter_flyer.py), and a 25-line synthetic circular, [`sample_weekly_flyer.txt`](https://github.com/Liyuk/home-ledger-harness/blob/main/demo_data/sample_weekly_flyer.txt). Your AI agent can fetch weekly online ads from stores you visit (Flipp, Costco coupon books, local store weekly ads) or read flyers and promo emails dropped into `inbox/`, format each line as `Store | Item Name | Price | Unit | Promo Note`, and pipe it to `--stdin`, or run against a local file or `--demo`. Matching against `whitelist_prices.json` filters out roughly 70% to 95% of unrelated promo clutter (dropping 18 of 25 lines, or 72.0%, on the built-in sample) and scores each hit against your `household_actual` baseline: prices under 97% of baseline print as `REAL DEAL`, prices above 105% print as `FAKE SALE`, and anything between prints as `NORMAL`.

```bash
python3 app/scripts/filter_flyer.py --demo
```

**Decoupled upstream engine and external private data.** Self-hosted tools often tangle personal tweaks and private ledgers in the same git repository, making `git push` risky and upstream updates painful. `home-ledger-harness` separates the open-source engine (`core.py`, `build_site.py`, `export_csv.py`, `filter_flyer.py`, `app/web/src/`) from private data, which can live in any folder outside the checkout:

```bash
python3 app/scripts/core.py --data-dir /path/to/private/data
python3 app/scripts/export_csv.py --data-dir /path/to/private/data --out-dir /path/to/private/outputs
python3 app/scripts/build_site.py --data-dir /path/to/private/data --out-html /path/to/private/outputs/index.html
```

**Two-tier privacy for local price sharing.** If multiple households ever wanted to compare observed supermarket unit prices locally, the architecture needs two hard boundaries. Layer 1 stays strictly on your machine: raw receipt photos, rent or mortgage bills, childcare tuition, payer splits, card last-four digits, and monthly spending totals stay in gitignored folders and are never uploaded. Layer 2 would be an optional stripped price signal exporting only a five-field tuple `(metro_zip3, store_brand, canonical_sku, unit_price_usd, YYYY-MM)`, such as `("981", "Costco", "Wild Pacific Sockeye Salmon", 13.49, "2026-10")`, with zero household identity attached.

## Why Python stdlib and framework-free TypeScript

Personal tools tend to fail in two ways: dependency rot six months later, or silent arithmetic errors after an AI edit. The codebase keeps its stack thin on purpose.

**Pure Python 3 standard library backend.** [`core.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/core.py), [`build_site.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/build_site.py), and [`filter_flyer.py`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/scripts/filter_flyer.py) have zero third-party `pip` dependencies and run directly on macOS and Linux. Line-item reconciliation `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)` (allowing `$0.01` tolerance only for rare multi-rate tax rounding), durable-good tax proration, and `effective_from / effective_to` date slicing on fixed bills run in deterministic Python functions with invariant assertions rather than letting a language model do the arithmetic.

**Strict, framework-free TypeScript frontend.** [`package.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/package.json) lists `typescript` as its sole `devDependency`, and [`tsconfig.json`](https://github.com/Liyuk/home-ledger-harness/blob/main/tsconfig.json) enables `strict: true`, `noImplicitAny: true`, and `noUnusedLocals: true`. [`types.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/types.ts) matches the five Draft 2020-12 JSON Schemas in [`schemas/`](https://github.com/Liyuk/home-ledger-harness/tree/main/schemas). Whenever an AI agent adds a new card, any typo in a field name or type mismatch fails `npm run typecheck` on the spot instead of breaking the dashboard. `build_site.py` inlines the compiled script into one `index.html` you can open straight from disk.

**Twelve independent skins and three layouts.** Everyday checking opens with a plain Swiss Fintech Light theme (`classic` layout), while theme and layout pickers sit inside one top-bar `外观` (Appearance) popover with a one-click reset button and `?theme=<id>` URL deep links. [`themes.css`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/themes.css) and [`themes.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/themes.ts) decouple CSS `data-theme` variables from `data-layout` structural modes (`classic`, `bento`, and `editorial`), offering 12 skins across five usage scenarios, including Notion minimal document, Morandi clay, Hobonichi dot-grid paper, grayscale E-Ink, Classic Mac OS System 7 pinstripes, light and dark frosted glass, and Neo-Brutalism pop, redrawing Chart.js colors whenever you switch.

**Browser-local Share Center.** Clicking `分享中心` (Share Center, `?share=1`) renders locally on native HTML5 Canvas with no external libraries and no server uploads. [`share.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/share.ts) produces five 2x Retina PNG cards (monthly overview, grocery summary, trip ledger, fixed cost breakdown, and dining tiers) in `3:4` or `16:9` aspect ratios with one-click download or clipboard copy. Privacy masking starts on by default to hide city, store, and payer names, and a percent-only toggle hides dollar figures completely.

![Home Ledger Harness local Share Center modal showing five 2x Retina card templates, privacy toggles, and a monthly overview preview](/images/projects/home-ledger-harness/share-center.webp)
*The Share Center renders five 2x Retina PNG cards directly on HTML5 Canvas, hiding city, store, and payer names by default with an option to show percentages only.*

**Responsive mobile card tables and sticky first columns.** At screen widths of 720px or under, [`components.ts`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/src/components.ts) and [`styles.css`](https://github.com/Liyuk/home-ledger-harness/blob/main/app/web/styles.css) adapt wide ledger tables for phone reading. A `MutationObserver` turns detail and catalog tables with four or more columns into vertical key-value cards while dropping `#` and raw-receipt columns, keeps reconciliation and store-category matrices horizontally scrollable with a sticky first column, and compresses top KPI blocks into a 2x2 grid.

![Home Ledger Harness mobile responsive layout showing stacked toolbar controls, wrapped year and month filters, and a 2x2 KPI grid](/images/projects/home-ledger-harness/mobile-view.webp)
*At 720px or below, top toolbar controls stack cleanly, year and month filters wrap across rows, and summary KPIs tighten into a 2x2 grid.*

**Automated CI gates.** [`.github/workflows/ci.yml`](https://github.com/Liyuk/home-ledger-harness/blob/main/.github/workflows/ci.yml) runs `npm run typecheck`, `npm run build:web`, `python3 app/scripts/core.py --demo` (`$0.00` reconciliation across all 164 synthetic receipts), and `python3 app/scripts/build_site.py --demo` followed by an inline JavaScript syntax check on every push.

The repository is MIT-licensed and now tagged at `v1.0.0`. Clone [home-ledger-harness](https://github.com/Liyuk/home-ledger-harness) to run `--demo` and `filter_flyer.py --demo`, or ask your AI coding agent to read `AGENTS.md` and start with a few real receipts. If you hit a bug or want another category supported, open an issue or PR in the repository.

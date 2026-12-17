---
title: "low-friction-meals: Connecting Saved Cooking Videos to What Is Actually in Your Fridge"
seoTitle: "low-friction-meals: Video Recipe Shelf & Fridge Matcher"
description: "A local-first home kitchen planner: a 207-dish 10x5 MECE Starter Pack, batch Bilibili/YouTube importer, fridge expiration matching, mobile Stove Mode, and home-ledger-harness receipt sync."
primaryQuery: "match saved cooking videos to fridge ingredients"
searchIntent: project
relatedQueries: ["low friction meal planning for busy nights", "organize youtube bilibili cooking videos", "mobile cooking mode screen wake lock", "local first kitchen inventory receipt sync"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/low-friction-meals
hero:
  src: /images/projects/low-friction-meals/hero.webp
  alt: "The Tonight's Pick view in Low-Friction Home Kitchen, showing freezer backup count, spoiling-soon alerts, energy and pan-limit selectors, and the top three fridge-ready video picks"
  caption: "The Tonight's Pick view loaded with the four-week Seattle synthetic kitchen, switchable to Blank Mode in one click. Picks are capped at three dishes based on energy and pan tolerance."
draft: true
tags: [open-source, coding-agent, python, typescript, cooking, everyday-life, systems, privacy]
translationKey: 2026/12/low-friction-meals
---

[GitHub Repository](https://github.com/Liyuk/low-friction-meals) · [Try the Bilingual Kitchen Dashboard](https://liyuk.github.io/low-friction-meals/?lang=en) · [v2.3.0 Release Notes](https://github.com/Liyuk/low-friction-meals/releases/tag/v2.3.0)

Deciding what to cook after getting home from work rarely fails on cooking skill. It stalls on the string of small decisions before the burner even turns on: you open the fridge and cannot remember how many days that soft tofu has left or whether there are enough greens for a meal; you open a folder of saved Bilibili or YouTube videos with enticing thumbnails and still cannot tell whether a dish needs a spoonful of Pixian bean paste you do not own; once you tie on an apron, your phone locks every thirty seconds while your hands are wet, forcing you to wipe a finger, unlock the screen, and scrub back through an eight-minute video to check how much soy sauce went in; and two weeks later, you forget whether you liked it better with half a spoon less salt or an extra minute in the pan. Past a ten-minute window, takeout wins by default.

A few years ago I wrote [A Low-Friction System for Cooking for One](/en/writing/2022/01/low-friction-solo-meals/) around one simple rule: stop treating weeknight dinner as a test of willpower by keeping a few zero-thought freezer backups on hand, restocking only real gaps, and shrinking meals into reusable blocks. Later, once [home-ledger-harness](/en/projects/2026/12/home-ledger-harness/) turned supermarket receipts into `$0.00`-reconciled JSON line items, the grocery data was already sitting on disk. I built [low-friction-meals](https://github.com/Liyuk/low-friction-meals) to connect saved cooking videos, fridge stock, and grocery receipts inside one local-first kitchen workflow.

## Orthogonal 10x5 taxonomy and batch importer: putting saved videos to work

Flat recipe bookmark lists break down once they grow, usually because raw ingredients like "pork" or "eggs" get mixed into the same tag level as dish styles like "noodle soup", "claypot rice", or "quick stir-fry". You end up guessing whether braised beef noodle soup belongs under beef or noodles, and whether corn pork-rib soup goes under pork or soup.

`low-friction-meals` splits the shelf along two orthogonal axes. **Axis 1 consists of 10 strict raw-ingredient groups** (Pork `20`, Beef & Lamb `16`, Chicken & Duck `21`, Fish, Shrimp & Shellfish `25`, Eggs & Dairy `19`, Tofu & Soy Products `21`, Greens, Melons & Roots `24`, Mushrooms `16`, Cured, Frozen & Pantry `22`, and Plain Grains & Noodles `23`), classified strictly by primary ingredient with zero dish-style mixing. **Axis 2 consists of 5 orthogonal dish formats** (Stir-Fry & Skillet `67`, Braise, Stew & Steam `64`, Soups & Hotpots `30`, One-Pot Rice & Noodles `30`, and Cold & No-Cook `16`). Every dish lands in exactly one cell.

![The Video Recipe Shelf in Low-Friction Home Kitchen, showing personal bookmark folders, the 10 raw-ingredient group grid with live ready counts, the 5 dish-format filter pills, and recipe cards with 3-step instructions](/images/projects/low-friction-meals/video-shelf.webp)
*The Video Recipe Shelf organizes the 207-dish Starter Pack across 10 raw-ingredient groups and 5 dish formats, showing live fridge-ready counts in every cell.*

Out of the box, the repository includes a **207-dish verified Starter Pack** drawn from 11 trusted creators and channels, including Chef Wang, Magic Ingredients (Xiao Gao Jie), Laofangu, Cunlv, J. Kenji López-Alt, Amanda Tastes, Chef Sui Po, Foodvideo, Shangshi Kitchen, and Garden Time Kitchen, with every built-in URL verified against a test allowlist so no fabricated video IDs exist. Most dishes keep cleanup light: **196 of the 207 dishes use zero or one pan**. Each card condenses the video into three short steps, one key pitfall tip (`pitfall`), and canonical ingredient tags (`ings_norm`) matched against your fridge. With "Assume basic pantry seasonings on hand" enabled by default (oil, salt, sugar, soy sauce, vinegar, starch, scallions, ginger, and garlic), every card is labeled `All Ready`, `Missing 1` (with an inline substitute), or `Missing 2+`.

The Starter Pack is only a starting point; the workhorse on tab two is the **Batch Bilibili/YouTube URL Importer**:

- **Multi-line paste**: Accepts Bilibili mobile share snippets (`【Title】 https://www.bilibili.com/video/BV...`), YouTube watch/short/Shorts URLs, or `URL | Title` lines, dozens at a time.
- **Automatic normalization and inference**: Extracts canonical video IDs, detects the platform, infers the raw-ingredient group, dish format, and core ingredients from the title, and deduplicates against already saved custom recipes.
- **Editable preview and personal folders**: Lets you adjust titles or categories in an editable preview table before saving to browser `localStorage`, then organize dishes into personal bookmark folders (`All Recipes`, `Favorites`, `Go-To Hits`, `Weekend Try`, `10m Rescue`, and `My Custom`), attach a one-line `My Tweak Note` (for example, "half a spoon less salt works best"), and export or import everything as JSON.

## From fridge matching and Stove Mode to receipt sync

Once your saved videos connect to what is actually sitting in the fridge, a normal dinner runs through one local loop:

```mermaid
flowchart LR
    A["home-ledger-harness Receipts & Whitelist JSON"] --> B["ledger_bridge.py / engine.ts ($0.00 Check & Line Dedup)"]
    B --> C["Local Kitchen State (Sample Demo or Blank Mode)"]
    D["207-Dish Starter Pack (10x5 MECE)"] --> E["ings_norm Fridge Matcher (assumeStaples + Swaps)"]
    F["Batch Bilibili / YouTube Importer & Folders"] --> E
    C --> E
    E --> G["Tonight Picker (Energy x Pans <= 3 Picks)"]
    E --> H["Video Recipe Shelf (10x5 Filters & Tweak Notes)"]
    C --> I["Store-Grouped Grocery Checklist"]
    G --> J["Mobile Stove Mode (Wake Lock, Step Timer & Checkboxes)"]
    H --> J
    J --> K["Cooked It & Cooking Log (Stock Update + Notes)"]
    K --> C
```

### Three-tier fridge stock and the three-dish cap

Meal planners often lose users in week two because they lock Monday-to-Friday dishes onto a calendar or ask you to weigh every bottle of soy sauce like warehouse ERP software. [`inventory.py`](https://github.com/Liyuk/low-friction-meals/blob/main/src/low_friction_meals/inventory.py) tracks only three coarse tiers:

1. **Tier 1, Freezer emergency backups**: Frozen dumplings, fresh ramen packs, and heat-and-eat rice bowls tracked against a household waterline (`zero_thought_waterline = 4` meals by default). Dropping below four pushes restock items to the top of the grocery list.
2. **Tier 2, Modular everyday blocks**: Meat, eggs, tofu, and produce tracked coarsely as `plenty`, `low`, or `out` plus remaining freshness days. Anything within a three-day window (such as baby bok choy with one day left or silken tofu with two days left) triggers a spoiling-soon alert and floats matching recipes to the top.
3. **Tier 3, Weekend impulse treats**: Steak cuts or dessert boxes are hard-capped at `3` active items by `Tier3CapError` so impulse buys get eaten before new ones pile on top.

Each evening in `1. Tonight's Pick`, you tap only two controls: how tired you are (`Exhausted 10m`, `Normal 20m`, or `Weekend 40m`) and how many pans you are willing to wash (`0 pans`, `1 pan`, or `2+ pans`), optionally tapping fridge ingredients you want to use up. Results are hard-capped at **3 choices** (`MAX_PICK_CHOICES = 3`) to stop decision paralysis before it starts.

At the top of the dashboard, **Start My Own Kitchen (Blank Mode)** clears the four-week Seattle synthetic pantry (`Seed = 20261214`, which models 26 home-cooked meals averaging \$3.47 each against a \$22.50 takeout baseline) while keeping all 207 Starter Pack videos and any custom imports or tweak notes intact, letting you tap common staples right into your own fridge.

### Mobile Stove Mode: readable at arm's length, tappable with wet hands

Clicking the Stove Mode button on any recipe card opens **Mobile Stove Mode** ([`web/src/stove.ts`](https://github.com/Liyuk/low-friction-meals/blob/main/web/src/stove.ts)), laid out for a `390px` phone screen standing next to the burner:

![Mobile Stove Mode on a 390x844 screen, showing the Screen Wake Lock status bar at the top, a 3-minute stove timer, large one-hand ingredient checkboxes, and the highlighted active cooking step](/images/projects/low-friction-meals/mobile-stove.webp)
*Mobile Stove Mode turns prep items and steps into large one-hand checkboxes paired with a built-in `1m / 3m / 5m / 10m` timer and Screen Wake Lock toggle.*

- **High-contrast type and tall tap targets**: A 24px serif title sits above 50 to 60px ingredient and step rows you can tap with one wet hand. Missing items show inline swaps right in the row, and checking off step one highlights step two automatically.
- **Built-in timer and Screen Wake Lock**: A dark timer bar offers `1m`, `3m`, `5m`, and `10m` presets with a soft three-tone Web Audio chime. Opening Stove Mode requests `navigator.wakeLock?.request('screen')` (and reacquires it when returning to the tab), falling back cleanly to a calm "Wake Lock Unsupported" notice on older browsers or non-HTTPS local file opens without throwing errors.

### Syncing `home-ledger-harness` receipts and store-grouped grocery lists

After parsing supermarket receipts in [home-ledger-harness](/en/projects/2026/12/home-ledger-harness/), [`ledger_bridge.py`](https://github.com/Liyuk/low-friction-meals/blob/main/src/low_friction_meals/ledger_bridge.py) and [`engine.ts`](https://github.com/Liyuk/low-friction-meals/blob/main/web/src/engine.ts) read the receipt JSON and `whitelist_prices.json` directly:

- Every import checks `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)` and automatically ignores `cancelled_pair` returns, `special_excluded` refunds, and `daily_dining` restaurant slips.
- Each ingested line is keyed idempotently by `(receipt_id, line_idx)` so re-importing the same receipt never doubles your freezer meal count.
- Low-stock and below-waterline items look up baseline prices and preferred stores (`Trader Joe's`, `Uwajimaya`, `Costco`, `QFC`) to build a store-grouped shopping checklist you can check off locally or copy out.

## Comparing recipe managers and grocery apps

Before building this, I compared the major self-hosted recipe tools and commercial meal planners (especially as late-2026 saw VC-backed and grocer-owned planners like Mealime, Ollie, and PlateJoy shut down or fold, reinforcing why plain local JSON and zero-CDN HTML age better):

| Tool | License & Model | Core Focus | Deployment & Ops | Privacy & Data Ownership | Real Strength | Where Weeknight Cooking Stalls |
| --- | --- | --- | --- | --- | --- | --- |
| **Mealie** | AGPL-3.0 OSS (14k+ stars) | Household recipe box, meal calendar, and shopping list | Docker Compose + SQLite or Postgres | 100% self-hosted database | Best-in-class web recipe clipping, multi-language UI, and REST API | No three-tier fridge stock and no energy or pan-limit routing |
| **Tandoor Recipes** | AGPL-3.0 + Commons Clause (8.7k+ stars) | Power-user recipe database, scaling, and meal planning | Django + Postgres + Vue containers | Self-hosted Postgres or paid cloud | Dynamic ingredient scaling, grocery merging, and LiteLLM helpers | Heavier ops plus Commons Clause commercial restriction; built for full recipes rather than 10-minute rescue |
| **KitchenOwl** | AGPL-3.0 OSS (3.9k+ stars) | Shared household grocery list, recipes, and basic expenses | Flask + Flutter web/mobile + Docker | 100% self-hosted + offline mobile cache | Strongest OSS mobile UX for live shared supermarket lists | No three-tier inventory or SKU receipt bridge; expense totals lack unit prices |
| **Paprika 4** | Closed SaaS (Free <=50 recipes / \$14.99/yr) | Cross-platform native recipe manager and cook mode | Zero-server native apps | Closed cloud sync | Polished native UI and aisle-sorted grocery lists | Manual pantry upkeep with no receipt import or pan/energy filters |
| **Grocy** | MIT OSS (9.7k+ stars) | Household ERP for barcodes, stock, and expiration | PHP + SQLite or Docker | 100% self-hosted SQLite | Deepest minimum-stock, expiry, and "due score" mechanics | Assumes barcode scanning and gram-exact bookkeeping; high week-2 drop-off |
| **Xiachufang** (a major Chinese recipe platform) | Closed free social app (ads + community posts) | Chinese step-by-step recipe search and community photos | No setup, mobile app / web | Account and bookmarks live in vendor cloud | Great for searching an unfamiliar dish and checking real user attempts | Saved folders do not match your fridge, cannot batch-import external Bilibili/YouTube links, and lack offline use |
| **`low-friction-meals`** | MIT OSS (Python 3.12 stdlib + strict single-file TS) | 207-dish 10x5 Starter Pack + batch importer + fridge matcher + Stove Mode + receipt sync | Zero server, zero-CDN single HTML file | 100% local `localStorage` and gitignored JSON | Zero-double-entry receipt sync, <=3 anti-paralysis picks, batch video import, and Wake Lock Stove Mode | Deliberately skips 500-recipe web clipping, calorie math, and live multi-phone cloud push |

The boundary lines are clear:

- **Collecting 500+ long-form web recipes or maintaining a family cookbook**: Use **Mealie**, **Tandoor Recipes**, or **Paprika 4**.
- **Syncing one live supermarket list across multiple family phones**: Use **AnyList** or **KitchenOwl**.
- **Tracking exact calorie deficits and macronutrients**: Use **Eat This Much** or **Grocy**.
- **Browsing weekend inspiration for an unfamiliar dish with user photos**: **Xiachufang** remains the faster place to look.

## How to use it, and why the stack stays thin

To see if it fits your weeknight routine in 30 seconds, use the browser version directly:

1. Open the [live bilingual kitchen dashboard](https://liyuk.github.io/low-friction-meals/?lang=en) (with one-click Chinese/English switching) and tap **Start My Own Kitchen (Blank Mode)** in the top bar.
2. In **Fridge & Grocery**, tap the staples you usually keep on hand (eggs, tomatoes, tofu, greens, frozen dumplings), then switch to **Video Recipe Shelf** and paste your saved Bilibili or YouTube links into **Batch Import Bilibili/YouTube**.
3. Before dinner, open **Tonight's Pick**, pick your energy and pan limit, choose from one to three matching dishes, and launch **Stove Mode** on your phone stand.

Everything stays in your browser's `localStorage` inside a zero-CDN HTML bundle, with full JSON backup and restore. If you want to run the CLI locally, sync `home-ledger-harness` receipts, or let a coding agent maintain your private kitchen directory, clone the repository. The Python backend uses only the Python 3.12 standard library (zero `pip` dependencies), and the frontend uses `typescript` as its only devDependency:

```bash
git clone https://github.com/Liyuk/low-friction-meals.git
cd low-friction-meals

# Typecheck strict TypeScript, build the standalone HTML bundle, and run all tests
npm ci && npm run typecheck
python3 scripts/build_demo.py
PYTHONPATH=src python3 -m unittest discover -s tests -v

# Query tonight's picks or browse the 10x5 Starter Pack by group and format
PYTHONPATH=src python3 -m low_friction_meals videos --pick --mood exhausted_10m --max-pans 1
PYTHONPATH=src python3 -m low_friction_meals videos --group eggs_dairy --format stir_fry

# Idempotently import home-ledger-harness receipts into an isolated local folder and verify invariants
PYTHONPATH=src python3 -m low_friction_meals import-ledger --data-dir local_data --receipt-file path/to/receipts.json
PYTHONPATH=src python3 -m low_friction_meals verify
```

Private kitchen directories (`local_data/`, `data/`, and `inbox/`) are gitignored by default, separate from the open-source codebase. Keeping dependencies minimal and leaving out web recipe scrapers, calorie spreadsheets, and multi-phone cloud sync is intentional: for a one- or two-person kitchen, one fewer system to maintain matters more than another feature, as long as you can get a hot meal on the table in ten minutes with one pan to wash.

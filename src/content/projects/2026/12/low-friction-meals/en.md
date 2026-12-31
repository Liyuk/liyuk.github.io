---
title: "low-friction-meals: Connecting Saved Videos to Your Fridge at 7:30 PM"
seoTitle: "low-friction-meals: Video Recipe Shelf & Fridge Matcher"
description: "A local-first home kitchen tool: a 207-dish 10x5 Starter Pack, batch Bilibili/YouTube importer, expiring-ingredient matching, Mobile Stove Mode, and home-ledger-harness receipt sync to narrow dinner down to three doable options."
primaryQuery: "match saved cooking videos to fridge ingredients"
searchIntent: project
relatedQueries: ["low friction weeknight cooking for one or two", "organize youtube bilibili cooking video bookmarks", "phone cooking mode with screen wake lock", "sync grocery receipts to home fridge inventory"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/low-friction-meals
websiteUrl: https://liyuk.github.io/low-friction-meals/
highlight: "Open source · 207 verified cooking videos"
hero:
  src: /images/projects/low-friction-meals/hero.webp
  alt: "The Tonight's Pick view in Low-Friction Home Kitchen, showing freezer backup count, spoiling-soon alerts, energy and pan-limit selectors, and three all-ready video recipes"
  caption: "The Tonight's Pick view (preloaded with a four-week Seattle synthetic kitchen, switchable to a blank kitchen in one click). Picks are capped at three dishes once you set energy and pan tolerance."
draft: false
tags: [open-source, coding-agent, python, typescript, cooking, everyday-life, systems, privacy]
translationKey: 2026/12/low-friction-meals
---

It is 7:30 PM on a Tuesday. You get home from work, pull open the fridge, and stare at a tub of soft tofu bought two days ago and half a bunch of baby bok choy starting to go limp, while thirty "8-minute weeknight rice-killer" videos sit saved in a folder on your phone. Turning on the burner still stalls because you cannot tell before opening a clip whether it asks for a spoonful of Pixian bean paste or oyster sauce you do not own. Once you finally rinse the greens and stand beside the wok, your phone locks every half minute, forcing you to wipe a wet thumb, unlock the screen, and scrub back through the video to check how much soy sauce went in. Even when a dish turns out right, two weeks later you forget whether you liked it with half a spoon less salt or a splash more water. Hesitate past ten minutes, and takeout wins by default.

A few years back I wrote [A Low-Friction System for Solo Meals](/en/writing/2022/01/low-friction-solo-meals/) around a simple idea: stop treating weeknight dinner like a willpower test, keep a few zero-thought freezer backups on hand, shop only for real gaps, and shrink daily cooking into small modules. Later, after finishing [home-ledger-harness](/en/projects/2026/12/home-ledger-harness/), our supermarket slips were already reconciled to `$0.00` JSON line items on disk. So I wired the two together in [low-friction-meals](https://github.com/Liyuk/low-friction-meals) (`v2.3.0`), alongside a standalone offline [bilingual kitchen dashboard](https://liyuk.github.io/low-friction-meals/?lang=en). Out of the box, the live demo loads a **four-week Seattle synthetic kitchen** (`Seed = 20261214`, tracking 26 home-cooked meals across 28 days averaging `$3.47` against a `$22.50` takeout baseline, saving roughly `$494.78`), and one click at the top clears it to start your own blank kitchen.

## 7:30 PM: Opening Tonight's Pick, capped at three dishes

Standing in front of the open fridge, you open tab one, **1. Tonight's Pick**. Instead of a sprawling recipe feed, you tap two honest weeknight switches: how tired you are (`Exhausted 10m`, `Normal 20m`, or `Weekend 40m`) and how many pans you are willing to wash (`0 pans`, `1 pan`, or `2+ pans`). Right below, urgent chips marked with small flame icons push anything within three days of spoiling to the front: in the demo fridge today, `Shanghai Baby Bok Choy (1d)`, `Organic Silken Soft Tofu (2d)`, and `Fresh Shiitake Mushrooms (3d)`.

Behind those alerts sits a coarse three-tier pantry model in [`inventory.py`](https://github.com/Liyuk/low-friction-meals/blob/main/src/low_friction_meals/inventory.py) that refuses to treat soy sauce like warehouse ERP stock:

- **Tier 1, freezer emergency backups**: Frozen chicken gyoza, fresh ramen packs, and heat-and-eat bowls tracked against a household waterline (`zero_thought_waterline = 4` meals). Sitting at `3` meals right now automatically bumps restock packs to the top row of the grocery list.
- **Tier 2, modular everyday staples**: Meat, eggs, tofu, and greens tracked coarsely as `plenty`, `low`, or `out` plus remaining freshness days. The cooking log records real waste patterns too, such as a 1lb Costco box of baby spinach going slimy on day six for a two-person household; instead of writing a guilt note about eating more greens, the fix is switching to Trader Joe's smaller bags next time.
- **Tier 3, weekend impulse treats**: Steaks or bakery boxes are capped at `3` items by `Tier3CapError` so impulse groceries get cooked instead of piling up behind weekday staples.

Tap `Normal 20m`, `1 pan`, and pick `Shanghai Baby Bok Choy` and `Organic Silken Soft Tofu`. Picks are intentionally hard-capped at **3 dishes** (`MAX_PICK_CHOICES = 3`), because dumping forty matches back on the screen only recreates decision paralysis. Tonight's top slots show these three:

> **1. Chef Wang | Shiitake Mushrooms & Bok Choy (10 min, 1 pan, `All Ready`)**
>
> - **Three short steps**: Halve baby bok choy and blanch for half a minute, slice fresh shiitake mushrooms, sauté garlic and shiitake until browned and fragrant, then simmer 1 minute with oyster sauce, soy, sugar, and a thin starch slurry before spooning over the greens.
> - **Key pitfall**: Brown the shiitake well before adding the glaze; this clears tomorrow's expiring bok choy and mushrooms in one pan.
>
> **2. Foodvideo | Cantonese Claypot Tofu with Shiitake & Shrimp (20 min, 1 pan, `All Ready`)**
>
> - **Three short steps**: Pan-sear tofu cubes until golden, slice shiitake and stir-fry with shrimp, bloom garlic with soy, oyster sauce, and hot water, then simmer the tofu for 5 minutes and thicken lightly with scallions on top.
> - **Key pitfall**: Seafood, shiitake, and seared tofu carry plenty of umami on their own without extra seasoning or a second pan.
>
> **3. Curated Home Kitchen | Korean Kimchi Soft Tofu Stew (15 min, 1 pan, `Missing 1`)**
>
> - **Gap and swap note**: Missing aged kimchi (`Korean Napa Kimchi`), with an inline note pointing out that older, sour kimchi makes the best broth; if you do not want to improvise, either of the first two all-ready picks works right away.

One common annoyance with pantry matchers is getting penalized over a pinch of cornstarch, a spoon of soy sauce, or two cloves of garlic. By default, the dashboard assumes basic pantry seasonings are on hand (oil, salt, sugar, soy sauce, vinegar, starch, scallions, ginger, and garlic) and matches only core proteins, tofu, and produce against your fridge; if a staple bottle actually runs out, unchecking that toggle updates the matches immediately. On nights when even one pan feels like too much and you pick `0 pans`, the page skips forcing video recipes and steers you to yogurt with berries or the bottom bar buttons for frozen chicken gyoza and a zero-guilt takeout rest night. Across the four-week demo logs, home-cooked meals average `$3.47` (`$1.53` for pan-seared frozen gyoza, `$3.31` for a fridge-sweep tofu mushroom miso pot), so taking two takeout nights a week never breaks the routine.

## Splitting into a 10x5 Starter Pack and adding batch video import

The video shelf went through an instructive design mistake in `v2.2.0`. At that point I sorted videos into nine mixed categories that put raw ingredients like pork, eggs, and tofu right next to dish styles like rice/noodle staples and soups. Within a week I was second-guessing my own shelf: does Magic Ingredients' Taiwanese braised beef noodle soup live under beef or noodles, and does corn pork-rib soup go under pork or soups? Checking two places before dinner defeated the whole point.

In `v2.3.0`, I split the taxonomy into two strictly orthogonal axes. **Axis 1 covers 10 pure primary-ingredient groups**: Pork (`20`), Beef & Lamb (`16`), Chicken & Duck (`21`), Fish, Shrimp & Shellfish (`25`), Eggs & Dairy (`19`), Tofu & Soy Products (`21`), Greens, Melons & Roots (`24`), Mushrooms (`16`), Cured, Frozen & Pantry (`22`), and Plain Grains & Noodles (`23`), with zero dish-style mixing. **Axis 2 covers 5 orthogonal dish formats**: Stir-Fry & Skillet (`67`), Braise, Stew & Steam (`64`), Soups & Hotpots (`30`), One-Pot Rice & Noodles (`30`), and Cold & No-Cook (`16`). Braised beef noodle soup sits cleanly in Beef & Lamb x One-Pot Rice & Noodles, and Laofangu's hot and sour soup sits in Tofu & Soy x Soups & Hotpots. Every dish has one home.

![The Video Recipe Shelf in Low-Friction Home Kitchen, showing personal bookmark folders, the 10 raw-ingredient group grid with live ready counts, the 5 dish-format filter pills, and recipe cards with 3-step instructions](/images/projects/low-friction-meals/video-shelf.webp)
*The Video Recipe Shelf arranges the 207-dish Starter Pack across 10 raw-ingredient groups and 5 dish formats, showing live ready counts in each cell.*

The repository ships with a **207-dish verified Starter Pack** across 11 creators and channels (Chef Wang, Magic Ingredients, Laofangu, Cunlv, J. Kenji López-Alt, Amanda Tastes, Chef Sui Po, Foodvideo, Shangshi Kitchen, Garden Time Kitchen, and Curated Home Kitchen), with every video URL checked against an allowlist so no link is fabricated. Because cleanup matters on weeknights, **196 of the 207 dishes need zero or one pan**. Each card distills the video down to three short steps, one key pitfall tip (`pitfall`), and canonical ingredient tags (`ings_norm`) matched against your fridge.

Built-in videos only cover a baseline; daily use depends on your own bookmarks. In the top right of Tab 2, **Batch Import Bilibili/YouTube** lets you paste a whole mix of lines at once, such as a Bilibili mobile share snippet (`【Title】 https://www.bilibili.com/video/BV...`), a YouTube Shorts URL, and a `https://youtu.be/... | Tomato Egg Drop Soup` line. The importer strips tracking clutter, normalizes video IDs, infers the ingredient group, dish format (routing a title with tofu and chicken thighs to Tofu & Soy x Braise, Stew & Steam), and core ingredients, deduplicates against saved items, opens an editable preview table, and writes into browser `localStorage`. From there you can tag dishes into personal folders (`All Recipes`, `Favorites`, `Go-To Hits`, `Weekend Try`, `10m Rescue`, and `My Custom`), save one-line notes under **My Tweak Note** like "half a spoon less salt works best," and export your whole shelf as JSON.

## 7:40 PM: From Stove Mode at the wok to weekend receipt sync

By 7:40 PM, with bok choy rinsed and shiitake sliced, you tap **Stove Mode** on Chef Wang's Shiitake Mushrooms & Bok Choy card and stand your phone next to the burner. The view switches into a full-screen layout tailored for a `390px` portrait phone screen ([`web/src/stove.ts`](https://github.com/Liyuk/low-friction-meals/blob/main/web/src/stove.ts)):

![Mobile Stove Mode on a 390x844 screen, showing the Screen Wake Lock status bar at the top, a 3-minute stove timer, large one-hand ingredient checkboxes, and the highlighted active cooking step](/images/projects/low-friction-meals/mobile-stove.webp)
*Mobile Stove Mode enlarges prep items and steps for wet one-hand tapping, paired with a `1m / 3m / 5m / 10m` timer and Screen Wake Lock bar.*

Opening Stove Mode requests `navigator.wakeLock?.request('screen')` to keep the display lit and reacquires the lock if you switch away to answer a message and come back; on older browsers or non-HTTPS local files without Wake Lock support, the top bar calmly reads "Wake Lock Unsupported" instead of throwing errors. Below the 24px serif dish title sit 50 to 60px ingredient and step buttons large enough for one wet hand, showing inline swaps for anything missing and automatically brightening step two once you tap off step one. Across the top, a dark timer bar provides `1m`, `3m`, `5m`, and `10m` presets with a soft three-tone Web Audio chime so blanching greens for half a minute or simmering tofu for 5 minutes does not require leaving the page for a clock app. Tapping **Cooked It & Log** when dinner hits the bowl deducts the bok choy, tofu, and mushrooms from stock, saves any tweak note locally, and adds an entry to tab four's Cooking Log, where a five-minute weekend check across what repeated most, what spoiled, and what felt tedious (such as noting that chopping potatoes took eight minutes on Saturday, so making two extra weekday boxes) helps tune next week's grocery list.

When the weekend grocery run rolls around, data loops back through tab three, **Fridge & Grocery**. After parsing supermarket receipts in [home-ledger-harness](/en/projects/2026/12/home-ledger-harness/), [`ledger_bridge.py`](https://github.com/Liyuk/low-friction-meals/blob/main/src/low_friction_meals/ledger_bridge.py) and [`engine.ts`](https://github.com/Liyuk/low-friction-meals/blob/main/web/src/engine.ts) read the receipt JSON and `whitelist_prices.json` directly. Pasting a `$26.67` Costco slip (`3.48 lb` boneless chicken thighs at `$11.79`, 24 organic eggs at `$8.99`, and `18oz` blueberries at `$5.89`), for instance, checks `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)`, skips same-day `cancelled_pair` Target returns, `special_excluded` refunds, and `daily_dining` restaurant slips, and deduplicates lines idempotently by `(receipt_id, line_idx)` so pasting the same receipt twice never doubles your frozen dumplings. Low-stock items and depleted Tier 1 backups look up baseline prices and group the shopping list by store (`Trader Joe's`, `Uwajimaya`, `Costco`, `QFC`), ready to check off in the browser or copy out. Again, all pantry counts, 28-day cooking logs, and store receipts in the live demo come from the Seattle synthetic dataset (`Seed = 20261214`) rather than personal records.

## Where it fits next to Mealie, Tandoor, Paprika, and Xiachufang

Before building this, I compared the common alternatives, right as late 2026 saw venture-backed and grocer-owned planners like Mealime, Ollie, and PlateJoy shut down or fold, which reinforced keeping personal recipes and pantry state in plain local JSON and standalone HTML. The division of labor is straightforward: **Mealie** excels at web recipe clipping and multi-language household calendars, and **Tandoor Recipes** handles dynamic ingredient scaling well, yet both center on maintaining long-form recipe archives inside Docker and database containers without narrowing choices by tonight's energy or pan tolerance. **Paprika 4** gives a polished native app and aisle-sorted grocery lists, though pantry tracking stays manual with no receipt import or batch video workflow. And **Xiachufang** (a popular Chinese recipe app) remains the quickest place to browse weekend inspiration and user photos, even though saved bookmarks stay locked in vendor cloud with no link to your fridge or offline Bilibili/YouTube imports. If a household wants a 500-recipe family cookbook or live multi-phone grocery syncing, **Mealie**, **Paprika 4**, or **KitchenOwl** fits that job better.

## Try it tonight with two things about to spoil

To test whether this fits your own weeknight routine, open the [live bilingual kitchen dashboard](https://liyuk.github.io/low-friction-meals/?lang=en) and click **Start My Own Kitchen (Blank Mode)** at the top. The 207 Starter Pack videos stay intact while the Seattle sample stock clears out. Head to **Fridge & Grocery** to tap a handful of staples you actually keep on hand (eggs, tofu, greens, frozen dumplings), then open **Video Recipe Shelf** and paste a few Bilibili or YouTube share lines into the batch importer. Everything stays in your browser's `localStorage` inside a single HTML bundle with no external CDN requests, and exports or restores cleanly as JSON.

If you prefer running the CLI locally, piping `home-ledger-harness` receipts into a private folder, or letting a coding assistant maintain your kitchen catalog, clone the repository. The Python backend uses only the Python 3.12 standard library, and the frontend relies solely on `typescript` at build time:

```bash
git clone https://github.com/Liyuk/low-friction-meals.git
cd low-friction-meals

npm ci && npm run typecheck
python3 scripts/build_demo.py
PYTHONPATH=src python3 -m unittest discover -s tests -v

PYTHONPATH=src python3 -m low_friction_meals videos --pick --mood exhausted_10m --max-pans 1
PYTHONPATH=src python3 -m low_friction_meals import-ledger --data-dir local_data --receipt-file path/to/receipts.json
PYTHONPATH=src python3 -m low_friction_meals verify
```

Private folders (`local_data/`, `data/`, and `inbox/`) are gitignored by default, kept separate from the open-source code. The non-goals are intentional: `low-friction-meals` refuses to become a 500-recipe web scraper, a calorie or macro calculator, a barcode-scanning gram-by-gram warehouse ERP, or a multi-phone social feed. For a kitchen running on whatever attention is left after work, skipping one more system to maintain daily matters less than clearing out a tub of tofu and wilting bok choy in ten minutes with one pan to wash.

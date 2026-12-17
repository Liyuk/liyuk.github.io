---
title: "gift-waymark: A Four-Step Gifting Decision Funnel and 4x3 Gift Universe"
seoTitle: "gift-waymark: 4-Step Gifting Funnel & 4x3 Matrix"
description: "A local-first open-source gifting workbench: set budget, deadline, and redlines first, filter 114 deduplicated ideas across a 4x3 matrix, get check scripts and Plan B pivots, and keep a local people archive."
primaryQuery: "how to choose a thoughtful gift decision tool"
searchIntent: project
relatedQueries: ["last minute gift ideas 48 hours", "early dating gift without overstepping", "gifts for partner parents", "open source personal crm gift tracker"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/gift-waymark
hero:
  src: /images/projects/gift-waymark/hero.webp
  alt: "The 4x3 Gift Universe view in Gift Waymark, showing the four-step navigation bar, 12-cell matrix, recipient and budget filters, and gift cards with four decision metrics"
  caption: "The 4x3 Gift Universe view. Once recipient context and boundaries are set, 12 non-overlapping cells hold 114 gift directions, each marked with budget, lead time, effort, and blind-buy risk."
draft: true
tags: [relationships, gifts, decision-making, risk-management, python, typescript, open-source, agent-systems]
translationKey: 2026/12/gift-waymark
---

[GitHub Repository](https://github.com/Liyuk/gift-waymark) · [Try the Bilingual Workbench](https://liyuk.github.io/gift-waymark/) · [v2.2.0 Release Notes](https://github.com/Liyuk/gift-waymark/releases/tag/v2.2.0)

Most gifting headaches do not come from an ordinary birthday. They hit in specific situations with thin margins for error: 48 hours left before you meet up, early ambiguous dating where anything too pricey or intimate creates pressure to reciprocate, a first visit to your partner's parents where unrequested supplements or overly sweet pastries easily misfire, or workplace farewells, housewarmings, weddings, and newborn visits where a bulky ornament just leaves the recipient looking for shelf space.

I previously wrote [Gifting Is Not Shopping: A Question Framework for Understanding Relationships](/en/writing/2025/02/gifting-question-framework/), breaking gifting down into three rules: start from the person, confirm needs before trying to surprise, and pick among generic, custom, or experience tracks. When I actually used those notes to choose gifts for friends and family, plain text alone made it easy to miss categories, misjudge custom lead times, or forget what I gave last year. I built [gift-waymark](https://github.com/Liyuk/gift-waymark) to turn those rules into a local-first open-source workbench with zero ads, zero affiliate links, and zero zodiac or gender stereotyping, narrowing "I have no idea what to get" down to one solid pick.

## A four-step funnel: set boundaries before browsing gifts

The workbench follows the sequence an actual person uses to decide: lock in time, budget, and redlines first, browse a non-overlapping 12-cell universe next, clear missing details with check scripts on the shortlist desk, and finish with a delivery check and local people archive.

```mermaid
flowchart LR
    A["Step 1: Set Context<br/>Recipient, 8 Scenarios, Budget Cap, Days Left, Redlines"] --> B["Step 2: 4x3 Gift Universe<br/>114 Deduplicated Directions (12 Cells) x 4 Metrics"]
    B -->|"1-Click Add to Shortlist"| C["Step 3: Shortlist & De-Risk Desk<br/>Fit Check, Gap Warnings, Ask Script, Plan B, Card Draft"]
    C -->|"Select Final Pick"| D["Step 4: Delivery & People Archive<br/>6-Item Checklist + Local Archive (Anti-Repeat)"]
    E["Python 3.12 Epistemic, Risk & Anti-Stereotype Core"] -.->|"Deterministic Rules & JSON Bundle"| A
    E -.-> B
    E -.-> C
    E -.-> D
```

### Step 1: put high-pain situations and redlines on the table first

In `01 · Set Context` (`?tab=context`), you can load a saved recipient from your local archive (partner, close friend, mentor, parents and elders, colleague, or a new profile), then choose the scenario, budget cap, days left, metal preference (gold, silver, pearl, or none), and explicit redlines (sensitive to fragrance or pollen, dislikes clutter, low sugar, no alcohol, workplace cap).

Alongside birthdays, anniversaries, holidays, and thank-yous, Step 1 isolates four high-pain situations where generic gift lists fall apart:

- **48h Emergency (`48h_emergency`)**: Selecting this sets days left to `2` by default. Any direction needing one to three weeks to make or cure, such as custom oil paintings or bespoke jewelry, is flagged as out of time downstream, pushing same-day consumables, organized ticket stubs, annual digital memberships, or reschedulable invite cards to the front.
- **Early Stage / Ambiguous (`early_ambiguous`)**: Keeps shared intimate memories turned off by default and warns against rings, expensive jewelry, skin-contact perfume, or sleepwear. It favors light, easy-to-accept items with zero obligation to reciprocate, such as pour-over coffee bags, museum bookmarks, handwritten postcards, or a casual exhibition invite.
- **Partner's Parents / Elders (`partner_parents`)**: Filters out unprescribed vitamins, fish oil, bird's nest, and heavy sweets, prompting you to check blood-sugar and dietary limits with your partner first. It steers toward fine loose-leaf tea (aged white tea, high-mountain oolong), seasonal fruit boxes, neutral cashmere scarves, car headrests, or simple neck warmers.
- **Farewell / Housewarming / Wedding / Newborn (`workplace_milestone`)**: Matches the physical constraints of the occasion: subway-friendly carry weight and compliance caps (`<= ¥350` or `$50`) for workplace farewells, zero counter clutter for small apartments, and parent-relief picks for exhausted new parents (one-hand leakproof tumblers, home cleaning vouchers, or hot meal delivery cards rather than noisy plastic toys).

### Step 2: fold every gift direction into one 4x3 universe

Splitting everyday ideas from custom lead-time charts sounds tidy on paper, yet in practice it forces you to jump back and forth whenever you compare a handmade piece against a store-bought gift. Instead, `gift-waymark` puts consumables, durable objects, custom keepsakes, and experiences into one mutually exclusive, collectively exhaustive **4x3 (12-cell, 114 deduplicated items) Gift Universe** (`?tab=universe`), with 7 to 14 items per cell:

| Row | Column 1 | Column 2 | Column 3 |
| --- | --- | --- | --- |
| **1. Consumables, Scent & Personal Care (32)** | **Food, Tea & Drinks (12)**: curated snacks, single-origin dark chocolate, fine loose-leaf tea, herbal tea, single-origin coffee, seasonal fruit, low-sugar tea cakes, regional specialties, cold-pressed olive oil, sparkling wine, craft whisky/sake, non-alcoholic sparkling tea | **Blooms, Plants & Scent (8)**: fresh bouquets, preserved/dried flowers, easy desk plants, reed diffusers, scented candles/warmers, verified/discovery perfume, car scent, solid balm/linen mist | **Beauty & Wellness (12)**: hand cream/lip balm, shower oil, verified lipstick shade, foundation/eyeshadow (never guess), skincare actives (never guess), electric toothbrush/water flosser, high-speed hair dryer/curler, neck massager, mini massage gun, foot bath, steam eye masks/moxa patches, supplements/fish oil (never blind-gift) |
| **2. Durable Objects, Wear & Gear (33)** | **Home & Kitchen (9)**: everyday mug, insulated tumbler, pour-over kettle/grinder, health pot/air fryer/55°C warmer, silk pillowcase/throw, compartmentalized jewelry box, ambient lamp/white-noise machine, car neck/lumbar cushion, walnut tray/tableware | **Apparel, Bags & Jewelry (10)**: cashmere scarf/hat/gloves, cashmere socks/house slippers, silk loungewear, minimalist gold/silver necklace or bracelet, pearl studs/pendant, silk square scarf/brooch, wristwatch, rings (never guess), cardholder/belt/sunglasses, shopping together for bags/shoes/clothes (never guess) | **Tech, Hobbies, Pets & Kids (14)**: ANC headphones/speakers (never guess), mechanical keyboards/mice (never guess), e-reader, instant/pocket printer, magnetic charger/power bank, smartwatch/band, camera lenses (never guess), paperback + bookmark, museum merch/vinyl, Jellycat/licensed figures, outdoor/fitness gear, pet-owner picks, kids' puzzles (skip noisy toys), new-parent relief |
| **3. Custom Keepsakes & Co-Creation (25)** | **Handwritten & Date Anchors (8)**: handwritten letter, travel postcards, ticket-stub folio, birth-date vintage newspaper, custom star/moon print, anniversary desk calendar, card + small consumable (48h fallback), Open When sealed letters | **Photo, Place & Engraved Objects (10)**: 12 to 24 photo mini album, place/pet magnets, shared travel map, city map puzzle, custom photo puzzle/no-nail photo wall, photo night lamp/film roll/figurine, custom oil painting (3+ weeks), pet portrait/needle felt, bespoke motif jewelry (3+ weeks), subtle cup/leather/pen engraving | **Co-Created Works & Rituals (7)**: low-sugar birthday cake, AI-composed melody + personal lyrics, vibe-coded mini site for two, voice podcast/memory reel, custom playlist vinyl/cassette, light themed room setup (with cleanup), handwritten family recipe box |
| **4. Experiences, Services & Vouchers (24)** | **Shows & Culture (7)**: cinema/IMAX, theater/musical/opera, concert/livehouse, stand-up/comedy, museum/gallery/aquarium half-day, indie bookstore salon/tea or wine tasting, symphony/jazz bar | **Spa, Sports & Workshops (7)**: hot springs/private bath, spa/neck massage (zero-upsell venue), pottery/silver/leather/perfume workshop, baking/pour-over class, skiing/climbing/diving/cycling, doing their makeup once/film photo walk, sound bath/private Pilates | **Dining, Chore-Relief & Gift Cards (10)**: thoughtful dinner, 20-minute coffee catch-up, unhurried short trip/staycation, home cleaning/closet organization card, busy-week hot meal delivery card, annual checkup/dental cleaning/car care card, Costco/streaming/bookstore/cloud annual pass, Apple/Steam/cafe gift card, wedding/housewarming cash or registry, charity/stray animal sponsorship in their name |

The filter bar ties together **Recipient Group** (All, Partner, Friend, Parents & Elders, Colleagues & Mentors, and Parents, Kids & Pets), Budget, Blind-Buy Risk, Deadline, Scenario, and keyword search. Every card displays the same four decision metrics: **Budget Range** (both RMB and USD), **Latest Lead Time** (Same day, 2 days, 5 days, or 2+ weeks), **Effort Level** (Low, Medium, or High), and **Blind-Buy Risk** (`Safe Blind` for 45 items, `Ask First` for 58 items, and `Never Guess` for 11 items).

Categories with tight personal fit, including foundation, skincare actives, perfume, rings, mechanical keyboard switches, headphones, camera lenses, unverified supplements, and fitted apparel, carry the red `Never Guess` badge. Keep the surprise in the card, wrapping, and timing instead of turning a guessed shade or size into a relationship test.

## The shortlist desk and people archive: turning guesswork into one natural question

After toggling candidates into your shortlist (if you have not picked any, the desk pre-fills three sensible defaults for your Step 1 context), you move to `03 · Shortlist Desk` (`?tab=shortlist`).

![The Shortlist Desk in Gift Waymark, showing a side-by-side comparison table across budget, deadline, effort, blind-buy risk, and missing info above, and detailed cards with confirmation scripts, Plan B pivots, and card drafts below](/images/projects/gift-waymark/shortlist-desk.webp)
*The Shortlist Desk places candidates side by side to flag budget caps, tight deadlines, copyable check scripts, and Plan B pivots.*

At the top sits a side-by-side comparison table across budget fit, deadline feasibility, personal effort, blind-buy risk, and missing info. Below it, each candidate card gives you four concrete tools:

1. **Missing info and redline warnings**: Points out the exact gap before you buy, such as checking whether someone has pierced ears before buying studs, confirming they are comfortable with a cleaner entering their home, or leaving 21 days for an oil painting to dry.
2. **A copyable one-line natural confirmation script**: Phrased like ordinary conversation rather than an interrogation or spoiler. For instance, instead of asking "What do you want?", you ask "I noticed you usually wear thin gold pieces; do you reach for studs or delicate necklaces more?" or offer two specific weekend showtimes.
3. **An automatic Plan B pivot**: Every card specifies what to switch to immediately if they already own it, turn it down, or the deadline shrinks. If three weeks for a painting is no longer realistic, pivot to ten local square photo prints with notes on the back or a shared painting workshop.
4. **A plainspoken card draft**: Pulls in the recipient's name and occasion from Step 1 into two or three honest sentences without forced sentiment.

Once you lock in a final pick, `04 · Delivery & Archive` (`?tab=archive`) gives you a 1-minute, 6-item delivery check (strip price tags while keeping a gift receipt, leave room to reschedule or decline experiences, check subway carry weight and warm-weather melt risk, attach 1 to 3 plain sentences, state clearly that no return gift is needed for workplace or elder gifts, and log it afterward). One click saves the gift to your local People Archive in browser `localStorage`, with JSON export for backups.

Underneath the stationery layout, the Python core classifies clues into five epistemic tiers: `ConfirmedLiked`, `ObservedInUse`, `MentionedWish`, `HardConstraint`, and `UnverifiedGuess`. When you add notes later, it quietly flags zodiac or gender stereotyping and past misses in plain language rather than burying the screen under engineering jargon.

## Comparing existing open-source and commercial tools

Before building this workbench, I compared the most widely used open-source personal CRMs, wishlist apps, and commercial gift finders:

| Tool | License & Model | Core Data Model | Real Strength | Where Single-Giver Decisions Stall |
| --- | --- | --- | --- | --- |
| **Monica** | AGPL-3.0 OSS (26k+ stars) + hosted paid plans | Personal life CRM (`gift_ideas`, `outing_ideas`, and full MCP server) | Strong self-hosted privacy and structured records for allergies, diets, and contacts | Gift ideas are flat text plus links with no epistemic grading, blind-buy gates, or lead-time comparisons |
| **Wishlist** (`cmintey/wishlist`) | MIT OSS self-hosted (720+ stars) | Recipient-authored wishlist with anonymous claim locks | Clean family group isolation and duplicate prevention when claiming items | Assumes the recipient will write a wishlist; breaks down for partners, elders, or mentors who "need nothing" |
| **Giftmanager** (`icbestCA/giftmanager`) | MIT OSS self-hosted (250+ stars, Python/Flask) | Giver-authored gift ideas and past gift log | Pure Python self-hosting; genuinely tracks ideas for others and prevents next-year repeats | Still a flat `description + link + price` CRUD list without natural check scripts, lead times, or redlines |
| **Elfster** | Closed-source free SaaS (ads + affiliate links) | Group gift exchange draws (Secret Santa / White Elephant) | Unmatched for group exclusions, draws, and anonymous group Q&A | Heavy zodiac and gendered merchandising ("Sagittarius Gifts", "Gifts for Him"), opposite to person-first picking |
| **DreamGift** | Closed-source free SaaS (100% Amazon affiliate) | Zero-signup chat shopper | Zero friction; spits out Amazon links immediately by holiday and role | Locked to one store catalog with no persistent clue memory, treating casual guesses as truth for blind SKU buys |
| **`gift-waymark`** | MIT OSS (Python 3.12 stdlib + strict TypeScript offline bundle) | Set context -> 4x3 universe -> shortlist desk -> delivery archive | Zero ads/affiliates, 114 MECE directions, clue grading, 4-metric comparison, check scripts, and Plan B pivots | Single-giver workbench only; deliberately omits group draws and live retail price scraping |

That comparison makes the choice of tool straightforward:

- **Running a Secret Santa or White Elephant draw for a team or large family**: Use **Elfster** or self-hosted **Wishlist (`cmintey/wishlist`)**.
- **Building a public wedding or baby registry for guests to claim**: Use **Wishlist**, **GiftList**, or **MyRegistry**.
- **Syncing thousands of LinkedIn, email, and WhatsApp contacts**: Use **Monica** or **Dex**.
- **Wanting an instant retail link for "25-year-old guy under \$30"**: Use **DreamGift**, since `gift-waymark` refuses to invent shopping links or encourage blind guessing.

## How to use it, and what stays intentionally thin

To try it for a real gift in 30 seconds, open the [live bilingual workbench](https://liyuk.github.io/gift-waymark/) (`?tab=universe&lang=en` for English or `?tab=universe&lang=zh` for Chinese). It ships as a zero-CDN static page with no login wall; everything you enter stays in your browser's `localStorage` and can be exported to JSON anytime. Set your recipient, scenario, budget cap, and redlines in Step 1, shortlist two or three candidates in Step 2, grab the confirmation script and Plan B in Step 3, and log the final pick in Step 4.

If you want to run the CLI locally, hook clues up to a coding assistant, or customize the catalog, clone the repository. The backend uses only the Python 3.12 standard library (zero third-party `pip` dependencies), and the frontend uses `typescript` as its sole devDependency:

```bash
git clone https://github.com/Liyuk/gift-waymark.git
cd gift-waymark

# Run Python unit/integration tests and domain invariant checks
PYTHONPATH=src python3 -m unittest discover -s tests -v
PYTHONPATH=src python3 -m gift_waymark verify

# Query the 4x3 catalog, special recipient groups, or high-pain scenarios
PYTHONPATH=src python3 -m gift_waymark catalog --col food_tea_drink --scenario 48h_emergency
PYTHONPATH=src python3 -m gift_waymark catalog --who special
PYTHONPATH=src python3 -m gift_waymark match --who friend --scenario early_ambiguous

# Start the scoped Read + Proposal-Only local MCP stdio server
PYTHONPATH=src python3 -m gift_waymark mcp
```

To edit the strict TypeScript UI under `web/src/` and rebuild the standalone offline page, run `npm ci && npm run typecheck && npm run build:demo`.

One technical boundary is enforced on purpose: `mcp_server.py` only gives external AI agents read access plus a restricted proposal tool (`propose_clue_from_chat`). Any clue an agent extracts from chat is clamped to `UnverifiedGuess` or `MentionedWish` and tagged `PENDING_HUMAN_CONFIRMATION` until a person approves it, and offline rules block any fabricated retail URLs, prices, or SKUs. A workbench can narrow 114 options down to three and hand you a natural question to ask, yet it still cannot guess well if you never watch what someone uses and never ask once.

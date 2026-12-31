---
title: "gift-waymark: A Decision Workbench That Sets Boundaries First"
seoTitle: "gift-waymark: 4x3 Gift Matrix & Shortlist Workbench"
description: "A local-first open-source gifting workbench: lock in days left, budget, and redlines first, filter 114 deduplicated ideas across a 4x3 matrix, bring natural check scripts, Plan B pivots, and short card notes, and keep a local people archive."
primaryQuery: "what to buy when stuck on a gift 48 hours"
searchIntent: project
relatedQueries: ["early dating gift without pressure", "first visit gift for partner parents", "how to ask gift preferences without spoiling surprise", "open source personal gift tracker comparison"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/gift-waymark
websiteUrl: https://liyuk.github.io/gift-waymark/
highlight: "Open source · 114-gift matrix & risk desk"
hero:
  src: /images/projects/gift-waymark/hero.webp
  alt: "The 4x3 Gift Universe view in Gift Waymark, showing the four-step navigation bar, 12-cell matrix, recipient and budget filters, and gift cards with four decision metrics"
  caption: "The 4x3 Gift Universe view. Once recipient context, days left, and redlines are set in Step 1, 114 ideas across 12 cells display budget, latest lead time, effort, and blind-buy risk."
draft: false
tags: [relationships, gifts, decision-making, risk-management, python, typescript, open-source, agent-systems]
translationKey: 2026/12/gift-waymark
---

The gifts that trip people up most often are rarely ordinary birthdays planned two weeks out. They hit on a Friday night when you realize you are having dinner at your partner's parents' house on Sunday afternoon, or when someone you have gone out with two or three times has a birthday next week and you are stuck between looking careless with something too cheap and creating an awkward obligation to reciprocate with something too pricey or personal. Worse is panicking at a department store counter, grabbing an expensive-looking supplement set or scented box, and remembering on the drive home that the recipient gets headaches from heavy fragrance.

Earlier I wrote [Gifting Is Not About Picking a Product: A Question Framework for Understanding Relationships](/en/writing/2025/02/gifting-question-framework/), breaking gifting down into three rules: look at the person before the category, confirm the need before trying to surprise, and narrow choices along generic, custom, or experience tracks. Once I tried using those notes for my own friends and family, plain text fell short. I misjudged drying and turnaround times on custom gifts, dug through months of chat logs to check what I gave last year, and still felt tempted to gamble on "never guess" categories when time got tight.

So I turned those rules into a local-first open-source workbench called [gift-waymark](https://github.com/Liyuk/gift-waymark) (`v2.2.0`), with a [live bilingual workbench](https://liyuk.github.io/gift-waymark/?tab=universe&lang=en) you can walk through in the browser. It carries no ads, no affiliate links, and no zodiac or "Gifts for Him / Her" labels. Instead, it makes you put the deadline, budget cap, and hard redlines on the table first, then narrows the field to two or three picks you can act on right away.

## Three gifting situations where guesswork usually stalls

Before walking through the mechanics, here are three real binds I run into repeatedly. Once you enter the recipient, days left, and redlines in Step 1, the Shortlist Desk produces concrete candidates, copyable check scripts, Plan B pivots, and short card notes like the ones below.

### Situation 1: Meeting the day after tomorrow, 48 hours left

It is Friday night and you just remembered Sunday dinner with a close friend for their birthday. You have two days, and they already buy their own everyday gear and dislike clutter sitting on shelves. Under time pressure, it is easy to panic-order something "thoughtful" and custom, only to see that hand-painted or engraved items take two weeks.

Pick **48h Emergency (`48h_emergency`)** in Step 1, lock days left to `2`, and check "dislikes shelf clutter." Anything requiring three weeks to make or cure, like custom oil paintings or bespoke motif jewelry, is flagged as out of time downstream. The Shortlist Desk leaves three picks you can execute in two days without adding clutter:

> **Option A | Single-Origin Coffee Beans or Drip Packs (`¥90-¥200` / `$15-$32`, same day, risk: Safe Blind)**
>
> - **Natural check script**: "You drink pour-over most mornings; do you lean bright floral light-roast or nutty medium-roast?"
> - **Plan B pivot**: If they cut back on caffeine or switched to tea, pivot straight to a small tin of high-mountain oolong or zero-proof sparkling tea.
> - **Card note draft**: "A small bag aligned with your daily coffee routine, no expectations attached."
>
> **Option B | Curated Train, Concert & Movie Ticket Stub Page (`¥30-¥120` / `$5-$18`, same day, risk: Safe Blind)**
>
> - **Natural check script**: "Do you prefer keeping paper keepsakes tucked into a notebook or out in a small frame on your desk?"
> - **Plan B pivot**: If drawer hunting turns up short on paper stubs, lay out e-ticket screenshots and dates on a folded print sheet that night, or write a dated memory card by hand.
> - **Card note draft**: "Put together the ticket stubs we kept onto one page with quick notes from each day."
>
> **Option C | Art Gallery, Museum, or Aquarium Half-Day Outing (`¥120-¥400` / `$20-$65`, same day, risk: Safe Blind)**
>
> - **Natural check script**: "There is a quiet exhibit on this weekend; feel like an unhurried afternoon walk and hot tea afterward?"
> - **Plan B pivot**: If rain hits or lines stretch out, pivot to browsing a nearby independent bookstore and sitting at a quiet teahouse for the afternoon.
> - **Card note draft**: "No packed itinerary, just a slow afternoon browsing and catching up over tea."

Seeing those three options side by side takes the weight off a 48-hour deadline: you do not have to force a bulky physical object into two days, and you already have a natural message ready to send.

### Situation 2: Early dating, trying not to overstep

Another common bind is someone you met recently and have gone out with two or three times for dinner or a walk, before any formal commitment. Here the mistake is rarely spending too little. It is handing over skin-contact perfume, a ring, sleepwear, or a manufactured "keepsake," leaving them opening the bag and immediately wondering how expensive a return gift they owe you.

Selecting **Early Stage / Ambiguous (`early_ambiguous`)** turns off "shared intimate memories" by default and flags rings, perfume, and gifts starting at `¥600` or higher as overstepping risks. What remains on the desk stays light, easy to accept, and easy to decline without awkwardness:

> **Option A | Discussed Paperback Book + Metal Bookmark (`¥50-¥160` / `$8-$26`, same day, risk: Safe Blind)**
>
> - **Natural check script**: "Loved our chat on that topic last week; do you already have a paperback copy on your nightstand, just so I don't double up?"
> - **Plan B pivot**: If they read only on an e-reader or already own the book, switch to a bookstore credit and a casual coffee meet-up.
> - **Card note draft**: "Reminded me of our conversation last week. Zero homework, read it whenever you feel like it."
>
> **Option B | Handwritten Travel Postcard (`¥10-¥50` / `$2-$8`, same day, risk: Safe Blind)**
>
> - **Natural check script**: "Stopping by an old post office on this trip; is your mailing address still the best spot for a postcard?"
> - **Plan B pivot**: If mail transit is slow or you are meeting soon, stamp it and hand it over in person.
> - **Card note draft**: "Passed this corner in the sun/rain today and wanted to send a quick hello on paper."
>
> **Option C | Museum Half-Day or 20-Minute Coffee Catch-Up (`¥60-¥400` / `$10-$65`, same day)**
>
> - **Natural check script**: "There is a quiet exhibit this weekend if you are up for a look, or happy to grab a 20-minute coffee downstairs next week when your schedule is clear."
> - **Plan B pivot**: If their week is packed or they would rather stay local, drop off a small bag of drip coffee and a postcard with zero pressure.
> - **Card note draft**: "No rush on timing; whenever an afternoon feels light, and zero trouble if this week is busy."

The point of this shortlist is that every option leaves an easy exit ("I am swamped this week") so a kind gesture does not turn into a test.

### Situation 3: First visit to a partner's parents

Before a first meal with a partner's parents, nerves usually push people into two classic mistakes: bringing pricey imported multivitamins, fish oil, or bird's nest without checking medications and doctor advice, or grabbing an overly sweet box of trendy pastries only to learn one of them watches blood sugar.

Choosing **Partner's Parents / Elders (`partner_parents`)** and toggling the low-sugar redline filters out unprescribed supplements and sweet cakes, reminds you to check dietary limits with your partner first, and keeps practical, respectful picks on the desk:

> **Option A | High-Grade Loose-Leaf Tea: High-Mountain Oolong or Aged White Tea (`¥200-¥500` / `$30-$80`, 2 days ahead, risk: Safe Blind)**
>
> - **Natural check script**: "Noticed they brew tea at home; do they prefer crisp floral oolong or gentle aged white tea?"
> - **Plan B pivot**: If evening caffeine disrupts their sleep, switch immediately to herbal/floral infusions or a seasonal fruit box.
> - **Card note draft**: "Picked a small tin of clean loose-leaf tea for quiet afternoons at home."
>
> **Option B | Seasonal Premium Fruit Box (`¥160-¥420` / `$25-$65`, same day, risk: Safe Blind)**
>
> - **Natural check script**: (Check with your partner first) "Do your parents prefer cherries, citrus, or less sweet fruit, and are there high-sugar fruits they avoid?"
> - **Plan B pivot**: If they are strictly low-sugar or a heavy fruit box is awkward to carry, switch to aged white tea or a lightweight heated shoulder wrap.
> - **Card note draft**: "Brought a box of peak-season fruit; wishing everyone an easy, restful week."
>
> **Option C | Lightweight Heated Neck & Shoulder Massager (`¥220-¥500` / `$35-$80`, 2 days ahead, risk: Safe Blind)**
>
> - **Natural check script**: "When they sit on the couch watching TV at night, do they prefer a corded heater or a light cordless wrap they can walk around in?"
> - **Plan B pivot**: If they already have massagers at home, switch to a neutral cashmere scarf or book a single session at a no-upsell massage clinic.
> - **Card note draft**: "Something light with simple buttons for evening shoulder relief, no manual needed."

Older relatives tend to appreciate gifts that do not require decoding instructions and do not sit untouched until they expire. One or two habits confirmed through your partner beat the most expensive box on the shelf.

## How the 4x3 universe and shortlist desk fit together

The layout behind those three scenarios took a couple of wrong turns to settle. In an earlier version I split "everyday gift ideas" and the "custom lead-time chart" onto separate tabs, which made comparing a hand-engraved mug against a store-bought gift annoying because you had to jump back and forth to check budgets and days needed.

In `v2.2.0`, every everyday direction lives inside one mutually exclusive, collectively exhaustive **4x3 (12-cell, 114-item) Gift Universe**. Four rows divide gifts by nature: **Consumables, Scent & Personal Care** (32 items across food/tea/drinks, blooms/scent, and beauty/wellness), **Durable Objects, Wear & Gear** (33 items across home/kitchen, apparel/jewelry, and tech/hobbies plus dedicated picks for pet owners, quiet kids' puzzles, and new-parent relief), **Custom Keepsakes & Co-Creation** (25 items from a one-hour handwritten letter or ticket-stub folio to mini photo books, custom-lyric songs, and three-week oil paintings), and **Experiences, Services & Vouchers** (24 items covering shows, workshops, home deep cleaning, hot meal delivery cards, dental/checkup vouchers, and charity sponsorships).

A top bar filters by **Recipient Group** (All, Partner, Friend, Parents & Elders, Colleagues & Mentors, and Parents, Kids & Pets), budget, risk, days left, and keywords. Every card uses the same four metrics: dual RMB/USD budget range, latest lead time (same day, 2 days, 5 days, or 2+ weeks), personal effort, and blind-buy risk. Out of 114 items, `45` are `Safe Blind`, `58` are `Ask First`, and `11` high-miss categories (foundation, skincare actives, perfume, rings, mechanical keyboard switches, headphones, camera lenses, unverified supplements, and fitted apparel) are locked with a red `Never Guess` tag.

Once you add two or three picks to the shortlist (or let Step 1 pre-fill three sensible defaults), **03 · Shortlist Desk** lays them out side by side:

![The Shortlist Desk in Gift Waymark, showing a side-by-side comparison table across budget, deadline, effort, blind-buy risk, and missing info above, and detailed cards with confirmation scripts, Plan B pivots, and card drafts below](/images/projects/gift-waymark/shortlist-desk.webp)
*The Shortlist Desk checks budget caps, tight deadlines, and redline conflicts at the top, then gives each candidate a copyable check script, Plan B pivot, and short card draft below.*

Finally, **04 · Delivery & Archive** runs through a 6-item pre-delivery check (remove price tags while keeping a gift receipt, leave room to reschedule experiences, check subway carry weight and summer melt risk, include a 1-to-3-sentence plain note, clarify no return gift is needed for elders or colleagues) and saves the chosen gift into your browser's `localStorage` archive. Underneath, the Python core sorts clues into five tiers (`ConfirmedLiked`, `ObservedInUse`, `MentionedWish`, `HardConstraint`, `UnverifiedGuess`). When you add a memo later, it checks in plain words for zodiac or gender stereotyping and past misses (such as a rose hand cream from 2024 that felt too strong) without throwing modal warnings in your face.

## Where it differs from personal CRMs and wishlist apps

Before building this, I looked through the main open-source trackers and commercial gift sites. On the open-source side, **Monica** has strong self-hosted privacy, detailed allergy and diet fields, and a full MCP server; **Wishlist** (`cmintey/wishlist`) solves anonymous multi-person claiming when recipients maintain a list; **Giftmanager** (`icbestCA/giftmanager`) lets givers log ideas and past gifts in Python so nothing repeats next year. Yet all three store gift ideas as flat text, links, and prices without separating observed habits from guesses, gating custom lead times, or helping you phrase a natural question before buying.

Commercial tools pull in the opposite direction. **Elfster** is hard to beat for group Secret Santa or White Elephant draws and exclusion rules, though its pages lean heavily on zodiac and gendered shopping guides. **DreamGift** needs no signup and returns Amazon links immediately, at the cost of locking into one store catalog and treating casual guesses as confirmed facts for blind SKU purchases. If I were running a 20-person office swap, sharing a wedding registry, or syncing thousands of work contacts, I would still use **Elfster**, **Wishlist**, or **Monica**. `gift-waymark` is built strictly for one person choosing a thoughtful gift for one other person.

## Try it before the next occasion

Two days before the next anniversary, birthday, or dinner with your partner's parents, open the [live bilingual workbench](https://liyuk.github.io/gift-waymark/?tab=universe&lang=en) in your browser and step through the four tabs. It ships as a single static page with no external CDN fonts or scripts; everything you enter stays in your browser's `localStorage` and exports to JSON anytime.

If you want to run the CLI locally, edit the 4x3 catalog, or connect clues to a local coding assistant, clone the repository. The Python side uses only the Python 3.12 standard library, and the frontend build relies solely on `typescript` during development:

```bash
git clone https://github.com/Liyuk/gift-waymark.git
cd gift-waymark

PYTHONPATH=src python3 -m unittest discover -s tests -v
PYTHONPATH=src python3 -m gift_waymark verify
PYTHONPATH=src python3 -m gift_waymark catalog --col food_tea_drink --scenario 48h_emergency
PYTHONPATH=src python3 -m gift_waymark match --who friend --scenario early_ambiguous
```

To rebuild the standalone page after editing `web/src/`, run `npm ci && npm run typecheck && npm run build:demo`.

The boundaries are deliberate: `gift-waymark` does not run group Secret Santa draws or public registries, carries no affiliate links, and offline rules forbid fabricating retail URLs, prices, or SKUs. For AI agents, `mcp_server.py` exposes only read queries plus a proposal tool (`propose_clue_from_chat`) that clamps extracted clues to `PENDING_HUMAN_CONFIRMATION` until a person approves them. A workbench can narrow 114 directions down to three and give you an easy line to ask, yet if you never notice what someone reaches for and never ask once, no funnel can guess for you.

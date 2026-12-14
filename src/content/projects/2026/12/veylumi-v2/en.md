---
title: "Veylumi V2: Rebuilding an AI Beauty Prototype into a Shade and Dupe Workbench"
seoTitle: "Veylumi V2: Dual-Market Shade Catalog & CIELAB Dupe Tool"
description: "Rebuilding Veylumi into a 68-brand, 477-SKU shade catalog with CIELAB dupes, vanity reuse, PAO checks, and three AI capabilities left underbuilt."
locale: en
translationStatus: reviewed
translationKey: 2026/12/veylumi-v2
createdAt: 2026-12-14
publishedAt: 2026-12-14
status: active
repositoryUrl: https://github.com/Liyuk/veylumi
paperUrl: https://liyuk.github.io/veylumi/
hero:
  src: /images/projects/veylumi-v2/home-hero.webp
  alt: "Screenshot of the Veylumi V2 public homepage showing the ice-white and soft-pink hero, three-step photo walkthrough entry, J/K-beauty swatch card, and top region/language toggles."
  caption: "Veylumi V2 L1 homepage (captured during v2.2.0): moving catalog browsing, dupe lookup, and photo guidance in front of any login wall."
draft: false
tags: [product, beauty, ai, privacy, seo, static-site]
primaryQuery: "Veylumi V2 dual-market shade catalog and makeup dupes"
searchIntent: project
relatedQueries: ["CIELAB makeup shade dupe finder", "China US makeup shade availability", "makeup vanity reuse and PAO tracking", "programmatic static beauty dupe pages"]
---

[GitHub Repository](https://github.com/Liyuk/veylumi) · [Live Demo](https://liyuk.github.io/veylumi/) · [v2.4.0 Release Notes](https://github.com/Liyuk/veylumi/releases/tag/v2.4.0) · [V1 Prototype Notes](/en/projects/2026/08/veylumi/)

Looking back at the [Veylumi V1](/en/projects/2026/08/veylumi/) build from August, its flaws were hard to miss. Opening the app put a login gate in your face, the repository dragged along Web, iOS, and Android skeletons plus half-built forms for full-body outfits and sizing, and inside sat a handful of hardcoded sample products. Once a user read a simulated AI report, there was no reason to open the site again the next day.

For the rewrite from `v2.0.0` to `v2.4.0`, I reversed the starting point and focused on two concrete questions. First, for someone doing everyday makeup or helping a partner pick products, what actually stays useful enough to bring them back? Second, if we build a real, verified product and shade catalog first, what practical tools grow naturally out of that data without asking a model to guess?

Working through those iterations reinforced one conclusion: makeup generation and tutorials still have to land on real products. If the suggested eyeshadow, blush, or lip tint cannot be mapped to what is already sitting in your makeup bag, or if you cannot tell whether it is sold officially in your market (mainland China or the United States), what it costs, and what close dupe exists locally, the routine remains a set of pretty reference pictures that you still cannot act on.

## Cutting scope first: 80% beauty utility and 20% face-framing harmony

When starting V2, the first things I changed were the entry barrier and product boundaries, long before touching any model code.

The first cut removed the mandatory login gate in favor of an **L1 / L2 / L3 public site paired with an optional logged-in workbench**. Visitors can browse the homepage `/`, the one-photo guide `/how-it-works`, the dual-market catalog `/catalog`, the CIELAB dupe lab `/shade-lab`, the full dupe index `/dupes`, and every product or lookbook detail page without an account. Passwordless entry to the `noindex` `/workspace` and `/studio` routes is only needed when someone wants to save a personal vanity, look history, or local swatch checks.

The second cut removed full-body outfit and sizing forms to keep the product at **80% beauty utility and 20% face-framing harmony**. Once foundation, blush, and lip color are on, what actually changes how your face reads is rarely pant length or shoe size; it is the band right around the face, including neckline color, earrings, necklaces, hair accessories, eyewear, and bags. In `v2.4.0`, that accessory layer was rebuilt as five mutually exclusive, collectively exhaustive (MECE) spatial zones with 13 orthogonal subcategories (`earring`, `necklace`, `hairwear`, `eyewear`, `bag`), paired with a seven-color neckline swatch bar in the workbench that adjusts lip and cheek saturation alongside warm-versus-cool metal suggestions in real time.

Visually, the site shifted from V1's heavier warm beige and terracotta palette to a lighter ice-white and soft-pink tone. One strict rule stayed non-negotiable in the dupe lab and split-swatch views: every color comparison card sits on a pure `#ffffff` neutral white surface with flat swatches so the pink ambient tint never skews how two shades read side by side.

![Veylumi V2 dual-market catalog showing nine beauty category filters, origin and local-store toggles, and product suitability cards](/images/projects/veylumi-v2/catalog.webp)
*The dual-market catalog filters live by beauty category and subcategory, brand origin, skin type, and local official availability; by `v2.4.0` it reached 213 product lines and 477 active shades.*

## Four capabilities grown out of a 477-SKU catalog

Once the underlying dataset stopped being stub JSON and became a structured catalog with official product images, variant IDs, regional pricing, store status, and CIELAB coordinates, several workflows that previously depended on brittle heuristics turned into deterministic code:

```mermaid
flowchart LR
    S["Dual-Track Catalog Scripts (Shopify 434 + Curated 43)"] --> DB["Verified Catalog (68 Brands / 213 SPUs / 477 SKUs)"]
    DB --> ENG["Domain Engine (CIELAB Delta E76, Vanity-First, PAO, MECE 5-Zone)"]
    DB --> SEO["Static SEO / GEO / AEO Build (385 Routes, 157 /dupes, llms.txt)"]
    ENG --> WEB["Static Web Workbench (Zero-Upload Canvas & localStorage)"]
    ENG -. "Optional Local Full-Stack" .-> API["Local Node API & BYOK Vision / Image Edit"]
```

### A dual-track catalog of 477 real China and U.S. shades

Under `scripts/catalog/`, the project maintains a reproducible ingestion and verification pipeline. Track 1 pulls directly from official brand Shopify `/products.json` endpoints (434 SKUs so far), using `--only-missing` incremental fetches to preserve existing IDs `1..191` for deep links while normalizing currencies such as Korean won via `priceScale`. Track 2 adds 43 curated counter-verified SKUs for flagship lines, including Estée Lauder Double Wear, Giorgio Armani Luminous Silk, NARS Light Reflecting Setting Powder, Dior, YSL, and Charlotte Tilbury. As of `v2.4.0`, the catalog spans **68 brands, 213 SPUs (157 beauty lines and 56 face-framing accents), 477 active SKUs (410 beauty shades and 67 accents), and 16 tutorials**, with 100% official product photography, full U.S. local official purchase coverage across all 477 items, and 224 items available through mainland China official stores (with cross-border reference pricing for the rest).

### Subcategory CIELAB $\Delta E_{76}$ dupes and 157 comparison pages

All 410 makeup shades carry computed CIELAB (`L*, a*, b*`) coordinates and explicit `subCategory` tags. In `/shade-lab`, dupe matching stays inside the same subcategory: eyeliners match against eyeliners, loose powders against loose powders, and setting sprays against setting sprays, falling back to the broader parent category only if the subcategory pool is empty. Comparison pairs sit side by side with zero gap on pure white. Across `v2.2.0` to `v2.4.0`, that same matching engine was pre-rendered into `/dupes` and **157 standalone `/dupes/[spuId]` comparison pages**, each opening with a two-sentence direct-answer block giving the closest shade, $\Delta E_{76}$ distance, and regional price gap, backed by a 381-URL `sitemap.xml`, eight JSON-LD schema types, and `llms.txt` / `llms-full.txt` exports for search and answer engines.

![Programmatic dupe comparison matrix page for the fwee Lip and Cheek Blurry Pudding Pot showing the direct-answer summary and ΔE76 table](/images/projects/veylumi-v2/dupes-matrix.webp)
*One of 157 programmatic dupe comparison pages: the top card states the closest cross-brand substitute and price difference directly, with per-shade and local-store filters below.*

![CIELAB shade lab showing reference shade selection, ΔE76 distance calculations, and cross-brand matches across Asian and Western lines](/images/projects/veylumi-v2/shade-lab.webp)
*The CIELAB shade lab breaks matches down by ΔE76 distance, lightness, and warm/cool shift, and accepts deep-link query parameters from product and dupe pages.*

### Vanity-first reuse and top-up budgeting

One major reason people abandon beauty recommenders is that every generated look asks them to buy an entire new haul. Starting in `v2.1.0`, [`packages/domain/look-engine.ts`](https://github.com/Liyuk/veylumi/blob/main/packages/domain/look-engine.ts) added `prioritizeVanity`. Users can search all 477 catalog shades in My Space's vanity manager (or add off-catalog items of their own) and tag what they already own or swear by. During look generation, `holy-grail` items receive a `+180` boost and `owned` items receive `+150`, while negative feedback tags such as `too-yellow` still demote similarly warm shades. Each step marks whether an item is already in your bag, splits the cost into "N owned · top-up cost only", and lets you toggle between quick three-step and full eight-step routines, swap individual slots live, or export a `1080×1350` PNG look card.

![Look Studio workbench showing no-photo, sample-model, and photo-upload modes, seven neckline swatches, the vanity-first toggle, and a generated look card](/images/projects/veylumi-v2/studio.webp)
*Look Studio with the vanity-first toggle enabled: changing any of the seven neckline colors or switching between three and eight steps recalculates product slots and top-up cost immediately.*

### PAO shelf-life checks and a local Canvas swatch eyedropper

In `v2.3.0`, I added two practical vanity tools that rarely show up in web beauty demos. The first tracks Period After Opening (PAO) by formula category: `6M` for wet eye products (mascara, eyeliner, lash primer), `12M` for foundation, concealer, liquid blush, lip gloss, lip balm, and setting spray, `18M` for solid lipsticks, and `24M` for pressed or loose powders. Once you record an opening month, items nearing expiry link straight to same-subcategory dupes for restocking. The second is a browser-local Canvas swatch eyedropper: pick a local arm-swatch photo, click to sample a `7×7` pixel average Hex color and inferred undertone, and match it against the closest purchasable shades in the catalog. The object URL is freed via `URL.revokeObjectURL` right after drawing, and the original photo never hits `localStorage` or a server.

## Three architectural calls that could have gone another way

Across the V2 rewrite, three design choices could easily have gone differently, each shaped by concrete constraints.

First, I retired the V1 iOS and Android skeletons and went Web-first. Maintaining three UI codebases and keeping their state sync tested as a solo builder burned time on cross-client parity rather than product value. More practically, shade lookup and dupe checks are search- and link-driven workflows: someone looking up a lipstick dupe on Xiaohongshu (a popular Chinese lifestyle and beauty review platform) or in a search engine expects to click a link and see the shade difference and local price immediately, not install a native app first. The trade-off is clear: the browser gives up native camera pipeline control and OS push notifications for PAO reminders, leaving future `.ics` calendar exports as the practical workaround.

Second, I locked the product catalog into a build-time static `catalog.json` instead of scraping live retailer prices on demand or letting an LLM name products directly. Live scraping across storefronts fails under anti-bot rules, adds latency, and breaks zero-backend GitHub Pages hosting. Letting an LLM recommend shades freehand fails differently: loosen the prompt slightly and it invents shade names, mixes up discontinued lines, or suggests items unavailable in the reader's region. Anchoring the UI to a build-time verified `catalog.json` keeps product hallucination out of recommendations. The cost is coverage and freshness: 477 SKUs still miss long-tail launches, and prices drift over promotions, which is why off-catalog custom vanity items became necessary in `v2.3.0`.

Third, I prioritized deterministic catalog tools before investing in heavier vision AI. Most "AI face shape or skin analyzer" sites draw curiosity on day one and rarely see a second visit. By contrast, shade databases such as Findation and Temptalia earn repeat traffic, yet they stop at single-item lookups and usually ignore dual-market official store access, vanity reuse, and expired-mascara tracking. Getting repeat-visit utility working on top of real catalog data came first.

## Current status and three AI pieces left underbuilt

By `v2.4.0` and the recent brand-mark update, the static publishing loop is working end to end. The repository holds 466 bilingual UI keys (fixing V1's language-toggle state overwrite bug and the leftover Chinese strings and RMB conversions uncovered in the U.S. English view during the `v2.1.0` audit), exports 385 static routes and 381 clean `sitemap.xml` URLs, passes 74 tests across 21 `node --test` suites, and deploys automatically to GitHub Pages via GitHub Actions.

That said, V2 did not push hard on the AI capabilities themselves, and three areas remain thin:

1. AI makeup and facial analysis is still basic pixel sampling. In the static build, [`canvas-color.ts`](https://github.com/Liyuk/veylumi/blob/main/apps/web/app/lib/canvas-color.ts) shrinks the photo to `160px`, samples a central rectangle (`34% to 66%` horizontally, `28% to 62%` vertically), discards extreme dark or blown-out pixels, averages sRGB into CIELAB, and estimates undertone plus a `1 to 6` depth level. There are no facial landmarks, eye or brow shape classification, facial spacing reads, or T-zone versus cheek skin-type checks, and no diagnosis of makeup already worn. The local API's [`openai-vision-provider.mjs`](https://github.com/Liyuk/veylumi/blob/main/services/api/server/openai-vision-provider.mjs) still runs the basic structured prompt carried over from V1.
2. AI makeup teaching is still static rule attachment. Tutorials come from 16 static entries plus rule-assigned three- and eight-step text. Practice check-ins (went smoothly, hard-to-blend eyeshadow, cakey base, shade too yellow) adjust deterministic scoring weights for the next look, but there is no placement guidance tailored to a user's actual facial proportions and no post-practice photo review that points out heavy blending or low brow tails.
3. AI makeup preview rendering is not really built yet. What Look Studio displays online is an abstract vector face outline and four-color swatch card generated by [`look-preview-svg.ts`](https://github.com/Liyuk/veylumi/blob/main/apps/web/app/lib/look-preview-svg.ts), explicitly labeled as non-photorealistic. While the local server still contains [`image-edit-provider.mjs`](https://github.com/Liyuk/veylumi/blob/main/services/api/server/image-edit-provider.mjs) calling `gpt-image-2`, that V1 prompt is not tied to the selected SKU's real CIELAB color or finish (dewy, soft matte, glitter), nor has it resolved the tension between latency, cost, identity drift, and keeping original photos off servers.

I opened a dedicated discussion issue in the repository to weigh on-device vision constraints, privacy boundaries, and catalog grounding for these three areas next: [V3 discussion issue on AI makeup analysis, interactive coaching, and preview rendering](https://github.com/Liyuk/veylumi/issues/1).

## What the system deliberately leaves out

Veylumi V2 does not model full-body outfits, body shape, or clothing sizes, does not offer medical or dermatological diagnosis, and does not run live multi-marketplace price scraping at request time.

The [GitHub Pages site](https://liyuk.github.io/veylumi/) runs without accounts or backend setup, letting anyone browse the catalog and dupe matrices or run in-memory Canvas skin-tone and swatch sampling while saving your vanity and look history in browser `localStorage`. If you want optimistic-lock server persistence, SSE analysis queues, and BYOK OpenAI-compatible multimodal vision (kept strictly in tab `sessionStorage`), clone the repository and run `npm run api:local` alongside `npm run dev`.

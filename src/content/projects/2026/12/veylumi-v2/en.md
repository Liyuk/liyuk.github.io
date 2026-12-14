---
title: "Veylumi V2: Pulling a Beauty Dupe Workbench Back to Makeup Teaching"
seoTitle: "Veylumi v2.5: Zone Makeup Tutorials & Shade Matching"
description: "Why Veylumi drifted into a 477-SKU dupe workbench, and how v2.5.0 rebuilt it around zone tutorials, creator playlists, and Vanity reuse."
locale: en
translationStatus: reviewed
translationKey: 2026/12/veylumi-v2
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
status: active
repositoryUrl: https://github.com/Liyuk/veylumi
paperUrl: https://liyuk.github.io/veylumi/
hero:
  src: /images/projects/veylumi-v2/home-hero.webp
  alt: "Screenshot of the Veylumi v2.5 homepage leading with zone makeup tutorials and aesthetic looks ahead of the product catalog and shade lab."
  caption: "Veylumi v2.5 homepage: putting feature-matched technique lessons and creator playlists ahead of SKU shopping."
draft: false
tags: [product, beauty, ai, privacy, seo, static-site]
primaryQuery: "Veylumi teaching-first makeup tutorials and shade matching"
searchIntent: project
relatedQueries: ["hooded eye makeup tutorial steps", "beauty creator tutorial video playlist", "CIELAB makeup dupe matcher", "browser canvas skin tone privacy"]
---

[GitHub Repository](https://github.com/Liyuk/veylumi) · [Live Demo](https://liyuk.github.io/veylumi/) · [V1 Prototype Notes](/en/projects/2026/08/veylumi/) · [v2.5.0 Alignment PR #3](https://github.com/Liyuk/veylumi/pull/3)

The project started from a plain frustration while learning how to do makeup: sitting in front of a mirror rarely fails because you lack another palette. It fails because nobody explains where a brush should land on your specific eyes or midface. Follow a generic eye look with hooded lids or monolids and you end up smudging pigment into your crease. Watch videos instead and the knowledge sits scattered across creators: Cheng Shi'an on Bilibili for base texture, Mao Geping for bone structure contouring, Jung Saem Mool and PONY on YouTube for thin foundation layering and glossy lips. Even after buying the exact products, you forget the brush angle a creator demonstrated three minutes into a video by the next morning.

Looking back, I managed to veer off that original goal twice.

[Veylumi V1](/en/projects/2026/08/veylumi/) back in August suffered from basic structural mistakes. Every visitor hit a mandatory sign-in screen, the repository lugged along half-built iOS and Android shells next to full-body outfit sizing forms, and inside sat a tiny hardcoded list of sample products. Once someone read a single template-looking skin report, there was nothing left to open again the next day.

Starting the rewrite in December (`v2.0.0` through `v2.4.0`), I tried fixing the missing foundation first by building a verified dual-market catalog. That snowballed fast: live Shopify storefront pulls and brand-counter checks grew to 68 brands, 213 product lines, and 477 individual SKUs, joined by CIELAB $\Delta E_{76}$ dupe rankings, open-jar hygiene alerts (PAO), a browser Canvas arm swatch picker, and 157 static dupe comparison pages plus `llms.txt`. The engineering felt solid, yet stepping back after `v2.4.0` exposed a real mismatch. The site had drifted into a polished catalog and dupe-ranking workbench, while thorough makeup tutorials, look-feel comparisons, and organized creator playlists stayed tucked away in small corners.

So I opened [Issue #2](https://github.com/Liyuk/veylumi/issues/2) to pull `v2.5.0` back onto its intended path:

**Makeup tutorials (local 5-zone diagnosis + creator playlists) -> feature matching & look feel -> Vanity-first shade reuse and catalog dupes.**

```mermaid
flowchart LR
  T["8 Zone Lessons x 12 Creators (32 Clips)"] --> E["teaching-engine Feature Ranking"]
  C["Browser Canvas 5-Zone Sampling (Zero Upload)"] --> E
  E --> L["Look Feel Comparison & Zone Diagrams"]
  L --> P["Vanity-First Shade Reuse"]
  P --> S["68 Brands / 477 SKUs CIELAB Dupes"]
```

## Moving tutorials, creator playlists, and rescue tips to the front

After trimming the clutter, the top bar in `SiteHeader` now places [Tutorials](https://liyuk.github.io/veylumi/tutorials) and Lookbooks directly to the right of Home, moving Catalog, Shade Lab, and Dupes behind them.

Rather than scattering quick tips under product cards, `scripts/tutorials/` builds a dedicated curriculum into [`tutorials-curriculum.json`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/packages/catalog/tutorials-curriculum.json):

- **Eight structured zone modules**: Base prep, concealer placement, brow architecture, puffy-eye shaping, clean liner, cheek contour/blush, lip layering, and a five-minute morning dash, totaling 25 step-by-step moves with explicit amounts (shearing half a pump of base on the back of your hand, stopping blush placement above the nostril line).
- **Thirty-two curated clips from twelve core creators**: Spanning Bilibili, Xiaohongshu, and YouTube (Mao Geping, Cheng Shi'an, Tang Yi, Chun Nan, Shenye Xu, Jung Saem Mool, PONY, Risabae, Dear Peachie, Haley Kim, Lisa Eldridge, and Ali Andreea). Each card skips bare channel homepages and highlights the relevant minute mark, suited lid or facial balance, and concrete takeaway.
- **Sixteen immediate rescue fixes**: Knowing what to do when makeup goes wrong beats repeating ideal steps. Across the eight modules, 16 common slip-ups include immediate recovery moves: if concealer flakes beside the nose an hour in, sweep the caked edge clean with a cotton swab dipped in light lotion, let it settle half-dry, and tap back in with sponge residue instead of packing on a second layer of foundation.

One deliberate boundary sits in how the video index is built. I resisted writing a live high-concurrency HTML scraper against Xiaohongshu or Bilibili pages on every build, since anti-bot gates there would make static CI flaky. Creator rosters, minute marks, and feature tags live cleanly in versioned files ([`creators.mjs`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/scripts/tutorials/creators.mjs) and [`curriculum.mjs`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/scripts/tutorials/curriculum.mjs)), verified for link reachability via `tutorials:fetch -- --dry-run` across 44 creator and playlist endpoints while cross-checking SKU IDs against `catalog.json`.

![Veylumi tutorials hub showing local feature calibration pills above ranked makeup lessons and creator collections](/images/projects/veylumi-v2/tutorials-hub.webp)
*`/tutorials`: selecting hooded eyes, an elongated midface, or low-contrast tones immediately re-ranks all eight lessons and 32 creator videos.*

Opening an individual lesson page such as [Eye Shaping (`/tutorials/eye-shaping`)](https://liyuk.github.io/veylumi/tutorials/eye-shaping) puts minimal tools, measured hand motions, common mistakes, and an interactive eye/face SVG diagram up front. Optional product links stay at the bottom, sorted so items you can already cover in your Vanity appear first; even at zero budget, a beginner can practice the full lesson cleanly.

![Veylumi individual eye shaping lesson detail showing numbered steps, product amounts, and interactive SVG diagrams](/images/projects/veylumi-v2/tutorial-lesson.webp)
*Each individual lesson page lays out amounts and error-prone margins first, keeping similar tools and SKU links strictly at the end.*

## Five-zone Canvas analysis and honest local feature matching

Most photo-based beauty demos take one selfie and immediately serve five foundation links behind a vague "warm undertone" banner.

For `v2.5.0`, [`canvas-color.ts`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/apps/web/app/lib/canvas-color.ts) replaces single-patch cheek averaging. In static browser mode, `estimateSkinToneFromImage` reads `<canvas>` pixels across five separate regions: forehead T-zone, inner cheeks, under-eye triangle, jawline perimeter, and perioral lip area. Comparing cheek lightness against under-eye depth (`underEyeDeltaL`) and cheek redness (`cheekRednessDeltaA`) translates directly into placement adjustments: when `underEyeDeltaL` drops just 3.7 L* below the cheeks, it suggests narrowing brightener strictly along the tear-trough line while leaving the lower lash line bare, alongside reading overall feature contrast. `URL.revokeObjectURL` clears the temporary object URL right after sampling without saving originals to disk or servers.

Color metrics alone still leave open how lid folds and proportions govern brush geometry. Because a pure client-side rule engine cannot reliably invent skeletal landmarks, both `/tutorials` and Look Studio provide direct feature toggles (eye type, facial proportion, brow density, lip profile, and contrast level) rather than guessing eyelid folds off pixel averages. Passing that profile alongside past lookbook aesthetic choices and check-in history into `matchLocalTechniques` inside [`packages/domain/teaching-engine.ts`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/packages/domain/teaching-engine.ts) dynamically reorders the top three lessons and creator clips.

Look Studio splits generated results into three explicit stages:

1. **Stage 01: 5-zone local readings & aesthetic feel**, linked to `/looks/[styleId]` contrast guides (soft low-contrast no-makeup glow versus crisp berry-lip focus) so you settle on the vibe before choosing shades;
2. **Stage 02: top three feature-matched lessons and creator demos** aligned with your eye and face settings;
3. **Stage 03: Vanity-first product checklist**, highlighting owned shades ready for reuse, toggling between a quick three-step dash and full eight-step plan, and tallying only remaining spend.

![Veylumi Look Studio showing local feature buttons and the five-zone CIELAB skin sampling card](/images/projects/veylumi-v2/studio.webp)
*In Look Studio, uploading a sample portrait outputs hex and L* readings across all five facial zones locally before ranking lessons and Vanity shades.*

Post-practice check-ins were upgraded in the same pass. Previously, flagging a tricky step only tweaked numeric weights for future generations; now tapping `eye-tricky`, `base-cakey`, or `shade-off` opens a troubleshooting card right underneath via `getPracticeTroubleshooting` with root cause, three corrective hand moves, a timestamped creator rescue clip, and a link into the corresponding lesson page.

## Keeping the 477-SKU catalog and CIELAB dupe base in its proper seat

Putting teaching ahead of shopping did not require throwing out `v2.0` to `v2.4`'s data engineering. Instead, the 68-brand, 213-line, 477-SKU catalog (410 beauty shades across nine categories plus 67 face-framing accents across five spatial zones: earrings, necklaces, hairwear, eyewear, and bags) steps back into its proper place as a verified reference shelf.

The CIELAB $\Delta E_{76}$ dupe lab keeps its reference swatch cards and comparison tables on `#ffffff` neutral white surfaces so the soft-pink site palette never skews color comparison, while strictly separating comparable items by subcategory (setting sprays match setting sprays; eyeliners match eyeliners). Once someone learns how to blend a cream blush or sheer lip tint, checking owned Vanity matches or regional CN/US official dupes becomes a practical follow-up rather than an opening pitch.

![Programmatic dupe comparison matrix for fwee Pudding Pot showing neutral white cards for reference swatches and CIELAB ΔE76 comparison tables](/images/projects/veylumi-v2/dupes-matrix.webp)
*Reference swatch cards and comparison tables stay on `#ffffff` neutral white backgrounds so the soft-pink top banner never biases color reading.*

Earlier quality-of-life fixes also hold steady: synchronized `StyleDNA` persistence keeps `zh-CN` / `en-US` and `CN ¥` / `US $` switches stable across reloads, all 477 SKUs are searchable in Vanity tracking with category PAO lifetimes (`6M` liquid eye items, `12M` bases/tints, `24M` powders), and users can capture custom off-catalog swatches via 7x7 Canvas sampling (`SwatchEyedropper`).

## Scope boundaries and open V3 work

Two boundaries remain deliberate across the codebase:

- **Web-only static delivery**: Retiring V1's stale native iOS and Android skeletons keeps one Next.js 16 + Vinext codebase exporting all 394 static routes (`390` public URLs in `sitemap.xml`, keeping `/workspace`, `/studio`, and `/admin` `noindex`). Desktop (`1440x900`) and mobile (`390x844`) Playwright end-to-end checks verify the homepage, tutorial matcher, individual lesson pages, Studio 5-zone diagnosis, and `eye-tricky` troubleshooting with zero horizontal overflow or console errors, backed by 78 passing `node --test` unit, SSR, and SEO tests.
- **No fake landmark AI**: Opening [Issue #1](https://github.com/Liyuk/veylumi/issues/1) during the rewrite forced an honest accounting of what remains unfinished for V3. Even after updating [BYOK Vision prompts](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/services/api/server/openai-vision-provider.mjs) for custom endpoints, the zero-upload GitHub Pages site cannot reliably extract skeletal bone landmarks or photorealistic step-by-step try-on previews from a flat browser photo. Until a real vision landmark pipeline can be verified cleanly, explicit user feature toggles beat pretending an algorithm read eyelid folds from pixel averages.

Looking at the arc across releases: V1 felt like a black-box demo rushing to show off everything at once; the first half of V2 read like a product spec written for a product manager and a scraper; only in `v2.5.0` did it start looking like a makeup notebook I would actually open while practicing in front of a mirror.

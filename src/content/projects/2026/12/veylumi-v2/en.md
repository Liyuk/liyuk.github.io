---
title: "Veylumi V2: Feature-Matched Makeup Tutorials, Creator Playlists, and Shade Dupes"
seoTitle: "Veylumi V2: Makeup Tutorials, Creator Playlists & Dupes"
description: "Open-source bilingual makeup coach: 8 zone lessons, 12 creator playlists, local 5-zone color reading, makeup-bag tracking, and 477-SKU dupes."
locale: en
translationStatus: reviewed
translationKey: 2026/12/veylumi-v2
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
status: active
repositoryUrl: https://github.com/Liyuk/veylumi
websiteUrl: https://liyuk.github.io/veylumi/
hero:
  src: /images/projects/veylumi-v2/home-hero.webp
  alt: "Screenshot of the Veylumi V2 homepage leading with makeup tutorials, look guides, quick start, and the shade and dupe catalog, with eye-shape lesson entry points."
  caption: "Veylumi V2 homepage: start with lessons matched to your eye shape and proportions, with no login and no shopping pitch up front."
draft: false
tags: [product, beauty, ai, privacy, seo, static-site]
primaryQuery: "Veylumi makeup tutorials and feature matching"
searchIntent: project
relatedQueries: ["hooded eye makeup tutorial steps", "beauty creator tutorial video playlist", "CIELAB makeup dupe matcher", "browser local skin tone sampling privacy"]
---

[Live Site](https://liyuk.github.io/veylumi/) · [GitHub Repository](https://github.com/Liyuk/veylumi) · [Tutorials Hub](https://liyuk.github.io/veylumi/tutorials) · [V1 Notes](/en/projects/2026/08/veylumi/)

Learning makeup usually stalls on two practical points. First, watching videos leaves everything scattered: you check Cheng Shi'an on Bilibili for base texture, Mao Geping for bone-structure contour, and Jung Saem Mool or PONY on YouTube for thin foundation layers and glossy lips. Your bookmark folder grows, yet once you sit in front of a mirror with a brush, it is hard to recall the exact angle or amount, and generic routines smudge or cake easily on monolids, narrow hooded lids, a longer midface, or cheeks prone to redness. Second, most beauty apps take a selfie, hand back a vague skin-tone label, and immediately push a wall of products to buy while ignoring what is already sitting in your makeup bag.

[Veylumi](https://liyuk.github.io/veylumi/) is an open-source, bilingual (`zh-CN` / `en-US`) makeup learning and shade-matching web app built around those two problems. It supports both `CN ¥` and `US $`, works on desktop and mobile browsers without creating an account, and orders the whole experience in four steps: learn techniques matched to your eye shape and facial proportions first, compare how different everyday looks feel, reuse what you already own in your makeup bag, and check the real shade catalog or dupe matrix only when you are actually missing something.

## Start with zone lessons and creator playlists

The top bar puts [Tutorials](https://liyuk.github.io/veylumi/tutorials) right at the front. The curriculum follows the real order of putting on makeup across 8 structured zone lessons: base prep, concealer placement, brow structure, puffy-eye shaping, clean liner, cheek blush and contour, lip layering, and a 6-minute morning routine. Together they break down 25 concrete moves with explicit amounts, such as shearing half a pump of foundation thin on the back of your hand before tapping it on, or keeping blush placement above the nostril line so small details from videos become repeatable steps.

At the top of the page sits a local feature matcher for eye type (monolid, narrow hooded, puffy lid, double lid), face and midface proportion, brow density, lip profile, and overall contrast level. Picking your own features immediately reorders the 8 lessons and video clips so the areas where you usually get stuck move to the top.

![Veylumi tutorials hub showing local feature calibration pills above ranked makeup lessons and creator collections](/images/projects/veylumi-v2/tutorials-hub.webp)
*Selecting your eye type, midface proportion, and contrast level on the tutorials hub immediately re-ranks all 8 zone lessons and 32 creator demos.*

To save jumping across platforms mid-routine, the hub also gathers a curated playlist of 32 clips from 12 beauty creators across Bilibili, Xiaohongshu, and YouTube: Mao Geping, Cheng Shi'an, Tang Yi, Chun Nan, Shenye Xu, Jung Saem Mool, PONY, Risabae, Dear Peachie, Haley Kim, Lisa Eldridge, and Hung Vanngo. You can filter by platform or creator, and each card shows the exact timestamp, suited eye or face features, and a short takeaway so you jump straight to the move you need instead of scrubbing through a long upload.

Opening any individual lesson, such as [Eye Shaping](https://liyuk.github.io/veylumi/tutorials/eye-shaping), starts with a minimal tool list, measured step-by-step instructions, interactive feature-adaptation diagrams (24 eye and face adjustments across the 8 lessons), and creator clips for that step. Each lesson also includes immediate recovery tips when something goes wrong, totaling 16 beginner rescue moves across the curriculum. For instance, if foundation flakes around the nose, sweep the caked edge clean with a cotton swab dipped in a drop of light lotion, let it settle half-dry, and press back in with residual product on a clean puff instead of packing on another layer. Similar product references stay at the very bottom, with shades already in your makeup bag ranked first, so you can practice every lesson cleanly at zero extra budget.

![Veylumi individual eye shaping lesson detail showing numbered steps, product amounts, and interactive SVG diagrams](/images/projects/veylumi-v2/tutorial-lesson.webp)
*Each lesson puts tools, amounts, eye-and-face placement diagrams, and slip-up fixes first, leaving product references at the bottom.*

## Compare look feel, then match with local five-zone sampling

It is easy to save a makeup photo you like and still feel it looks off on your own face. Veylumi includes 5 everyday look guides (such as [Korean Soft Matte](https://liyuk.github.io/veylumi/looks/korean-soft)) that start by explaining the glow-to-matte contrast, where the visual focus sits, which features suit it best, and matching creator demos before showing an 8-step product list. You can switch between 7 common neckline colors and pair earrings, necklaces, hair accessories, eyewear, and bags across five face-framing zones to judge overall warm-or-cool balance before picking up a brush.

If you want to pair lessons with your own skin tone and redness readings, start at [How It Works](https://liyuk.github.io/veylumi/how-it-works) for natural-light photo tips and 3 built-in sample models with different undertones that let you preview results without uploading your own photo. When you are ready, open [Look Studio](https://liyuk.github.io/veylumi/studio) with a front-facing natural-light photo. The browser samples **five regions locally**: forehead T-zone, cheeks, under-eye triangle, jawline, and lip area. Comparing brightness and redness across those five zones produces specific placement notes, such as keeping under-eye brightener narrow along the tear trough while leaving the lower lash line bare when the under-eye shadow is only slightly darker than the cheek.

Studio results appear in three clear stages:

1. **Five-zone readings and look feel**: see brightness and redness across all five zones, overall contrast tendency, and the visual focus of your chosen style.
2. **Feature-matched lessons and creator videos**: get the top 3 zone lessons and creator demos ranked for your selected eye type, midface proportion, brow and lip profile, and chosen look.
3. **Makeup-bag-first checklist**: see step-by-step items last, with owned shades marked ready to reuse, a toggle between a quick 3-step routine and a full 8-step plan, and an estimate of only the remaining budget if gaps exist.

![Veylumi Look Studio showing local feature buttons and the five-zone CIELAB skin sampling card](/images/projects/veylumi-v2/studio.webp)
*Uploading a portrait in Look Studio computes five-zone hex and lightness readings locally inside the browser before displaying matched lessons and your bag checklist.*

If a step still goes sideways during practice, the quick check-in at the bottom of Look Studio lets you tap what went wrong ("Tricky Eyes", "Base Felt Cakey", or "Ran Too Yellow") and opens a troubleshooting card tailored to your selected features, listing common causes, three corrective hand moves, a timestamped creator rescue clip, and a direct link back to the lesson.

## Makeup bag, expiry tracking, and the CN/US shade catalog

When learning makeup, it is easy to buy near-duplicate shades by accident or keep using an opened product past its shelf life. Inside [Workspace](https://liyuk.github.io/veylumi/workspace), you can log what you already own from all 477 catalog items. For lipsticks or blushes outside the catalog, upload an arm-swatch photo in the browser to sample the color directly and save it as a custom item. Your makeup bag also tracks Period After Opening (PAO) expiry windows by category: 6 months for liquid eye products, 12 months for bases and lip tints, 18 months for solid lipsticks, and 24 months for dry powders, flagging items nearing or past expiration. Both the lesson pages and Look Studio check your bag first.

Once you have practiced the technique and checked your bag, three reference sections cover genuine gaps or local alternatives to shades used by overseas creators:

- **[Verified Shade Catalog](https://liyuk.github.io/veylumi/catalog)**: covers 68 Western, Japanese, Korean, and Chinese brands across 213 product lines and 477 individual SKUs (410 beauty shades across 9 categories plus 67 face-framing accessories across earrings, necklaces, hair accessories, eyewear, and bags). Filter by category, origin, skin type, budget, and CN/US official channels, preview shades right on each card, and open individual product pages with CN and US official pricing (US direct coverage 477/477, CN official flagship coverage 224/477).
- **[CIELAB Shade Lab](https://liyuk.github.io/veylumi/shade-lab)**: finds close matches using CIELAB $\Delta E_{76}$ strictly within the same subcategory (setting sprays compare only against setting sprays, eyeliners only against eyeliners). Side-by-side color panels sit on `#ffffff` neutral white surfaces so the site's light-pink palette never skews color judgment. The browser arm-swatch picker also lives here so you can match your own swatch photo against the catalog.
- **[157 Dupe Comparison Pages](https://liyuk.github.io/veylumi/dupes)**: every one of the 157 beauty lines has a dedicated dupe comparison table (such as [fwee Lip & Cheek Blurry Pudding Pot dupes](https://liyuk.github.io/veylumi/dupes/spu-fwee-pudding-pot)) lining up the original shade, close alternatives, $\Delta E_{76}$ color distance, and CN/US official price differences.

![Programmatic dupe comparison matrix for fwee Pudding Pot showing neutral white cards for reference swatches and CIELAB ΔE76 comparison tables](/images/projects/veylumi-v2/dupes-matrix.webp)
*Reference swatch cards and comparison tables stay on `#ffffff` neutral white backgrounds so the soft-pink site palette does not bias color reading.*

## Privacy and key product choices

**Organize creator videos by zone instead of replacing video platforms.** Watching creators on Bilibili, Xiaohongshu, and YouTube shows brush pressure, speed, and blending better than text ever will. Veylumi indexes their timestamps beside written steps and rescue tips so you can find the right clip mid-routine instead of digging through bookmarks across apps.

**Zero login, zero photo uploads.** Many beauty apps require an account, send face photos to cloud servers, or paste a filter over your face that looks polished on screen without teaching your hands what to do. The online Veylumi site needs no sign-in, and both five-zone skin sampling and arm-swatch color picking run strictly in browser memory. Original photos are never uploaded or written to disk. Only if you explicitly opt into keeping a comparison thumbnail does the browser store a compressed `360px` thumbnail locally, automatically cleared after 72 hours, and the [Privacy page](https://liyuk.github.io/veylumi/privacy) includes one-click wiping for all local records.

**Explicit feature selectors instead of guessing bone structure from one photo.** From a single flat photo in a static web page, software cannot reliably measure eyelid fold depth or midface proportions. Making eye type, facial proportion, brow density, and lip profile direct user controls gives steadier guidance than pretending an algorithm read your bone structure off pixel averages.

## How to use it and current boundaries

The fastest way to try Veylumi is directly at [liyuk.github.io/veylumi](https://liyuk.github.io/veylumi/) on desktop or mobile:

- Start in [Tutorials](https://liyuk.github.io/veylumi/tutorials), set your eye type and proportions, and pick one lesson where you usually get stuck.
- Open [How It Works](https://liyuk.github.io/veylumi/how-it-works) to test the 3 built-in sample models, then try [Look Studio](https://liyuk.github.io/veylumi/studio) with a natural-light photo of your own.
- Log the makeup you already own in [Workspace](https://liyuk.github.io/veylumi/workspace), then use the [Catalog](https://liyuk.github.io/veylumi/catalog) and [Dupes](https://liyuk.github.io/veylumi/dupes) pages only for shades you still need.

If you prefer running the full version locally (requires Node.js 22.13 or newer), clone the [GitHub repository](https://github.com/Liyuk/veylumi) and follow the commands in the [README](https://github.com/Liyuk/veylumi/blob/main/README.md). Local mode also lets you supply your own OpenAI-compatible vision API key to assist with facial-feature observation; the key stays only in the current browser tab and clears when closed, while all recommended shades and video links still resolve strictly from the verified local catalog and curriculum so the model never invents products.

A few boundaries apply before you rely on the readings: browser color sampling is sensitive to lighting, so daytime window light works far better than warm indoor bulbs or strong backlighting; everything on the site is for makeup practice and shade comparison rather than dermatological advice; and official CN/US prices and stock shift over time. True facial landmark detection and realistic step-by-step try-on previews are not part of V2 yet and remain open for discussion in [Issue #1](https://github.com/Liyuk/veylumi/issues/1).

The project is open source at [Liyuk/veylumi](https://github.com/Liyuk/veylumi). If you are learning makeup, open the site and try a lesson; if you spot outdated shade info, want a product added, or have a great creator tutorial to suggest, issues and pull requests on GitHub are welcome.

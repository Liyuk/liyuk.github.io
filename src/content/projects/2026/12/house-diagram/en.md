---
title: "house-diagram: Capability House Compiler and Standalone SVG Linter"
seoTitle: "house-diagram: Capability House & SVG Linter"
description: "Compiles capability-house YAML specs into self-contained desktop and 375px mobile SVGs plus canonical Mermaid, paired with a browserless SVG linter for CJK overflow, collisions, CSS typos, and mobile legibility."
primaryQuery: "capability house diagram svg linter"
searchIntent: project
relatedQueries: ["svg text overflow linter", "cjk svg diagram layout", "mobile responsive svg diagram", "architecture capability map dsl"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/house-diagram
websiteUrl: https://liyuk.github.io/house-diagram/
highlight: "Open source · YAML compiler & SVG linter"
hero:
  src: /images/projects/house-diagram/hero.webp
  alt: "house-diagram v2.0.0 split-pane playground compiling the Global Multi-Domain Commerce OS YAML spec on the left into a 1440px high-density capability house poster on the right with zero lint errors"
  caption: "The zero-server playground (v2.0.0): declarative YAML on the left, live compiled 1440px high-density capability-house poster with lint and bilingual parity checks on the right."
draft: false
tags: [open-source, typescript, systems-design, developer-experience, ai]
translationKey: 2026/12/house-diagram
---

When an LLM generates an architecture SVG directly, the output often looks neat at first glance, then breaks in four specific ways once you render it inside a blog or docs site. First, mixed CJK text and punctuation spill past card borders: width estimators frequently treat East Asian Ambiguous-Width symbols such as `—`, `→`, `□`, and `「」` as Latin glyphs at `0.55em` instead of their actual `~0.98em` advance, so the trailing characters clip outside the right edge. Second, a hand-edited or generated CSS class typo such as `class="node-name-name"` triggers no browser error, yet silently drops `text-anchor: middle`. Text anchored at `x + width / 2` suddenly starts painting left-aligned from the center line and collides with the card boundary. Third, many SVGs drop a Google Fonts `@import` rule inside `<defs><style>`. That works when SVG is inlined into HTML, then breaks once a site embeds the file through an `<img>` element, because browsers block external network fetches inside image contexts and fall back to unmeasured local fonts that wrap into neighboring boxes. Fourth, and easiest to miss on a desktop monitor, a `960px` to `1440px` wide poster scaled onto a `375px` phone screen shrinks `9px` to `11px` labels down to roughly `2.6px` to `3.5px`, making the text unreadable.

I ran into the structural side of this when drawing "capability house" diagrams in [Keeping Differences at the Configuration Layer](/en/writing/2026/08/configuration-driven-multi-domain-platform/): a roof stating the design goal and tension, horizontal layers grouping capabilities underneath, and an invariant strip along the bottom. Mermaid and D2 can wire arbitrary boxes, yet neither stops a roof from repeating a blank `"System Architecture"` title, stops an author from padding empty side rails with dummy blocks for symmetry, or catches Chinese and English diagrams drifting out of sync across revisions. I built [house-diagram](https://github.com/Liyuk/house-diagram) (`v2.0.0`, MIT) alongside a static [browser playground](https://liyuk.github.io/house-diagram/) to handle both halves: it compiles declarative YAML or JSON specs into deterministic desktop posters (`1080px` standard or `v2.0.0` `1440px` high-density poster mode), `375px` mobile reflow SVGs, and canonical Mermaid `flowchart TB`, and pairs that compiler with a standalone browserless SVG linter that catches overflow, collisions, and mobile legibility failures on any external SVG and rescues broken diagrams back into editable specs.

## Why hand-tuned glyph tables beat launching Chromium at compile time

The most accurate way to measure SVG text boxes is to launch headless Chromium during compilation and read `text.getBBox()` directly from the DOM, the route `eraser-diagrams` takes. Real engine metrics are exact, but two constraints rule that out here: CI and local CLI runs would carry a ~300 MB browser binary, and a static GitHub Pages playground has no server where a headless browser could run.

Because `src/dsl/`, `src/compiler/`, and `src/linter/` avoid Node filesystem and process APIs, the Node 24 CLI and the browser playground execute the exact same pure TypeScript code. Rather than asking authors or models to compute `x` and `y` coordinates, the compiler validates semantics first (rejecting title-echoing roofs and empty side rails), then lays out the roof, optional non-empty side rails, responsibility layers, and bottom invariant bar in sequence. Within each layer, every card wraps its text first, expands to match the tallest sibling in the row, and only then emits SVG geometry.

All text measurement comes from calibrated Unicode width tables, adjusted after several concrete rendering failures:

- **Separating narrow/wide Latin, fullwidth CJK, and East Asian Ambiguous-Width symbols.** Fullwidth CJK characters are priced at `>= 1.02em`, while `UAX #11` Ambiguous-Width glyphs (`—`, `→`, `□`, `「」`, `·`) are priced near `0.98em` rather than Latin `0.55em`, keeping mixed lines inside card margins.
- **Raising bold safety factors and matching monospace shorthand for Linux headless rendering.** Cards that fit comfortably on macOS overflowed in early Linux Chromium screenshots because `DejaVu Sans` bold is noticeably wider than macOS `SF Pro`, and shorthand `'mono'` identifiers previously bypassed monospace checks. I fixed `mono` font detection and raised the bold safety multiplier to `>= 1.14x` in `text-metrics.ts` and `layout.ts`.
- **Layer-wide bullet consistency and widow prevention.** Mixing `·` compact phrases in one card with `•` bullets in the card next to it breaks visual rhythm, so the compiler picks one marker style per layer. `wrapParagraphTokens` also rejects single-character CJK widows (`CJK_ORPHAN_LINE`) on the final line, breaking one word earlier instead.

In `v2.0.0`, the layout engine adds an opt-in **`density: poster` (`1440px`) high-density poster mode** while preserving 100% backwards compatibility with all `v1.x` `standard` (`1080px`, `3–5` layers × `2–5` modules) specs. Poster specs expand bounds to `3–8` layers × `2–8` modules per layer and introduce architectural review primitives: a `roof.metrics` KPI badge bar, sectioned side rails (`rail.sections`), layer sub-domain `groups` (`1–4` modules each, e.g. splitting a policy control plane into Commercial Policy and Fraud & Compliance), module semantic `tone`s (`info | warn | ok | accent`), tech `pills`, bottom-pinned `meta` telemetry strips, split-stem inter-layer `flowLabel` connectors that never cross card borders, and `bottomBar.pillars` structural pillars—paired with nested `subgraph G_<id>` groups and labeled layer edges in Mermaid output.

Keeping compilation browserless does not mean skipping real browser checks. The test suite runs **29** `node --test` unit, compiler, and CLI tests covering DSL parsing, poster group parity, lint rules, and SVG-to-YAML extraction. On top of that, `npm run verify:bbox` compiles all seven built-in presets (`global-commerce-os`, `production-ai-agent-platform`, `multi-domain-commerce`, `ai-gateway`, `comment-101`, `seo-geo-loop`, `incentive-ledger`) across Chinese, English, Desktop (`1440px` / `1080px`), and Mobile `375px` (**28** SVGs total) inside headless Chromium, checking DOM `text.getBBox()` for zero overflow, zero box or line collisions, non-colliding flow connectors, zero CJK widows, consistent layer markers, and centered module badges, while cross-browser checks verify `<img src="data:image/svg+xml...">` and playground rendering in Chromium, WebKit, and Firefox.

Two other compiler constraints follow the same real-browser rule. First, `@import` and remote `@font-face` rules are banned: compiled SVGs emit system font stacks via both inline `font-family="..."` attributes and `<style>` rules so `<img>` embeds match standalone views, and the linter flags external font imports as `IMG_EXTERNAL_FONT_IMPORT`. Second, desktop and `--mobile` outputs are generated separately instead of relying on CSS scaling. A `1080px` or `1440px` poster shrinks `11px` card labels to `~2.6px–3.47px` at `375px`, so `lintSvg` checks `effectivePx = fontSize * (375 / viewBoxWidth)` (`< 7px` error, `< 9.5px` warning), while `compile --mobile` and `--responsive` collapse rails, sub-domain groups, roof metrics, and pillars into a dedicated `375px` vertical reflow kept at `>= 10.5px`.

## Dissecting a broken AI SVG: 23 errors, 11 rules, and recovery to YAML

The repository includes `examples/broken-ai-sample.svg`, a fixture combining typical LLM SVG mistakes. Running `house-diagram lint` against it catches **23 errors and 2 warnings** across **11 rule codes**. Beyond external font imports (`IMG_EXTERNAL_FONT_IMPORT`) and CSS typos (`CSS_SELECTOR_TYPO` paired with `CSS_UNUSED_SELECTOR`), several geometric and contrast bugs are easy to miss by eye:

- **Broken references and collapsed lines:** Gradients or clip paths pointing to missing IDs (`UNDEFINED_URL_REF`), card text spilling past borders (`TEXT_OVERFLOW_CARD`), and miscalculated `<tspan>` `dy` offsets that stack lines on top of each other (`TSPAN_LINE_COLLAPSE`).
- **Overlapping boxes and text:** Adjacent rectangles colliding (`BOX_OVERLAP`) and labels crossing module boundaries (`TEXT_OVERLAP`).
- **Composited contrast and mobile collapse:** Alpha-composited WCAG contrast failures between foreground text and translucent card backgrounds (`LOW_CONTRAST`), plus `9px` notes on a `960×540` canvas shrinking to `3.52px` on a `375px` viewport (`MOBILE_FONT_TOO_SMALL`, `MOBILE_FONT_SUBOPTIMAL`).

![house-diagram Broken AI SVG vs Clean comparison showing red bounding-box overlays on 23 errors on the left, clean compiled 1440px Global Commerce OS poster on the right, and repair hint above](/images/projects/house-diagram/linter-comparison.webp)

*The "Broken AI SVG vs Clean" view in the playground: highlighting all 23 issues on the canvas would bury the labels under red boxes, so overlays stick to overflow, collision, and contrast errors while mobile-font warnings sit in clickable diagnostic cards below.*

Editing raw `x`, `y`, `width`, and `<tspan>` coordinates in a broken SVG usually makes the layout worse. `house-diagram repair` (or the **Convert Broken SVG → Clean House Spec** action in the playground) runs `extractHouseSpecFromSvg` over `<rect>` bounds to cluster roof, layers, side rails, and bottom bar by vertical band, then collects contained `<text>` and `<tspan>` nodes into card titles and items, preserving mixed strings such as `同步→校验—归档与恢复「全链路」`. When the source roof carries a blank `"System Architecture"` label, the extractor inserts `[ADD TENSION]` so the author writes down the real trade-off, then produces a `.house.yaml` spec that recompiles at `0 errors, 0 warnings`.

All seven built-in presets include matching Chinese and English specs verified with `house-diagram compare` for one-to-one density, layer, sub-domain group, module, pill, and rail ID parity. English wrapping naturally adds more line breaks than Chinese, so each locale computes its own row heights while `compare` prevents one language from quietly dropping or adding a module or group.

![house-diagram Mobile 375px reflow preview compiling Production AI Coding and Research Agent Platform in blueprint-slate inside a phone bezel at 1.00x scale and 10.5px minimum typography with zero errors](/images/projects/house-diagram/mobile-preview.webp)

*In `Mobile 375px` mode, the `.phone-bezel` preview displays the vertical reflow at `1.00x` scale with a `10.5px` minimum effective font size, keeping every card legible without pinch-zooming.*

## Where existing diagram tools fall short on these constraints

Before building this compiler, I checked existing diagramming tools and linters against the combined constraints of capability-house semantics, SVG visual linting, and mobile legibility:

| Tool | Where it fits better | Concrete constraint on SVG, CJK, and mobile |
| --- | --- | --- |
| **`bybit-exchange/svg-diagram`** | Agent skill using fixed template coordinates for single SVGs | No declarative compiler (LLMs still calculate pixel boxes); does not check box-over-box overlap; joins multi-line `<tspan>` elements into one width check; underestimates East Asian Ambiguous-Width symbols by ~42%; no `375px` mobile font gate |
| **Mermaid** | Sequence diagrams, flowcharts, and state machines in docs | `flowchart TB` and `block-beta` cannot reject title-echoing roofs, omit empty side rails, or align equal-height grids; dense graphs shrink into tiny text without SVG collision or overflow checks |
| **D2** | General graph routing with TALA and ELK layouts | `d2 validate` checks syntax and globs rather than post-render SVG overflow, CJK widths, or mobile font sizes; browser WASM bundle weighs ~8 MB and has no capability-house grammar |
| **Eraser / `eraser-diagrams`** | Cloud infra diagrams with vendor icons and PNG/HTML export | Cloud SaaS sends prompts and repos externally; the OSS renderer depends on local Chromium font measurement and provides no lightweight standalone SVG linter for static sites or CI |

As for `SVGO`, it handles XML and path minification while explicitly leaving layout and semantic checks out of scope. `Excalidraw` and `Napkin AI` are great for brainstorming or slide sketches, but hand-placed canvas coordinates do not yield clean Git diffs or bilingual structural parity checks in CI.

## Wiring it into a docs repo or AI agent

If you want to inspect the compiler or test an SVG directly in the browser, open the static playground at `https://liyuk.github.io/house-diagram/`. Everything runs locally in your browser: switch among the seven presets (including two `1440px` high-density posters), toggle `EN / ZH`, compare `Poster 1440px / Desktop 1080px` and `Mobile 375px`, switch zoom (`Fit Width`, `Fit Page`, `100%`), or paste any SVG into the Standalone SVG Linter tab.

To run checks and builds in a local docs repository (Node `22.18+` or Node 24) or wire the workflow into a coding agent:

```bash
# Install globally, or run with npx house-diagram
npm install -g house-diagram

# Scaffold a built-in capability house spec (including 1440px poster presets) and validate strictly
house-diagram init architecture.house.yaml --example global-commerce-os
house-diagram check architecture.house.yaml --strict

# Compile desktop SVG (1080px standard or 1440px poster) + 375px mobile reflow + Mermaid + strict lint
house-diagram compile architecture.house.yaml \
  -o out/architecture.svg \
  --responsive \
  --mermaid out/architecture.mmd \
  --lint \
  --strict

# Lint any standalone SVG (LLM-generated or hand-edited) with JSON repair hints
house-diagram lint examples/broken-ai-sample.svg --json

# Rescue a broken AI SVG into editable House YAML and compile a 0-error SVG
house-diagram repair examples/broken-ai-sample.svg \
  -o out/repaired.house.yaml \
  --compile out/repaired.svg \
  --responsive \
  --json

# Verify bilingual zh / en structural parity
house-diagram compare examples/global-commerce-os.zh.house.yaml examples/global-commerce-os.house.yaml

# Install as a portable agent skill for Claude Code, Cursor, or Codex
npx skills add Liyuk/house-diagram
```

Once wired as an agent skill, the model writes `.house.yaml` and runs `compile --lint --strict` instead of guessing SVG coordinates, or runs `lint` and `repair` whenever it has to inspect a raw SVG. When publishing to the web, pair the desktop poster and `--mobile` variant inside `<picture>` using `<source media="(max-width: 640px)">` so desktop readers get the full overview and phone readers get stacked `>= 10.5px` cards.

Staying light enough for terminal runs and a static web page leaves a few deliberate limits and non-goals:

- The pure TypeScript XML/CSS parser supports standard `<svg>`, `<rect>`, `<circle>`, `<ellipse>`, `<line>`, `<path>`, `<text>`, `<tspan>`, `<g transform>`, `<defs>`, `<clipPath>`, and class, ID, or descendant rules. It does not expand `<use>` shadow trees or evaluate `:nth-child` selectors and `<textPath>` curves.
- Glyph width estimation relies on calibrated Unicode tables rather than loading arbitrary font files via HarfBuzz, so exotic display fonts outside standard sans and CJK stacks can still vary slightly from estimates.
- Running default `lint` on a standalone `1080px` or `1440px` desktop poster still raises the `375px` mobile legibility warning (`~2.6px–3.47px` effective small labels). That gate is intentional so authors pair it with `--mobile` via `<picture>` or pass `--viewport desktop` explicitly.
- **Not for sequence diagrams, call graphs, state machines, or freehand whiteboards:** Capability houses flatten causal order into ownership layers, so forcing execution steps into them only obscures flow. Use **Mermaid**, **D2**, or **PlantUML** for sequences and state machines, **LikeC4** or **Structurizr** for live codebase-to-C4 topologies, and **Excalidraw** for whiteboarding. And if an essay is not actually arguing a structural boundary, plain prose without a diagram is better than forcing a box layout onto it.

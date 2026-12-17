---
title: "house-diagram: Goal-Driven Capability House Compiler and SVG Linter"
seoTitle: "house-diagram: Capability House & SVG Linter"
description: "Compiles capability-house YAML specs into self-contained desktop and 375px mobile SVGs plus canonical Mermaid, paired with a zero-browser SVG linter for CJK overflow, collisions, CSS typos, and mobile legibility."
primaryQuery: "capability house diagram svg linter"
searchIntent: project
relatedQueries: ["svg text overflow linter", "cjk svg diagram layout", "mobile responsive svg diagram", "architecture capability map dsl"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/house-diagram
hero:
  src: /images/projects/house-diagram/hero.webp
  alt: "house-diagram split-pane playground compiling the Multi-Domain Commerce YAML spec on the left into a 1080px capability house SVG on the right with zero lint errors"
  caption: "The zero-server playground (v1.3.0): declarative YAML on the left, live compiled capability-house SVG with lint and bilingual parity checks on the right."
draft: true
tags: [open-source, typescript, systems-design, developer-experience, ai]
translationKey: 2026/12/house-diagram
---

Diagramming tools tend to fail at opposite ends when you write architecture docs and technical essays. When I introduced the "capability house" layout in [Letting Differences Stop at the Configuration Layer](/en/writing/2026/08/configuration-driven-multi-domain-platform/) (a roof stating the design goal and tension, responsibility layers with module classifications underneath, and an invariant bar along the bottom), Mermaid and D2 routed arbitrary boxes well enough, yet nothing stopped the roof from echoing a blank title like "System Architecture," nothing dropped empty side rails instead of padding them for symmetry, and nothing kept Chinese and English versions structurally aligned. Switching to hand-authored or LLM-generated SVG posters fixes the layout control, only to let quieter defects slip through: mixed CJK strings with `—`, `→`, `□`, or `「」` spilling past card borders, CSS typos like `class="node-name-name"` silently breaking `text-anchor: middle`, Google Fonts `@import` rules blocked inside `<img>`, and `960px` desktop diagrams shrinking to unreadable `3.5px` text on a `375px` phone screen.

I built [house-diagram](https://github.com/Liyuk/house-diagram) (`v1.3.0`, MIT) alongside a [zero-server static playground](https://liyuk.github.io/house-diagram/) to close both halves of that gap. It compiles declarative capability-house YAML or JSON into self-contained desktop posters, `375px` mobile reflow SVGs, and canonical Mermaid `flowchart TB` sources, and ships a standalone, browserless visual SVG linter that catches overflow, collisions, and mobile legibility failures on any SVG and rescues broken diagrams back into editable specs.

## Architecture and design decisions

The codebase keeps semantic validation, deterministic box layout, dual-target emission, and geometry auditing separate. Because `src/dsl/`, `src/compiler/`, and `src/linter/` use zero Node built-ins, the Node 24 CLI and the browser playground execute the exact same code:

```mermaid
flowchart TB
  SPEC["YAML / JSON House Spec"] --> VAL["Semantic Validator & Parity Check"]
  VAL --> LAYOUT["CJK + Ambiguous-Width Layout Engine"]
  LAYOUT --> SVG_D["Desktop Poster SVG (1080px, img-safe)"]
  LAYOUT --> SVG_M["Mobile Reflow SVG (375px, >=10.5px)"]
  VAL --> MMD["Canonical Mermaid flowchart TB"]
  EXT_SVG["Any External or Hand-Edited SVG"] --> LINT["Standalone Visual SVG Linter"]
  EXT_SVG --> REPAIR["extractHouseSpecFromSvg / CLI repair"]
  REPAIR --> SPEC
  SVG_D --> LINT
  SVG_M --> LINT
  SPEC -.-> LINT
  LINT --> REPORT["JSON Diagnostics + Repair Hints"]
```

Three design choices could reasonably have gone another way, and each was settled by a hard operational constraint:

**Pure TypeScript glyph-width tables over headless Chromium measurement.** Running Chromium via Playwright or Puppeteer (the route `eraser-diagrams` takes) gives exact font bounding boxes, at the cost of a ~300 MB browser binary in CI and zero chance of running inside a static GitHub Pages playground. Instead, `house-diagram` uses calibrated per-character Unicode metrics: separate widths for narrow and wide Latin characters, fullwidth CJK (`>= 1.02em`), and East Asian Ambiguous-Width symbols (`—`, `→`, `□`, `「」`, `·`) priced near `0.98em` rather than Latin `0.55em`. After checking early Linux Chrome screenshots where `DejaVu Sans` bold rendered wider than macOS `SF Pro`, I bumped bold safety factors to `>= 1.14x` in `text-metrics.ts` and `layout.ts`, unified `·` compact items versus `•` bullets at the layer level so sibling cards stay visually consistent, and blocked single-character CJK widows (`CJK_ORPHAN_LINE`) on wrapped final lines in `wrapParagraphTokens`.

**Self-contained system font stacks over `@import` external fonts.** Generated SVGs often embed Google Fonts `@import` rules inside `<defs><style>`. That renders fine when SVG is inlined in HTML, then silently fails inside `<img>` tags because browsers block external network fetches in image contexts, falling back to unmeasured local fonts. `house-diagram` emits zero external imports, writes inline `font-family="..."` attributes alongside `<style>` rules, and fails `@import` or remote `@font-face` declarations as `IMG_EXTERNAL_FONT_IMPORT` in the standalone linter.

**Dual desktop and `--mobile` output over shrinking a wide poster.** No CSS tweak makes a four-column `1080px` architecture diagram readable on a `375px` phone when `11px` card labels scale down to `~3.47px`. By default, `lintSvg` checks `effectivePx = fontSize * (375 / viewBoxWidth)` (`< 7px` error, `< 9.5px` warning), while `compile --mobile` or `--responsive` emits a dedicated `375px` vertical reflow that moves side rails into top and bottom bands and stacks modules in a single column with typography at `>= 10.5px`.

## Linting, one-click repair, and mobile reflow

Running `house-diagram lint` against `examples/broken-ai-sample.svg`, a fixture combining common AI-generated SVG defects, catches **23 errors and 2 warnings** across **11 rule codes**: external font imports (`IMG_EXTERNAL_FONT_IMPORT`), missing gradient or clip targets (`UNDEFINED_URL_REF`), CSS class typos (`CSS_SELECTOR_TYPO`) and unused rules (`CSS_UNUSED_SELECTOR`), card text overflow (`TEXT_OVERFLOW_CARD`), collapsed multi-line `<tspan>` spacing (`TSPAN_LINE_COLLAPSE`), box collisions (`BOX_OVERLAP`), overlapping text (`TEXT_OVERLAP`), alpha-composited WCAG contrast failures (`LOW_CONTRAST`), and miniature mobile typography (`MOBILE_FONT_TOO_SMALL`, `MOBILE_FONT_SUBOPTIMAL`) where a `9px` caption on a `960×540` canvas shrinks to `3.52px` at `375px`.

![house-diagram Broken AI SVG vs Clean comparison showing red bounding-box overlays on 23 errors on the left, clean compiled House Diagram on the right, and an IMG_EXTERNAL_FONT_IMPORT fix hint below](/images/projects/house-diagram/linter-comparison.webp)

*The "Broken AI SVG vs Clean" tab: persistent overlays highlight overflow, collision, and contrast failures while tucking mobile-font hints under diagnostic cards so the canvas remains readable.*

Rather than hand-fixing coordinates in a broken SVG, `house-diagram repair` (or the **Convert Broken SVG → Clean House Spec** button in the playground) runs `extractHouseSpecFromSvg` across `<rect>`, `<text>`, `<tspan>`, font sizes, and side rails. It recovers the title, subtitle, mixed CJK and Ambiguous-Width strings (such as `同步→校验—归档与恢复「全链路」`), card groupings, and bottom invariant. When a raw diagram has a generic `"System Architecture"` roof, the extractor flags it with `[ADD TENSION]` so the author remembers to state the architectural trade-off, and outputs valid `.house.yaml` that compiles cleanly at `0 errors, 0 warnings`.

All five built-in presets (`multi-domain-commerce`, `ai-gateway`, `comment-101`, `seo-geo-loop`, `incentive-ledger`) ship with matching Chinese and English specs verified for structural parity via `house-diagram compare`. The **25** `node --test` unit and round-trip tests pass, and `npm run verify:bbox` compiles all **20** SVGs (5 presets × EN/ZH × Desktop `1080px` / Mobile `375px`) inside headless Chromium to verify `text.getBBox()` against zero overflows, zero box or line collisions, zero CJK orphan lines, consistent layer item styles, and centered module badges, alongside live DOM and `<img>` data-URI checks in Chromium, WebKit, and Firefox.

![house-diagram Mobile 375px reflow preview compiling AI Gateway and Quota Router in blueprint-slate inside a phone bezel at 1.00x scale and 10.5px minimum typography with zero errors](/images/projects/house-diagram/mobile-preview.webp)

*In `Mobile 375px` mode, the `.phone-bezel` wrapper renders the vertical reflow at `1.00x` scale with a `10.5px` minimum effective font size.*

## How to use it

To try it in 30 seconds without installing anything, open the static playground at `https://liyuk.github.io/house-diagram/`. It runs locally in your browser: switch among the five presets, toggle `EN / ZH`, compare `Desktop 1080px` and `Mobile 375px`, switch zoom (`Fit Width`, `Fit Page`, `100%`), or paste any SVG into the Standalone SVG Linter tab.

For local CLI workflows (Node `22.18+` or Node 24) and AI coding-agent integration:

```bash
# Install globally, or run with npx house-diagram
npm install -g house-diagram

# Scaffold a built-in capability house spec and validate semantics strictly
house-diagram init architecture.house.yaml --example ai-gateway
house-diagram check architecture.house.yaml --strict

# Compile desktop 1080px poster + 375px mobile reflow + Mermaid + post-compile lint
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
house-diagram compare examples/ai-gateway.zh.house.yaml examples/ai-gateway.house.yaml

# Install as a portable agent skill for Claude Code, Cursor, or Codex
npx skills add Liyuk/house-diagram
```

## How it compares with existing tools

Before building this, I checked the main diagram compilers, linters, and whiteboards against the two constraints of capability-house grammar and standalone SVG linting:

| Tool | Where it fits better | Concrete constraint that eliminated it here |
| --- | --- | --- |
| **`bybit-exchange/svg-diagram`** | Agent skill for hand-placed coordinates in one fixed house style | No declarative compiler (LLMs still compute pixel coordinates); box-over-box collisions go unchecked; concatenates `<tspan>` lines into one string; estimates East Asian Ambiguous-Width symbols as Latin (~42% under-estimation); no `375px` mobile legibility check |
| **Mermaid** | Sequence diagrams, flowcharts, and state machines in Markdown | `flowchart TB` and `block-beta` cannot reject title-echoing roofs, drop empty side rails, align equal-height card grids, or lint SVG pixel collisions; dense graphs shrink into tiny text |
| **D2** | General graph routing with TALA and ELK layouts | `d2 validate` checks syntax and globs, not post-render SVG overflow, CJK widths, or mobile effective font sizes; browser WASM bundle weighs ~8 MB, with no capability-house grammar |
| **LikeC4** | Typed C4 Architecture-as-Code with multi-view drill-down | Centers on C4 elements and relationships with a Vite/React runtime rather than single-article capability posters and standalone SVG linting |
| **Eraser / `eraser-diagrams`** | Cloud infra diagrams with icon catalogs and collaborative docs | Cloud SaaS uploads prompts and repos externally; the OSS renderer requires a local Chromium runtime and does not provide a standalone SVG visual linter |

Tools like `SVGO` only minify XML and paths (and explicitly reject layout/semantic checks), while `Excalidraw` and `Napkin AI` work well for fast sketching or slide visuals where manual canvas placement does not need diffable specs, bilingual parity, or automated lint gates.

## Scope boundaries and known limitations

`house-diagram` is at `v1.3.0` (MIT), and staying browserless leaves three clear technical limits:

- The pure TypeScript XML/CSS parser supports standard `<svg>`, `<rect>`, `<circle>`, `<ellipse>`, `<line>`, `<path>`, `<text>`, `<tspan>`, `<g transform>`, `<defs>`, `<clipPath>`, and class, ID, or descendant rules. It does not expand `<use>` shadow trees or evaluate `:nth-child` selectors and `<textPath>` curves.
- Glyph width estimation uses calibrated Unicode tables rather than loading platform font files via HarfBuzz; unusually wide display fonts outside standard sans and CJK stacks can still vary slightly from estimates.
- Inspecting a compiled `1080px` desktop poster alone still fails the default `375px` mobile check (`~3.47px` effective small labels). That is intentional so authors pair desktop SVGs with `--mobile` variants via `<picture>` or pass `--viewport desktop` explicitly.

Where not to use `house-diagram` is equally straightforward:

- **Sequence, dependency, decision, or state-machine diagrams:** Use **Mermaid**, **D2**, or **PlantUML**. Capability houses flatten causality into ownership layers and hide execution order.
- **Live codebase-to-C4 or cloud infrastructure topology:** Use **LikeC4**, **Structurizr**, **Diagrams**, or **Eraser**.
- **Freehand whiteboarding or non-technical illustrations:** Use **Excalidraw**, **Whimsical**, or **Napkin AI**.
- **Enterprise portfolio heatmaps across 40+ CMDB capabilities, or prose essays without a structural boundary argument:** Use dedicated EA tooling for the first, and plain prose for the second.

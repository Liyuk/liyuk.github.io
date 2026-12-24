---
name: 沉默土豆的烹饪指南 / Silent Potato’s Cookbook
description: Quiet editorial publication and independent engineering workspace built on an ink-and-paper palette, deep forest green accent, display serif headlines, and thread-and-node reading-path motifs.
colors:
  paper: "#f8f9f8"
  paper-strong: "#f2f2f1"
  paper-deep: "#e8e8e6"
  ink: "#1b211e"
  body: "#262c29"
  muted: "#5b605d"
  faint: "#8b908d"
  line: "#e4e5e3"
  line-strong: "#cfd1ce"
  accent: "#0f7b5f"
  accent-strong: "#0a5f49"
  accent-soft: "#e3f1ec"
  band: "#edf4f0"
  band-line: "#d5e5dc"
  cadence-0: "#e1e8e4"
  cadence-1: "#b5dccb"
  cadence-2: "#6fbf9f"
  cadence-3: "#2f9a76"
  cadence-4: "#0f7b5f"
  paper-dark: "#121614"
  paper-strong-dark: "#1a1f1c"
  paper-deep-dark: "#232a26"
  ink-dark: "#e4e8e5"
  body-dark: "#d2d8d4"
  muted-dark: "#a0a8a3"
  faint-dark: "#7b827e"
  line-dark: "#262d29"
  line-strong-dark: "#353d38"
  accent-dark: "#34c79a"
  accent-strong-dark: "#5fd8b1"
  accent-soft-dark: "#12382c"
  band-dark: "#13211b"
  band-line-dark: "#22352c"
typography:
  display:
    fontFamily: "\"Iowan Old Style\", \"Source Han Serif SC\", \"Noto Serif SC\", \"Songti SC\", \"STSong\", Georgia, serif"
    fontSize: "clamp(2.75rem, 6vw, 5.25rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "\"Iowan Old Style\", \"Source Han Serif SC\", \"Noto Serif SC\", \"Songti SC\", \"STSong\", Georgia, serif"
    fontSize: "clamp(2.25rem, 4.6vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans SC\", \"Segoe UI\", \"Microsoft YaHei\", sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.005em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans SC\", \"Segoe UI\", \"Microsoft YaHei\", sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "\"SF Mono\", ui-monospace, Menlo, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  sm: "6px"
  md: "10px"
  pill: "999px"
spacing:
  shell-max: "1180px"
  wide-max: "1280px"
  article-max: "860px"
  prose-measure: "36em"
  control-size: "2.75rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 1.15rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 1.15rem"
  chip-tag:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "0 0.6rem"
  card-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1.25rem 1.5rem 1rem"
  callout-aside:
    backgroundColor: "{colors.paper-strong}"
    textColor: "{colors.body}"
    rounded: "{rounded.sm}"
    padding: "0.95rem 1.15rem"
  chat-launcher:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0.35rem 0.8rem"
---

# Design System: 沉默土豆的烹饪指南 / Silent Potato’s Cookbook

## Overview

**Creative North Star: "The Editorial Reading Room"**

The site is designed as a quiet, print-influenced bilingual reading room built on warm off-white paper, deep charcoal-green ink, and a disciplined thread-and-node structural motif (`--thread-w: 1.25px`, `--node-size: 7px` in `src/styles/tokens.css:44-45`). Headlines use a display serif (`--display`) to establish an editorial publication voice, while navigation, UI controls, metadata, and running prose stay in system sans-serif (`--sans`) and tabular monospace (`--mono`) for cross-script CJK/Latin legibility.

Over recent feature iterations, multiple auxiliary surfaces—home hero reading-path drawer, section callouts, expanded column chapter cards, dual archive toolbars, inline callout blocks, post-prose action stacks, and a fixed floating AI assistant pill—have accumulated on top of this quiet foundation. This document records the **current implemented design system** directly from `src/styles/tokens.css`, `src/styles/global.css`, and `src/components/*.astro`, including observed drift and inconsistencies.

**Key Characteristics:**
- **Paper-and-ink tonal base:** Neutral surfaces carry a subtle cool-green tint (`#f8f9f8` light / `#121614` dark) paired with a single primary emerald accent (`#0f7b5f` light / `#34c79a` dark).
- **Hairline structural separation:** Sections and list rows rely on `1px` `--line` / `--line-strong` rules rather than drop shadows.
- **Thread-and-node continuity:** Thin `1.25px` lines and `7px` hollow/filled nodes encode reading paths, read state, TOC progress, and paper versions.
- **Zero-CDN system font stack:** Relies on local OS serif, sans-serif, and monospace stacks without webfont network requests.

## Colors

A restrained monochromatic paper-and-charcoal palette with a single botanical-emerald accent (`--accent`) and five-step cadence greens (`--cad-0`..`--cad-4`) for the writing output grid.

### Primary & Surface Roles (Light / Dark)
- **Paper Base** (`--paper`: `#f8f9f8` light / `#121614` dark, `tokens.css:3,51,76`): Primary page canvas and sticky header background.
- **Paper Strong** (`--paper-strong`: `#f2f2f1` light / `#1a1f1c` dark, `tokens.css:4,52,77`): Recessed surface for code blocks, callouts (`TakeawaysCard`, `.paper-abstract`), collapsed tip cards, and secondary control hover backgrounds.
- **Paper Deep** (`--paper-deep`: `#e8e8e6` light / `#232a26` dark, `tokens.css:5,53,78`): Avatar/monogram fill and deeper surface step.
- **Ink** (`--ink`: `#1b211e` light / `#e4e8e5` dark, `tokens.css:6,54,79`): Headings (`h1`–`h4`), primary links, active filter pills, and primary text in UI controls.
- **Body** (`--body`: `#262c29` light / `#d2d8d4` dark, `tokens.css:7,55,80`): Running prose (`tokens.css:7` notes it sits one step softer than headings).
- **Muted** (`--muted`: `#5b605d` light / `#a0a8a3` dark, `tokens.css:8,56,81`): Secondary descriptions, inactive nav items, dates, and meta labels.
- **Faint** (`--faint`: `#8b908d` light / `#7b827e` dark, `tokens.css:9,57,82`): Purely decorative separators (`i` slash in language switch), list markers, and non-essential cues.
- **Line & Line Strong** (`--line`: `#e4e5e3` / `#262d29`; `--line-strong`: `#cfd1ce` / `#353d38`, `tokens.css:10-11,58-59,83-84`): `1px` dividers, card borders, and input borders.
- **Accent** (`--accent`: `#0f7b5f` light / `#34c79a` dark, `tokens.css:12,60,85`): Primary buttons, active navigation underline, inline prose links, filled thread nodes, and the floating `SiteChat` launcher.
- **Accent Strong** (`--accent-strong`: `#0a5f49` light / `#5fd8b1` dark, `tokens.css:13,61,86`): Hover states for primary buttons/links and high-contrast eyebrow labels inside tinted callouts.
- **Accent Soft** (`--accent-soft`: `#e3f1ec` light / `#12382c` dark, `tokens.css:14,62,87`): Text selection highlight, active TOC node halo, project highlight badge, user chat bubble fill, and Mermaid node fill.
- **Hero Band & Band Line** (`--band`: `#edf4f0` / `#13211b`; `--band-line`: `#d5e5dc` / `#22352c`, `tokens.css:15-16,63-64,88-89`): Dedicated tinted band framing the homepage hero and reading-path panel.
- **Cadence Scale** (`--cad-0`..`--cad-4`, `tokens.css:17-21,65-69,90-94`): Five-step green ramp exclusively for the 12-column monthly grid in `WritingCadence.astro`.

### Observed Color Inconsistencies
- **Hardcoded white/hex leaks:** `.project-card-media.is-diagram` (`global.css:802`), `.share-modal-qr` (`global.css:427`), and `.tip-method-popup` (`TipCard.astro:170`) hardcode `#fff` rather than tokens; `.share-modal` backdrop uses `rgba(0,0,0,.55)` while `.diagram-viewer::backdrop` uses `rgb(20 22 25 / 82%)`.
- **Shiki light-mode contrast gap:** `global.css:641` overrides `#E36209` to `#9c3d00`, yet `impeccable detect` measured Shiki red `#d73a49` on `--paper-strong` (`#f2f2f1`) at `4.1:1` (below WCAG AA `4.5:1`) and `#6a737d` at `4.3:1`.
- **Placeholder contrast gap:** Unstyled `<input>` placeholder (`#757575` default on `#f8f9f8`) measures `4.4:1` in `RssSubscribe.astro`.

## Typography

**Display / Body / Label-Mono Fonts (`tokens.css:22-27`):**
- `--display`: `"Iowan Old Style", "Source Han Serif SC", "Noto Serif SC", "Songti SC", "STSong", Georgia, serif`
- `--sans`: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Segoe UI", "Microsoft YaHei", sans-serif`
- `--mono`: `"SF Mono", ui-monospace, Menlo, Consolas, monospace`

### Hierarchy
- **Home Hero Display** (`global.css:130, 530`): `--display`, weight `600`, `clamp(3rem, 7.2vw, 6rem)`, line-height `1.05` (EN) / `1.14` (ZH), tracking `-0.015em` (EN) / `0.01em` (ZH).
- **Page Heading Display** (`global.css:75-76, 530`): `--display`, weight `600`, `clamp(2.75rem, 6vw, 5.25rem)`, line-height `1.05` (EN) / `1.14` (ZH).
- **Article Display** (`global.css:348-349, 530`): `--display`, weight `600`, `clamp(2.25rem, 4.6vw, 3.5rem)`, line-height `1.12` (EN) / `1.22` (ZH).
- **Section Heading (`h2`)** (`global.css:89, 239, 599`): `--sans`, weight `600–650`. Note two tiers exist: compact `.section-label h2` at `1rem` (`16px`) on homepage sections vs. `clamp(1.5rem, 2.6vw, 2rem)` on `About`/`Start`/`Taxonomy` sections and `1.3333em` inside `.prose`.
- **Entry Card Title (`h2`/`h3`)** (`global.css:209, 813, 874`): `--sans`, weight `600`, `1.25rem` (`20px`) in lists, `1.15rem` on project cards, `1.0625rem` on home project cards.
- **Prose Body** (`global.css:32-33, 590-592`): `--sans`, `--prose-font: 1.125rem` (`18px`, `19px` at `>=1600px`; `17px` at `<=720px`), line-height `1.85` (`zh`) / `1.65` (`en`), measure `36em` (`648px` / `684px`).
- **Meta & Mono Labels** (`global.css:21, 90, 206, 352`): `--mono` with `tabular-nums`, `0.75rem–0.8125rem` (`12px–13px`).

### Observed Typography Inconsistencies
- **Dead `--serif` alias (`tokens.css:23`):** `--serif: var(--sans)` maps `--serif` to sans-serif, yet `SiteChat.astro:472,484` and `TipCard.astro:106` still reference `font-family: var(--serif)`.
- **List description line length (`global.css:213`):** `.row-body p` sets `max-width: 42rem` (`672px`) at `0.9375rem` (`15px`), allowing ~98–101 Latin characters per line on `/en/` (exceeding the 65–75ch reading ceiling).
- **CJK emphasis styling (`global.css:593-595`):** Chinese `<em>` uses under-right dots (`text-emphasis: filled dot`), while English `<em>` reverts to italic.

## Layout

- **Shell & Containers (`tokens.css:31-35`, `global.css:25, 32-33`):**
  - `--shell-w: 1180px` (`width: min(100% - 3rem, var(--shell-w))`, `min(100% - 2rem, var(--shell-w))` at `<=720px`)
  - `--wide-w: 1280px` (gallery detail)
  - `--article-w: 860px` (article wrapper, though `.article header`, `.prose`, `ColumnCard`, `TakeawaysCard`, `ShareRow`, `RssSubscribe`, `Comments`, and `RelatedEntries` all center at `--prose-w: 36em`)
- **Breakpoints (`global.css:33, 112, 331, 336, 512, 767, 917-978`, `SiteChat.astro:512`):**
  - `>=1600px`: increases `--prose-font` to `1.1875rem`
  - `>=1200px` / `<=1199px`: switches `.article-toc` between sticky right rail (`left: calc(50% + var(--prose-w) / 2 + 3rem)`, `width: 12.5rem`) and inline collapsible toggle
  - `<=960px`: collapses `.site-header nav` into fullscreen menu overlay; stacks `.home-hero` from `1.15fr / 0.85fr` to 1 column; `.taxonomy-grid` `3 → 2` columns
  - `<=820px`: `.home-project-grid` `3 → 1` column
  - `<=720px`: single-column list rows (`.row-entry`, `.research-entry`), `1`-col project/taxonomy/column grids, reduced padding (`1rem` gutters)
  - `<=480px` (`30rem` in `SiteChat.astro:512`): full-width bottom chat panel
  - `<=420px`: moves `Tags` from `.utility-controls` into mobile menu drawer
- **Observed Layout Collisions:**
  - **`.article-toc` vs `.site-chat-launcher` (`1280×800`):** At `1280px` viewport, `--prose-w` (`648px`) centers from `316px` to `964px`; `.toc-wrap` sits at `left: 1012px..1212px` (`bottom: up to calc(100vh - 7rem)`), directly colliding with `.site-chat` fixed at `right: 1rem; bottom: 1rem` (`left: ~1132px..1249px`) on articles with long outlines (verified overlap on `/research/2026/08/canonloom-auditable-narrative-production/`).
  - **Token redefinition (`tokens.css:34` vs `global.css:32`):** `tokens.css` defines `--prose-w: 720px`, which `global.css:32` immediately overwrites with `calc(var(--prose-font) * 36)` (`648px`/`684px`), leaving `--article-prose-inset` in `tokens.css:35` stale/unused.

## Elevation & Depth

- **Flat, hairline-first architecture:** No box shadows on cards, panels, or header. Depth is communicated via surface tint steps (`--paper` → `--band` → `--paper-strong` → `--paper-deep`) and `1px` borders (`--line` / `--line-strong`).
- **Two exceptions (`global.css:793, 757`):** `.view-toggle-btn.is-active` uses a subtle shadow `0 1px 2px rgb(var(--shadow-rgb) / .08)`, and modal backdrops (`.share-modal`, `.diagram-viewer::backdrop`) dim the viewport.
- **Z-index stack (observed across `global.css` & `SiteChat.astro`):** `.reading-progress` (`30`) > `.site-header` (`20`) > `.site-header nav` (`19`); overlays `.site-chat` (`50`), `.share-modal` (`50`), `.skip-link` (`60`), `.share-toast` (`40`), `.share-popover` (`30`), `.tip-method-popup` (`5`).

## Shapes

- **Three radius tokens (`tokens.css:28-30`):** `--radius-sm: 6px` (buttons, inputs, code blocks, view toggle inner buttons, avatars), `--radius-md: 10px` (`.reading-panel`, `.home-consulting-card`, `.project-card`, `.about-map-card`, `.site-chat-panel`, `.diagram-viewer`, prose images), `--radius-pill: 999px` (`.tag-list` chips, `.filter-pill`, `.site-chat-launcher`, `.site-chat-suggestion`).
- **Callout side-tab exception (`global.css:860, 880, 883`):** `.paired-links`, `.paper-abstract`, and `.article-takeaways` combine `border-left: 2px solid var(--accent)` with `border-radius: 0 var(--radius-sm) var(--radius-sm) 0` (6px on right corners only), flagged by `impeccable detect` as the `side-tab` pattern.

## Components

- **Sticky Site Header (`Header.astro`, `global.css:36-59`):** Height `4rem` (`64px`), auto-hides on downward scroll (`>80px`, `THRESHOLD = 8px`) and reveals on upward scroll. Houses wordmark (`沉默土豆.` / `Silent Potato.`), 7 primary nav links (`Columns`, `Writing`, `Projects`, `Research`, `Work with me`, `Photos`, `About`), and 4 utility items (`Search` icon, `Tags` text link, `中文/EN` switch, `ThemeToggle` icon).
- **Buttons (`.btn`, `global.css:65-72`):** Minimum height `2.75rem` (`44px`), `6px` radius, `0.5rem 1.15rem` padding. `.btn-primary` (`--accent` fill, `--paper` text), `.btn-secondary` (transparent, `--line-strong` border), `.text-link` (inline bold link with arrow).
- **Reading Path Panel (`.reading-panel`, `index.astro:174-196`):** Bordered card in hero right column (`10px` radius), divided into 3 groups (`startGroups`), showing 3 items per group plus native `<details class="panel-more">` disclosure for the remaining 6 and 4 columns.
- **Entry Rows & Cards (`HomeEntry.astro`, `EntryCard.astro`, `ContentEntryCard.astro`):** 3-column grid (`date | title + description + meta + up to 3 tags | reading time or status`) separated by `1px solid var(--line)` bottom hairlines; collapses to 1 column at `<=720px`.
- **Project Cards (`ProjectsArchive.astro`, `index.astro:216-251`):** `10px` bordered cards with `16:10` preview image or monogram header, status thread (`--accent` solid vs `--muted` dashed), year, optional highlight pill, description, companion links, and external action links. List mode switches to a 2-column row (`text | 156px thumbnail`).
- **Article Header & Pre-Prose Stack (`writing/[...slug].astro`, `research/[...slug].astro`, `TakeawaysCard.astro`, `ColumnCard.astro`):** Sequential vertical stack: meta dates/column readout → `h1` → `.article-dek` → `AuthorByline` (`28×28` avatar + name) → `TagList` → optional `TakeawaysCard` → optional `ColumnCard` (`data-open="true"` expanded by default with horizontal thread + numbered chapter list + type/reading-time per row).
- **Article Table of Contents (`TableOfContents.astro`, `global.css:308-344`):** Sticky vertical node-and-line rail on `>=1200px` viewports with scroll-spy; collapsible `↓` toggle button above prose on `<1200px`.
- **Post-Prose Stack:** `TipCard` (collapsed accordion on `zh`, inline PayPal box on `en`) → `ShareRow` (popover menu + favorite + copy + toast + WeChat QR modal) → `RssSubscribe` (Buttondown email form + RSS link) → `post-pagination` / `column-pagination` → `Comments` (Giscus) → `RelatedEntries` (up to 3 cards with scoring reason tags).
- **Floating Site Chat (`SiteChat.astro`):** Fixed bottom-right (`1rem, 1rem`, `z-index: 50`) pill launcher (`✳ 站内 AI 助手` / `Site AI assistant`) toggling a `24rem × 38rem` streaming RAG dialog.

## Do's and Don'ts

### Do:
- **Do** preserve the single-accent emerald (`#0f7b5f` / `#34c79a`) and tinted-paper (`#f8f9f8` / `#121614`) visual identity across light and dark modes.
- **Do** keep `44px` (`2.75rem`) minimum tap targets on primary buttons, toggles, and mobile nav items, and use `1px` hairlines instead of decorative drop shadows.
- **Do** align article-width elements to `--prose-w` (`36em`) so text columns, headers, and controls share one vertical margin.
- **Do** gate motion behind `@media (prefers-reduced-motion: no-preference)` and keep interactive transitions crisp (`140–220ms`, `ease`).

### Don't:
- **Don't** stack multiple competing navigation/summary modules above article prose without default folding or progressive disclosure.
- **Don't** hardcode `#fff` or un-tokenized hex colors on surfaces that appear in dark mode or tinted code blocks.
- **Don't** allow fixed corner overlays (`SiteChat`) to share vertical/horizontal screen real estate with sticky side rails (`.article-toc`) at `1200px–1360px` desktop widths.
- **Don't** introduce generic SaaS badges, decorative gradients, or multi-color status noise that breaks the quiet reading-room register.

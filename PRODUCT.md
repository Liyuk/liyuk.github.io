# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Chinese & English Technical / Management Readers (Primary, confirmed in `README.md`, `src/i18n/index.mjs`, `agent/writing-style.md`):** Engineers, tech leads, engineering managers, and early-career professionals seeking field-tested judgment on engineering systems, AI workflows, metrics, 1:1 conversations, team building, and career decisions.
   - *Situation & job [inferred from `src/pages/columns/index.astro`, `src/pages/writing/index.astro`, `agent/writing-style.md`]:*
     - **Deep / systematic learner:** Follows a curated `column` (`专栏`) in sequential chapter order to build mental models on a topic (e.g., `data-metrics-guide`, `one-on-one-conversations`).
     - **Returning subscriber / feed reader:** Arrives from RSS or Buttondown email to scan recent long-form essays (`4,000+` chars) or quick notes (`500–1,500` chars) and extract core judgments quickly (`TakeawaysCard`).
     - **Search / topic explorer:** Lands via Google or internal search (`Pagefind` / `SiteChat`) looking for a concrete answer, tool (`projects`), or reproducible working paper (`research`).
2. **Prospective Consulting Clients & Collaborators (Secondary, confirmed in `src/pages/consulting/index.astro`, `src/pages/about/index.astro`):** Students, engineers (3+ years), senior ICs, and managers seeking 1:1 career/interview/management judgment consulting, or teams exploring engineering/AI advisory and future leadership roles (`en` copy).
3. **Author / Site Maintainer (`Liyuk`, confirmed in `AGENTS.md`, `README.md`):** Publishes bilingual long-form writing, open-source project showcases, working papers, consulting case records, and photography via Git + Astro CI without CMS overhead.

## Product Purpose

A bilingual (`zh-CN` default root, `en` under `/en/`) personal publication and independent engineering workspace ("沉默土豆的烹饪指南 / Silent Potato’s Cookbook", `https://liyuk.com`) that turns lived engineering, management, research, and creative experience into durable, navigable, source-grounded public writing and tools.

Success [inferred from brief & `agent/writing-style.md`]:
- Readers locate relevant writing, columns, projects, or research quickly without feeling overwhelmed by site chrome.
- Long-form articles deliver effortless, distraction-free comprehension from opening metadata through prose to next-step reading.
- Both Chinese and English readers experience editorial parity, accurate attribution, and zero-friction access.

## Positioning

- **Bilingual independent publication with strict source-of-truth discipline:** Chinese originals (`translationStatus: original`) paired with human-reviewed English siblings (`translationStatus: reviewed`, following 信达雅 standards in `agent/editorial-rules.md`), rather than machine-translated mirrors.
- **Five distinct, interconnected output types (`src/content.config.ts`):** `writing` (essays/notes/case studies), `research` (unreviewed working papers with versioning, citations, and code/data links), `project` (open-source tools + serialized fiction `work` subtype), `consulting` (anonymized career sessions), and `gallery` (photography series).
- **Curated reading paths (`columns` / `startGroups`) alongside cross-cutting `tags` and source-grounded hybrid RAG (`SiteChat`):** Offers author-sequenced learning paths (`method`, `management`, `engineering`) and local-first search before optional AI Q&A.

## Operating Context

- **Static-first publishing pipeline (`astro.config.mjs`, `package.json`):** Astro 7 static build deployed to Cloudflare Pages via GitHub Actions (`verify → deploy → notify`), paired with Pagefind static search, build-time Shiki code highlighting, inline-SVG Mermaid diagrams, on-demand KaTeX math, Playwright-generated 1200×630 OG cards, RSS feeds, sitemap, and `/llms.txt`.
- **Cloudflare Pages Functions (`README.md`, `src/components/SiteChat.astro`):** `POST /api/chat` (keyword index + Cloudflare Vectorize + Gemini streaming) and `POST /api/search-log` (anonymous search telemetry); Giscus (GitHub Discussions) for comments/guestbook; Buttondown for email subscriptions and post-deploy release digests.
- **Local browser persistence (`localStorage`):** Theme (`liyuk-theme`), read-chapter progress (`lib/read-state.ts`), projects list/grid view toggle (`liyuk-projects-view`), and saved favorites (`liyuk-favorites`).

## Capabilities and Constraints

- **Visitor Mode (Read surface):** Primary reading and index surfaces serve comprehension and discovery; precision and restraint take precedence over promotional spectacle.
- **Hard bilingual & routing invariants (`AGENTS.md`):**
  - `trailingSlash: 'always'` across all routes; Chinese at root `/`, English at `/en/`.
  - `writing`, `consulting`, `project`, and `gallery` require `en.md` siblings; `research` permits Chinese fallback on `/en/research/...` (`agent/adr/0002-bilingual-fallback-policy.md`).
  - Every `src/lib/taxonomy.ts` `column` must map to exactly one `startGroups` entry (`tests/column-audit.test.mjs`).
  - Tags appear on `/tags/` and link on cards only when `count >= 3` (`MIN_TAG_ENTRIES = 3` in `src/lib/taxonomy.ts:382`).
  - `draft: true` entries and `_template.md` never enter production builds, RSS, Pagefind, or sitemaps.
- **Verification & quality gates (`AGENTS.md`, `tests/`):**
  - `npm run publish:check` enforces formatting, content/image/column audits, unit tests, `astro check`, build, SEO audit, and link audit.
  - `tests/e2e-smoke.mjs` and `tests/content-model.test.mjs` currently assert homepage section selectors/order and item counts (`HOME_POSTS = 5`, `HOME_PROJECTS = 3`, `HOME_RESEARCH = 3`).
  - `tests/a11y-smoke.mjs` enforces zero axe-core violations (excluding third-party `iframe.giscus-frame`) across desktop and `375px` mobile.
- **Current friction (from brief & reader feedback):** Rapidly shipped visual upgrades and weekly long-form posts added surface chrome, repeated entry points, expanded widgets (`ColumnCard`), and dense toolbars, making the site feel more complex and less clear than before.

## Brand Commitments

- **Identity (`src/data/site.mjs`, `src/i18n/index.mjs`):** Brand name `沉默土豆的烹饪指南` / `Silent Potato’s Cookbook`; wordmark `沉默土豆.` / `Silent Potato.` with a green accent node (`var(--node-size)`). Author: `Liyuk`.
- **Voice (`agent/writing-style.md`, `src/i18n/index.mjs`):** Restrained, candid, analytical yet personal ("缓慢构建，公开发布 / Built slowly, published openly"). Avoids hype, vanity metrics, revenue bragging (`tests/e2e-smoke.mjs:390` explicitly checks no MRR/revenue wording on `/projects/`), and synthetic/corporate filler.
- **Thread-and-node motif (`src/styles/global.css:171-198`):** Visual signature representing reading paths (lines) and entries/states (hollow vs. filled accent nodes) across hero paths, column cards, TOC, version badges, and tag hub lists.
- **Copyright (`README.md`):** Personal content under `src/content/` and `public/images/` is All Rights Reserved © Liyuk (footer displays `CC BY-NC-SA 4.0`).

## Evidence on Hand

- Published content verified in build/preview (`http://127.0.0.1:4322`, Dec 2026):
  - `127` published `writing` posts (`2012–2026`, `WritingCadence.astro` readout)
  - `16` published `research` working papers across `4` tracks (`ResearchArchive.astro`)
  - `28` primary `projects` (`27` active, `1` archived) + `2` creative `works` (serialized novels) (`ProjectsArchive.astro`)
  - `19` active `columns` across `3` `startGroups` (`method`: 3, `management`: 10, `engineering`: 7 defined in `taxonomy.ts`; 19 rendered on `/columns/`)
  - `87` indexable `tags` (`count >= 3`) on `/tags/`
  - `2` published `galleries` (`maomao`, `monument-valley-2`)
- Real reader qualitative signal (from brief): *"几乎周更一大长篇了 / 还优化了视觉效果 / 但是我觉得没有以前清晰了，变复杂了"*.

## Product Principles

1. **Comprehension and clarity over visual ornament:** Every block, border, and badge on a reading or index page must earn its space by helping the reader orient or understand faster.
2. **Progressive disclosure over simultaneous choice:** Keep primary reading paths clear and default-collapsed for secondary metadata/navigation so long-form prose starts cleanly without multi-screen preambles.
3. **Single source of truth for copy, paths, and taxonomy:** Share rules across `src/content.config.ts`, `src/lib/taxonomy.ts`, `src/lib/content-paths.ts`, and `src/i18n/index.mjs` without page-local duplication.
4. **Honest evidence and bilingual parity:** Preserve distinct collection semantics (working papers vs. essays vs. projects), explicit limitations, and full zh/en structural alignment.
5. **Zero-mystery static resilience:** Core reading, navigation, TOC, sharing, and search work cleanly without external runtimes or mandatory JS hydration dependencies.

## Accessibility & Inclusion

- **Zero axe-core violations standard (`tests/a11y-smoke.mjs`):** Single `<main id="content">`, single `<h1>` per page, valid `<html lang>`, skip link (`.skip-link`), labeled controls, meaningful `alt` text, and keyboard-scrollable tables/diagrams at `375px`.
- **Contrast & motion commitments (`src/styles/tokens.css`, `src/styles/global.css`):** Light and dark color schemes (`prefers-color-scheme` + manual `[data-theme]`), `prefers-reduced-motion: reduce` disabling transitions and animations, and `aria-live="polite"` status announcements for client-side sorting, filtering, copy actions, and chat states.
- **Keyboard shortcuts (`src/layouts/BaseLayout.astro:268-291`):** `/` focuses search (or navigates to `/search/`); `[` and `]` step between previous/next posts or column chapters.

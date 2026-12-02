# Product

<!-- impeccable:product-schema 1 -->

> Derived from the repository (routes, collections, taxonomy, i18n copy, `AGENTS.md`, `agent/`) at the owner's request, without a separate interview. Facts marked _(inferred)_ come from site copy and structure, not from the owner's own words; correct them here when they are wrong.

## Platform

web

## Users

- **Primary: Chinese-speaking engineers and technical managers** working through a concrete problem — a first management role, a one-on-one, a metrics system, technical planning, an interview, a promotion case. They arrive from search or a shared link, usually read one piece on a phone, and sometimes continue into a column in order on a desktop. _(inferred from the column set, start-page groups, and SEO intent fields)_
- **Secondary: peers, hiring managers, and potential clients** who scan the site to judge the depth of the author's engineering and leadership judgment, then go to About or Consulting. _(inferred from About, Consulting, and the "open to selected opportunities" copy)_
- **Tertiary: English-language readers** of the reviewed translations. Chinese is the source language.

## Product Purpose

A personal, bilingual (Chinese-first) site where Liyuk publishes de-identified working judgment about engineering, technical leadership, product, careers, and AI in engineering — plus research, projects, consulting records, fiction archives, and photography. It exists to turn years of practice into material other people can use, and to let that body of work stand as evidence of the author's capability without publishing a résumé or employer details. Success: a reader with a specific problem finds the right piece or reading path quickly, finishes it, and either continues to the next piece or gets in touch.

## Positioning

- The writing is organized as **hand-curated reading paths (columns)** with a declared order, grouped on the Start page by the reader's problem (method & judgment / teams & management / engineering, technology & research), not only as a chronological feed.
- Content is **first-hand, de-identified practitioner judgment**: mechanisms, diagnostics, trade-offs, and composite cases rather than news or tutorials.
- **Research entries carry status, version, and repository or paper links**, held to a stricter evidentiary bar than essays.
- **Every published piece has a reviewed English counterpart** (research may fall back to Chinese while a translation is pending).

## Operating Context

- Readers mostly enter on a detail page from search engines, AI answer engines, or social shares (WeChat, X, Weibo, LinkedIn), and less often from the home page. _(inferred from SEO intent fields, UTM conventions, and share channels)_
- Navigation aids that exist today: Start page, columns with in-order chapter navigation, tag topic hubs, chronological archives by year, Pagefind full-text search, related entries, favorites stored in the browser, RSS and email subscription (Buttondown), GitHub-backed comments, and an on-site AI assistant (Gemini) that answers from published content with sources.
- The owner publishes through a reviewed pipeline (draft → Chinese calibration → 信达雅 translation → content review → publish gate); design work must not change publication semantics.

## Capabilities and Constraints

- Static Astro site on Cloudflare Pages; Chinese routes have no prefix, English routes use `/en/`; trailing slashes are part of the URL contract.
- Collections and current volume: writing (124), research (15), projects (18, including a "work" subtype for two serialized novels), consulting (3), galleries (2); 19 columns.
- Light and dark themes; reading progress, table of contents, share/save row, diagram lightbox, KaTeX and Mermaid in articles.
- Accessibility and SEO are enforced by tests: one `main` and one `h1` per page, axe-clean tested routes, canonical/alternate metadata via `BaseLayout`, `noindex` on search and favorites.
- Images are local assets with required alt text; no unreviewed external media.
- Undecided: whether the home page should lead with the author, the reading paths, or the latest writing.

## Brand Commitments

- Site name: **沉默土豆的烹饪指南 / Silent Potato’s Cookbook**; author name **Liyuk**; tagline 「关于技术、领导力与日常的现场笔记」/ "Field notes on technology, leadership & life".
- Voice: first-person, concrete, restrained humor, visible reasoning; frameworks are earned by material (`agent/writing-style.md`).
- Boundary: everything public is de-identified; no employer names, internal metrics, colleagues, or identifying combinations (`agent/adr/0005`).
- The author's cat Maomao (毛毛) appears on the About page with separate social accounts.

## Evidence on Hand

- 124 bilingual essays and notes, 15 research papers and notes, 18 project write-ups with hero images under `public/images/projects/`, 3 consulting records, 2 photo galleries under `public/images/galleries/`.
- Two serialized novels (《愿望之后》《盼东归》) linked to external platforms.
- Consulting page lists real services and price ranges in Chinese; English copy states availability without prices.
- Absent and not to be fabricated: testimonials, client logos, follower counts, employer names, or performance metrics.

## Product Principles

1. **Reading first.** Every surface serves comprehension of the writing; chrome, features, and decoration earn their place by helping someone read or find the next thing to read.
2. **Show the path, not just the pile.** Columns and the Start page are the site's distinctive structure; a reader should always know which path a piece belongs to and what comes next.
3. **Judgment is the credential.** Capability is demonstrated by the quality of the work itself, never by title claims, logos, or metrics.
4. **Chinese first, both languages whole.** Chinese is the source and default; the English experience is complete, not a lesser mirror.
5. **De-identified by design.** No surface may require personal or employer detail to work.

## Accessibility & Inclusion

WCAG 2.2 AA as enforced by the axe browser checks; keyboard-operable controls; reduced-motion respected; CJK and Latin typography both treated as first-class.

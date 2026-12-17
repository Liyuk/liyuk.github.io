---
title: "seo-geo-ledger: A Local Engineering Ledger for Page Contracts, GSC Signals, and GEO Evidence"
seoTitle: "seo-geo-ledger: Local SEO & GEO Engineering Ledger"
description: "Skip black-box 0 to 100 scores: a zero-dependency Node 24 and TypeScript ledger linking static page contracts, GSC opportunities, SRM experiments, and replayable GEO evidence."
primaryQuery: "open source SEO GEO engineering ledger"
searchIntent: project
relatedQueries: ["static site technical SEO contract check", "local GSC Queries.csv analyzer", "AI crawler robots.txt vs CDN log check", "SEO experiment SRM chi-square gate"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/seo-geo-ledger
hero:
  src: /images/projects/seo-geo-ledger/hero.webp
  alt: "seo-geo-ledger Site Audit console showing the five-view sidebar, summary cards for 48 crawled URLs, severity-grouped issues, and a copyable hreflang fix snippet"
  caption: "Site Audit view: checking 44 real published pages alongside 3 labeled staging PR regression fixtures and generating copyable HTML fixes."
draft: true
tags: [seo, technical-seo, ai, observability, reliability, metrics, open-source, typescript]
translationKey: 2026/12/seo-geo-ledger
---

[GitHub Repository](https://github.com/Liyuk/seo-geo-ledger) · [Live 5-View Console (EN)](https://liyuk.github.io/seo-geo-ledger/?lang=en) · [在线 5 视图控制台（中文）](https://liyuk.github.io/seo-geo-ledger/?lang=zh)

After writing [The Technical SEO System](/en/writing/2026/08/seo-technical-system/) and [SEO to GEO: From Discoverable Pages to Reviewable Answer Evidence](/en/writing/2026/08/seo-to-geo-engineering/), looking back at the scripts running inside this blog felt awkward. `audit-seo.mjs` and `seo-signals.mjs` caught metadata regressions before deploy and logged Search Console queries locally, yet both hardcoded this repository's domain and directory assumptions, making them unusable on any other static site.

Outside the repo, the bigger mismatch was the crop of GEO tools printing composite `78/100` "AI visibility scores" or flashing a green `CITED` badge off a single prompt run. Anyone who has actually debugged live answers knows that **being mentioned, being linked as a citation, and having the cited passage support the answer's claim** are three distinct events. A model can easily attach your link to outdated instructions from an older release. Worse, some audit skills silently skip `robots.txt`-blocked URLs and still report a clean pass. Meanwhile, build-time HTML contracts, 301 migration maps, GSC opportunity ledgers, experiment split checks, and AI bot logs lived in four separate places.

To pull that workflow into one place, modeled on day-to-day checks in Ahrefs Site Audit, Google Search Console, and Screaming Frog, I extracted the pieces into a zero-runtime-dependency Node 24 and TypeScript engineering ledger: [seo-geo-ledger](https://github.com/Liyuk/seo-geo-ledger).

## Architecture and three choices that run against vanity defaults

The toolkit anchors four deterministic pipelines to the same page paths, version hashes, and query identifiers, exposing a CLI, a read-only `--mcp` stdio server, and a static five-view local console:

```mermaid
flowchart LR
    A["Static Build (dist/) & 301 CSV"] --> B["Page Contract & Migration Gate (src/audit/)"]
    C["GSC CSV/API & GenAI Aggregates"] --> D["Append-Only Privacy-Guarded Ledger (src/ledger/)"]
    B --> D
    E["Offline Replay / BYOK (N>=3) & Bot Logs"] --> F["Tri-Label GEO Evidence State Machine (src/geo/)"]
    G["Frozen Spec + 4 Lag Timestamps"] --> H["SRM Chi-Square, CUPED & 6-Layer Triage (src/experiments/)"]
    B --> I["CLI, Read-Only MCP & 5-View Console"]
    D --> I
    F --> I
    H --> I
```

Three design choices go against common SaaS conventions because those defaults break down during real debugging:

**First, drop composite 0-to-100 scores in favor of explicit numerators, denominators, and a tri-label state machine.** Folding mentions, citations, and claim support into a single `82/100` encourages watching a two-point fluctuation while missing a real failure: for instance, `76.7%` citations where only `36.7%` of cited spans actually back the claim. The state machine separates presence (`NotMentioned | Retrieved (Found-in) | Mentioned | Cited`) from verification (`ClaimSupported | Contradicted | Unverified | Stale | NotApplicable`). An Audit Integrity Guard locks any target blocked by HTTP `403/429` or excluded by `robots.txt` in `Blocked`, `Excluded`, or `Unknown`, never coercing missing access into `Pass` or `0`.

**Second, use path-guarded append-only JSONL and a local console rather than Docker and PostgreSQL.** Self-hosted Postgres makes sense for continuous multi-user crawlers, yet adds unnecessary weight for static sites, docs repos, and local coding agents. Here, TypeScript writes snapshots into a gitignored folder (refusing any write under `dist/`, `docs/`, `public/`, or `content/`), deduplicating by `date|page|query` with latest-wins semantics. Following Google Search Console's December 2026 GenAI API structure, `ai-overviews`, `ai-mode`, and `discover` rows sit in a segregated table marked `positionAvailable: false` rather than inventing a fake `0` rank.

**Third, block the experiment engine on an SRM chi-square gate and version consistency before running CUPED.** Search changes carry four staggered timestamps (`deployed_at -> crawled_at -> indexed_at -> observed_at`), so reading numbers before crawl and index settle creates false negatives. If CDN cache leakage skews assignment to `56.8% / 43.2%`, CUPED variance reduction cannot repair a contaminated split. `src/experiments/` enforces canonical SHA-256 protocol freezes, a Pearson χ² Sample Ratio Mismatch test (`alpha = 0.001`), and rollout version matching before unlocking uplift calculations; any failure locks the verdict at `BlockedBySRM` while keeping flagged `hotspot_page` rows intact instead of silently dropping outliers.

## Honest data boundaries: real pages, labeled fixtures, and sample telemetry

The five-view online console (`v1.3.0`) separates real site audits, deliberate staging regressions, and bundled sample telemetry explicitly:

- **Site Audit (real pages plus 3 labeled staging PR fixtures)**: The baseline audits **44 real published bilingual pages from `liyuk.com` (22 Chinese/English pairs)** and the real `public/robots.txt`, paired with **3 yellow-badged `Staging PR Fixture` regressions** (a missing reciprocal `en` `hreflang` link, a 68-column SEO title overflow, and a redirect loop in `migrations.csv`, totaling `48` crawled URLs). The static checker scans all 48 URLs, catches `4` Errors and `12` Warnings, and generates copyable `<link rel="alternate">` and redirect fixes.
- **Search Performance, AI Crawlers & Citations, and Experiments & Drops (bundled synthetic telemetry)**: Static GitHub Pages never calls a live Google Search Console API or paid LLM APIs. The `180` 12-week GSC queries (`19,226` clicks, `202,517` impressions, `9.5%` average CTR, `4.8` average position), the `.jsonl` CDN bot logs and AI citation replay rows, and the `EXP-2026-11A` (`BlockedBySRM`) and `INC-2026-12-10` triage scenarios are deterministic bundled fixtures, marked `Sample Telemetry` in the header.
- **100% browser-local file checks (real deterministic parsers, zero upload)**: Paste or drop your own raw HTML, `robots.txt`, `sitemap.xml`, `llms.txt` (checked strictly as navigation hygiene against `dist/` and canonicals, never as a citation switch), English or Chinese GSC `Queries.csv`, or `.jsonl` access logs. The same TypeScript parsers (`src/ledger/gsc-core.ts`, `src/audit/llms-core.ts`, `src/geo/robots.ts`, `src/geo/bot-logs.ts`) run locally in browser memory via `File.text()` to recompute rank-bucket median CTR baselines, the 3-Question Answerability Gate, and crawler vs WAF mismatches (`Disallow -> 200`, `Allow -> 403/429`) without sending files to any server.

![seo-geo-ledger Search Performance view showing the 12-week trend chart across 180 sample queries, site-calibrated median CTR bars by rank bucket, and the Answerability Check panel](/images/projects/seo-geo-ledger/ledger-tab.webp)
*Search Performance view: computes median CTR baselines from the site's own rank buckets (such as 13.4% for Pos 1-3 and 7.8% for Pos 4-7) before flagging low-CTR titles below half the median and striking-distance queries at Pos 8-20.*

![seo-geo-ledger Experiments and Drops view showing the EXP-2026-11A BlockedBySRM alert banner, four staggered deployment lag timestamps, and the 6-Step Traffic-Drop Checklist](/images/projects/seo-geo-ledger/experiment-timeline.webp)
*Experiments & Drops view: gates split-contaminated tests with four staggered timestamps and SRM checks on the left, while preserving "Checked · No Anomaly" negative evidence in the top layers of INC-2026-12-10 before isolating a leaked preview noindex flag in Layer 3.*

## Why deterministic auditing pairs with asking an AI assistant

The fifth tab, `Why Not Just Ask AI?`, addresses the obvious question engineers ask right away: if you can paste a page or error log into ChatGPT or Claude, why maintain a deterministic audit ledger at all?

The two tools solve different halves of the loop rather than competing:

1. **Multi-page graph checks and byte-width math fail in chat prompts.** Checking reciprocal `hreflang` pairs across 48 to 200+ HTML files, detecting redirect loops in `migrations.csv`, or counting CJK-double / ASCII-single visual columns against a `60`-column title limit takes deterministic parsers a few milliseconds, whereas pasting pages into a chat prompt misses cross-file breaks and invites hallucinated passes.
2. **Private GSC logs should stay local.** Deduplicating 5,000 rows of `Queries.csv` on `date|page|query`, computing site rank-bucket median CTR curves, and filtering out `meta keywords` stuffing runs locally in the browser or CLI without shipping unpublished query logs to external LLM clouds.
3. **Bot log reconciliation, SRM chi-square gates, and CI exit codes must block deploys.** Comparing `robots.txt` directives against Cloudflare WAF `200`, `403`, and `429` responses or halting a rollout with exit code `1` or `2` when `χ² = 18.50` (`p = 1.70e-5`) belongs in deterministic code. Once the ledger pins down the exact failing URLs or hands structured summaries over the six read-only `--mcp` tools, a coding agent can step in to inspect context and edit templates or HTML tags.

## Comparing open-source and commercial alternatives

Verified against public repositories and pricing in December 2026, `seo-geo-ledger` adopts the verifiable engineering checks from several tools while leaving heavy runtimes and black-box scores out:

| Tool / Product | Positioning & Cost (2026-12) | Concrete Constraint or Boundary |
| --- | --- | --- |
| **Ahrefs Site Audit & Brand Radar** | Commercial SaaS (Brand Radar from \$199/mo) | Owns massive third-party backlink and prompt-volume indexes, but cannot act as a pre-deploy CI gate, local private GSC ledger, or claim-level audit; `seo-geo-ledger` adopts its severity grouping and `Found-in` state |
| **Screaming Frog SEO Spider** | Desktop crawler (free <=500 URLs; \$279/user/yr) | Unmatched for interactive desktop crawls across huge sites, yet per-seat licensed and GUI-oriented rather than a git-native CI artifact gate, GEO replay harness, or SRM engine |
| **Unlighthouse** | Open-source Lighthouse scanner (MIT) | Great for template-level performance and accessibility sweeps, but requires headless Chromium and does not check reciprocal `hreflang`, JSON-LD `@graph`, GSC ledgers, or AI bot logs |
| **geo-seo-claude** | Claude Code GEO skill pack (MIT) | Fast for generating client proposals, but built around a black-box 0-to-100 score and known to hallucinate passes after skipping `robots.txt`-blocked pages; only its `robots.txt` and `llms.txt` hygiene concepts carry over |
| **Elmo / Peec AI** | OSS tracker (Docker + PG) / SaaS (\$95 to \$495/mo) | Elmo's raw-answer re-derivability and MCP model are strong, though Docker + Postgres is heavy for static sites; Peec AI caps self-serve fact checks and hosts logs in SaaS; `seo-geo-ledger` stays local-first with zero runtime dependencies |

## Current status and explicit limits

Tagged at `v1.3.0` under the MIT license, the repository passes `25` unit and integration tests on Node 24, three-target `tsc --noEmit` checks, and headless Chromium end-to-end verification across all five sidebar views, alongside six read-only `--mcp` tools (`geo_eval_summary`, `geo_robots_check`, `geo_bot_logs_analyze`, `audit_pages_summary`, `ledger_opportunity_summary`, and `experiment_gate_check`).

Three boundaries remain intentionally fixed:

- **No built-in official crawler IP reverse-DNS lookup**: `geo bot-logs` reconciles `robots.txt` against HTTP access logs, yet spoofed User-Agents still require upstream CDN verification flags, ASN checks, or official crawler IP ranges.
- **No headless scraping of consumer AI web UIs**: BYOK probes call standard model APIs with `repeat_n >= 3`; inspecting web-UI rendering differences requires feeding compliant external captures into `--answers` for offline replay.
- **Strictly read-only CLI and MCP**: Neither interface edits article prose, changes `draft` flags, or submits URLs to search engines; every revision queue item requires human or separate workflow action.

## How to use it

**Try it in the browser in 30 seconds:** Open the [Live 5-View Console](https://liyuk.github.io/seo-geo-ledger/?lang=en) (toggle `中文 / EN` and `Light / Dark` in the bottom-left sidebar) and expand any issue in `Site Audit` to copy its HTML or redirect fix. Click **Import Files** in the top-right to paste or drop your own raw HTML, `robots.txt`, `sitemap.xml`, `llms.txt`, English or Chinese GSC `Queries.csv`, or `.jsonl` access logs. Everything parses in browser memory with zero uploads, and **Reset Data** restores the `liyuk.com` baseline at any time.

**Run the CLI and read-only MCP locally (Node >= 24):**

```bash
git clone https://github.com/Liyuk/seo-geo-ledger.git
cd seo-geo-ledger
npm ci
npm run typecheck
npm test

# 1. Audit built HTML contracts, optional llms.txt navigation hygiene, and 301 migrations
node ./bin/seo-geo-ledger.mjs audit-pages --dist ./dist --origin https://example.com --migrations ./migrations.csv --json

# 2. Ingest GSC Queries.csv into the gitignored local ledger and build a weekly report
node ./bin/seo-geo-ledger.mjs ledger ingest --csv ./Queries.csv --date 2026-12-17
node ./bin/seo-geo-ledger.mjs ledger report --dist ./dist --origin https://example.com --out ./.seo-geo-ledger/weekly.md

# 3. Reconcile robots.txt against CDN bot logs or replay GEO evidence offline
node ./bin/seo-geo-ledger.mjs geo bot-logs --robots ./dist/robots.txt --logs ./access.jsonl --json
node ./bin/seo-geo-ledger.mjs geo eval --answers ./replay.json --pages ./pages.json --robots ./dist/robots.txt --min-runs 3 --json

# 4. Check frozen experiment SRM gates and 6-layer incident triage, or start read-only MCP
node ./bin/seo-geo-ledger.mjs exp check --spec ./spec.json --observations ./obs.json --events ./events.json --json
node ./bin/seo-geo-ledger.mjs --mcp
```

If you maintain a static site or documentation repo, running your own `dist/` and `Queries.csv` through deterministic page contracts and site-calibrated CTR buckets tells you far more than tuning an opaque 0-to-100 visibility score. If you run into new crawler directives or GSC export quirks, open an issue or PR in the [GitHub repository](https://github.com/Liyuk/seo-geo-ledger).

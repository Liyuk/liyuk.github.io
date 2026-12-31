---
title: "seo-geo-ledger: Why Maintain a Local SEO and GEO Ledger Instead of Asking AI"
seoTitle: "seo-geo-ledger: Local SEO & GEO Engineering Ledger"
description: "Chat prompts miss cross-page link graphs, miscount 60-column titles, and leak private search logs: a Node 24 and TypeScript ledger for page contracts, GSC baselines, SRM gates, and GEO evidence."
primaryQuery: "open source SEO GEO engineering ledger"
searchIntent: project
relatedQueries: ["static site technical SEO contract check", "local GSC Queries.csv analyzer", "AI crawler robots.txt vs CDN log check", "SEO experiment SRM chi-square gate"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/seo-geo-ledger
websiteUrl: https://liyuk.github.io/seo-geo-ledger/
highlight: "Open source · SEO/GEO evidence console"
hero:
  src: /images/projects/seo-geo-ledger/hero.webp
  alt: "seo-geo-ledger Site Audit console showing the five-view sidebar, summary cards for 48 crawled URLs, severity-grouped issues, and a copyable hreflang fix snippet"
  caption: "Site Audit view: checking 44 real published pages alongside 3 labeled staging PR regression fixtures and generating copyable HTML fixes."
draft: false
tags: [seo, technical-seo, ai, observability, reliability, metrics, open-source, typescript]
translationKey: 2026/12/seo-geo-ledger
---

"If I can paste page HTML and Search Console exports straight into an LLM and get a list of SEO fixes back, why maintain another local tool?"

That was the first question I asked myself after finishing [The Technical SEO System](/en/writing/2026/08/seo-technical-system/) and [SEO to GEO: From Discoverable Pages to Reviewable Answer Evidence](/en/writing/2026/08/seo-to-geo-engineering/). When you only want feedback on one essay's headline or outline, a chat prompt is plenty. The `audit-seo.mjs` and `seo-signals.mjs` scripts running inside this blog did catch pre-deploy metadata regressions, yet both hardcoded this repository's directory layout and domain, making them unusable on any other static site. Meanwhile, a wave of GEO tools went the opposite way: collapsing mentions, citations, and claim verification into a single `78/100` vanity score, or even skipping `robots.txt`-blocked URLs and still reporting green.

To pull static page contracts, Search Console opportunity tracking, AI bot reconciliation, and experiment gating out of this single blog into one reproducible ledger, modeled on the checks I normally run across Ahrefs Site Audit, Google Search Console, and Screaming Frog, I built [seo-geo-ledger](https://github.com/Liyuk/seo-geo-ledger) (`v1.3.0`) in Node 24 and TypeScript, along with a browser-only [five-view console](https://liyuk.github.io/seo-geo-ledger/?lang=en).

## Five deterministic checks where chat models guess or drift

A chat model and a deterministic audit ledger do not replace each other; each handles half of the loop. An LLM is useful for tightening wording or sketching edits, but five kinds of work require exhaustive file scans, exact column math, strict deduplication, or hard CI exit codes where chat prompts routinely drift:

| Check | Pasting Pages and Reports to AI | Local Deterministic SEO/GEO Ledger |
| --- | --- | --- |
| **Cross-page links and 301 graphs** | Pasting 48 to 200+ HTML files misses broken reciprocal `hreflang` pairs and often treats two-hop chains or loops in `migrations.csv` as configured | Walks the full `dist/` tree in milliseconds, indexes every URL to catch orphaned locale pages, broken canonicals, and redirect loops, and outputs copyable `<link rel="alternate">` fixes |
| **60-column visual title budget** | Chat models estimate mixed CJK/Latin titles by character count and frequently mark a `68`-column CJK-plus-ASCII title as safe | Sums CJK characters at width 2 and ASCII at width 1, enforces the `60`-column limit strictly, and pins truncation warnings to the exact route and `seoTitle` field |
| **Private GSC logs and baselines** | Uploading 5,000 rows of `Queries.csv` leaks unpublished query data to third-party chat logs and invites arithmetic drift when deduplicating or computing medians | Deduplicates in local or browser memory on `date|page|query` (latest wins), computes site-calibrated median CTR (`13.4%` at Pos 1 to 3, `7.8%` at Pos 4 to 7), then flags low-CTR titles |
| **Crawler guards and tri-label GEO** | Asking why an engine skipped your page often ignores `robots.txt` blocks and hallucinates a pass, or hides stale cited claims behind a single `0 to 100` score | Cross-checks `Disallow -> 200` and `Allow -> WAF 403/429`, locks blocked targets as `Blocked / Excluded / Unknown`, and separates `Found-in / Cited` from `ClaimSupported / Stale` |
| **SRM gates and CI blocking** | A chat reply advising you to pause a rollout cannot stop a cache-leaking PR from getting merged | Checks SHA-256 protocol freezes, four staggered timestamps, and Pearson `χ²` (`alpha = 0.001`), locking a `56.8% / 43.2%` skew as `BlockedBySRM` and blocking merges via exit code `1` or `2` |

Behind that table sits a deliberate choice to avoid heavy persistence. Team dashboards usually spin up Docker and PostgreSQL, which adds too much overhead for personal static sites, docs repos, and local coding agents. Instead, `seo-geo-ledger` writes append-only JSONL files guarded against writing inside `dist/`, `docs/`, `public/`, or `content/` so private Search Console terms never accidentally ship in a static build. Matching Google Search Console's December 2026 GenAI structure, `ai-overviews`, `ai-mode`, and `discover` metrics live in a segregated table explicitly marked `positionAvailable: false` rather than fabricating a `0` rank. In the experiment engine, canonical SHA-256 protocol freezes, version matching, the four staggered deployment timestamps (`deployed_at -> crawled_at -> indexed_at -> observed_at`), and the SRM chi-square gate all run ahead of CUPED variance reduction, and flagged `hotspot_page` rows stay visible instead of being silently dropped to manufacture significance.

## Inside the five-view console: real site audits vs. sample telemetry

The [five-view console](https://liyuk.github.io/seo-geo-ledger/?lang=en) separates live static audits, deliberate staging regressions, and bundled sample telemetry with explicit badges so demo numbers never get mistaken for production traffic:

- **Site Audit (real pages plus 3 yellow-badged staging PR fixtures)**: The baseline reads **44 real published bilingual pages from `liyuk.com` (22 Chinese/English pairs)** and the real `public/robots.txt`, then mixes in **3 explicitly marked `Staging PR Fixture` regressions** (a missing reciprocal `en` `hreflang` tag, a `68`-column title overflow, and a redirect loop in `migrations.csv`, making `48` scanned URLs in total). The static checker runs across all 48 URLs, flags `4` Errors and `12` Warnings, and generates copyable HTML or redirect patches.
- **Search Performance, AI Crawlers & Citations, and Experiments & Drops (bundled sample telemetry)**: Because a static site on GitHub Pages never calls live Google Search Console APIs or paid LLM APIs, the `180` 12-week queries (`19,226` clicks, `202,517` impressions, `9.5%` average CTR, `4.8` average position), the `.jsonl` CDN bot logs and AI citation replay rows, and the `EXP-2026-11A` (`56.8% / 43.2%`, `χ² = 18.50`, `p = 1.70e-5`, locked at `BlockedBySRM`) and `INC-2026-12-10` six-layer drop triage come from deterministic repository fixtures tagged `Sample Telemetry` in the corner.
- **Import Files (browser-local recalculation)**: Click **Import Files** in the top right to paste or drop your own raw HTML, `robots.txt`, `sitemap.xml`, `llms.txt` (checked strictly as navigation hygiene against `dist/` and canonicals, never as a citation switch), Chinese or English GSC `Queries.csv`, or `.jsonl` CDN logs. The TypeScript parsers (`src/ledger/gsc-core.ts`, `src/audit/llms-core.ts`, `src/geo/robots.ts`, `src/geo/bot-logs.ts`) run locally in browser memory via `File.text()` to recompute rank-bucket baselines, the 3-Question Answerability Gate, and crawler policy mismatches without sending files to any server.

![seo-geo-ledger Search Performance view showing the 12-week trend chart across 180 sample queries, site-calibrated median CTR bars by rank bucket, and the Answerability Check panel](/images/projects/seo-geo-ledger/ledger-tab.webp)
*Search Performance view: builds median CTR baselines from the site's own rank buckets (`13.4%` for Pos 1 to 3 and `7.8%` for Pos 4 to 7) before flagging low-CTR titles below half the median and striking-distance queries at Pos 8 to 20.*

![seo-geo-ledger Experiments and Drops view showing the EXP-2026-11A BlockedBySRM alert banner, four staggered deployment lag timestamps, and the 6-Step Traffic-Drop Checklist](/images/projects/seo-geo-ledger/experiment-timeline.webp)
*Experiments & Drops view: blocks split-contaminated tests before re-crawl and re-index settle on the left, while preserving "Checked, No Anomaly" negative evidence in the first two layers of INC-2026-12-10 before isolating a leaked preview `noindex` flag in Layer 3.*

Checking existing commercial and open-source tools in December 2026 made it clear why none of them quite fit a static-site repo. **Ahrefs Site Audit & Brand Radar** (Brand Radar starting at `$199/mo`) has massive external backlink and prompt indexes, and `seo-geo-ledger` borrows its severity grouping and `Found-in` state, yet an external SaaS cannot gate a local PR build or keep private GSC logs offline. **Screaming Frog** (free up to `500` URLs, `$279/user/yr` for commercial licenses) is unmatched for interactive desktop crawls across huge sites, but a per-seat desktop GUI is awkward inside git CI artifact checks and SRM rollout gates. On the open-source side, **Elmo** gets raw-answer re-derivability and MCP tooling right, though Docker plus PostgreSQL is heavy for static blogs; **Peec AI** (`$95 to $495/mo`) removes local setup, yet caps self-serve fact checks and stores logs in a SaaS cloud. For solo maintainers or small teams guarding page contracts, private search logs, and rollout hygiene inside a repo, keeping those checks local is far lighter.

## Wire it into CI instead of opening another dashboard

I did not build this to become one more monitoring tab you have to remember to open every morning. The cleaner division of labor is letting deterministic code catch exact URL, column, and CSV errors in local runs and CI, block bad builds via exit codes, and then hand structured JSON or context from six read-only `--mcp` tools (`geo_eval_summary`, `geo_robots_check`, `geo_bot_logs_analyze`, `audit_pages_summary`, `ledger_opportunity_summary`, `experiment_gate_check`) over to a coding agent to inspect templates, add `<link rel="alternate">`, or patch redirect rules. Deterministic scripts keep the ledger; language models edit the code.

If you want to run a quick check on real files first, open the [five-view console](https://liyuk.github.io/seo-geo-ledger/?lang=en), click **Import Files** in the top right, and drop in a `Queries.csv`, `robots.txt`, or built HTML page (**Reset Data** restores the `liyuk.com` baseline). To wire the checks into a local repo or CI pipeline (requires Node `>= 24`), run the CLI:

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

Released at `v1.3.0` under the MIT license, the repo passes 25 unit and integration tests on Node 24, three-target `tsc --noEmit` checks, and headless Chromium end-to-end checks across all five views, with four strict boundaries. First, the static console hosted on GitHub Pages never calls live Google Search Console APIs or paid LLM APIs. Second, `geo bot-logs` reconciles `robots.txt` against access logs without a built-in official crawler IP reverse-DNS database, so spoofed User-Agents still require upstream CDN or ASN verification flags. Third, the CLI does not scrape consumer AI web interfaces via headless browsers; BYOK probes hit standard APIs with `repeat_n >= 3`, and web-UI captures must be supplied via `--answers` for offline replay. Fourth, both CLI and MCP are strictly read-only and never rewrite article prose, change `draft` flags, or submit URLs automatically. Source code, fixtures, and MCP setup live in the [seo-geo-ledger repository](https://github.com/Liyuk/seo-geo-ledger); open an issue if you run into new crawler directives or GSC export quirks.

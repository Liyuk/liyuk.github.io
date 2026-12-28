# 沉默土豆的烹饪指南 · Silent Potato’s Cookbook (`liyuk.github.io`)

Live at **[https://liyuk.com/](https://liyuk.com/)** — a bilingual (`zh-CN` / `en`) personal site for writing, research, career consulting, projects, and photography. Built with Astro, deployed to Cloudflare Pages, and paired with a source-grounded hybrid RAG site assistant.

> **Looking to use this blog template?**
> Please use **[`Liyuk/astro-fourfold`](https://github.com/Liyuk/astro-fourfold)** (MIT License · [Live Demo](https://liyuk.github.io/astro-fourfold/)) instead of forking this personal content repository.
>
> **Content & copyright notice:** This repository remains public so GitHub Discussions can power Giscus comments on the live site (GitHub does not allow disabling forks on public repositories). There is intentionally no repo-wide open-source license: personal writing, research write-ups, consulting records, and photographs under `src/content/` and `public/images/` are **All Rights Reserved © Liyuk**.

## What powers this site

- **Five bilingual content collections** (Chinese source of truth + English `/en/` sibling routes with `trailingSlash: 'always'`).
- **Static-first publishing pipeline:** Astro 7, Pagefind full-text search, build-time Shiki syntax highlighting, inline-SVG Mermaid diagrams, on-demand KaTeX math, cached Playwright 1200×630 Open Graph cards, RSS feeds, sitemap, and `/llms.txt`.
- **Hybrid RAG site assistant:** Cloudflare Pages Function (`POST /api/chat`) fuses the static keyword index with Cloudflare Vectorize embeddings (`AI` binding) and streams source-grounded Gemini answers; search telemetry runs through `POST /api/search-log`.
- **Comments & reader loop:** Giscus backed by GitHub Discussions on this repository, plus post-deploy Buttondown subscriber notifications (single entry or automatic batch digest).
- **SEO & editorial tooling:** Local Google Search Console ingestion and coverage mapping (`npm run seo:signals`, `npm run seo:match`), cross-entry content/image/column/SEO/link audits, and a `verify → deploy → notify` GitHub Actions workflow.

The main blog is hosted on **Cloudflare Pages** at `https://liyuk.com/`. GitHub Pages workflow deployment is disabled for this repository (GitHub retains the Pages flag for `<username>.github.io` repos, with the root returning 404). Independent project demos continue to be served from their own repositories at `https://liyuk.github.io/<repository>/`.

## Architecture at a glance

The source of truth is the schema and shared helpers in `src/content.config.ts` and `src/lib/`; pages consume those helpers instead of duplicating routing or filtering rules.

| Collection   | Source directory                        | Public route                | Content shape                     | Bilingual policy                                                  |
| ------------ | --------------------------------------- | --------------------------- | --------------------------------- | ----------------------------------------------------------------- |
| `writing`    | `src/content/writing/YYYY/MM/<slug>/`   | `/writing/<dated-slug>/`    | essays, notes, case studies       | `en.md` required                                                  |
| `research`   | `src/content/research/YYYY/MM/<slug>/`  | `/research/<dated-slug>/`   | papers and research notes         | `zh-CN` fallback allowed (`agent/adr/0002-bilingual-fallback-policy.md`) |
| `project`    | `src/content/projects/YYYY/MM/<slug>/`  | `/projects/<dated-slug>/`   | projects and works                | `en.md` required                                                  |
| `consulting` | `src/content/consulting/YYYY/MM/<slug>/`| `/consulting/<dated-slug>/` | edited career-consulting sessions | `en.md` required                                                  |
| `gallery`    | `src/content/galleries/<slug>.md`       | `/photos/<slug>/`           | image galleries                   | `<slug>.en.md` required                                           |

- Engineering invariants live in [`AGENTS.md`](./AGENTS.md) (mirrored by [`CLAUDE.md`](./CLAUDE.md)) and [`CONTRIBUTING.md`](./CONTRIBUTING.md).
- Editorial voice, per-collection guides, translation standards, and ADRs live in [`agent/`](./agent/README.md), operationalized by the project-local skills in `.claude/skills/`. Read `agent/README.md` before drafting or reviewing any `src/content/` entry.
- `project` is the collection name while its source directory and public route are `/projects/`; always use `src/lib/content-paths.ts` for content URLs. `src/lib/taxonomy.ts` owns registered tags and columns, and `src/i18n/index.mjs` owns shared UI copy.
- Chinese is the source locale: published Chinese files use `translationStatus: original`, published English files use `translationStatus: reviewed`, and only unpublished English files may use `translationStatus: draft`. English archives and RSS remain English-only. `npm run audit:content` enforces these rules.
- At build time, content flows through schema validation, collection filters, Astro rendering, sitemap generation, OG card rendering, and Pagefind indexing. Draft content never enters production builds, search indexes, RSS, or sitemaps. API secrets never belong in this repository.

## Authoring and publishing workflow

Content is created interactively, gated by a pre-push check, then verified and deployed automatically:

```sh
npm run new:post                                        # create a writing / research / consulting / project entry (draft by default)
npm run new:gallery                                     # create a photography gallery (requires macOS sips + cwebp)
npm run publish <slug> -- --confirm-editorial-review    # publish the sibling pair; the flag is the editorial hard stop
```

All new content starts as `draft: true`. Publishing goes through `npm run publish <slug> -- --confirm-editorial-review`, which refuses to flip a draft public without that flag; the flag asserts that the matching writing skill, `content-review`, and owner approval are all complete.

```sh
git commit -m "publish: ..."
git push                # pre-push hook runs publish:check; push is blocked on failure
```

Pull requests run verification only. Pushes to `master` run the full `verify → deploy → notify` pipeline in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Skip the local gate only in an emergency with `git push --no-verify`.

### Supported Markdown features

A copy-paste demo lives in `src/content/writing/_template.md`.

| Capability  | Syntax                    | Notes                                       |
| ----------- | ------------------------- | ------------------------------------------- |
| Code blocks | `` ```ts `` … `` ``` ``   | Shiki syntax highlighting, light/dark aware |
| Mermaid     | `` ```mermaid `` … `` ``` `` | Rendered to inline SVG at build time     |
| Images      | `![alt](./images/x.webp)` | Auto-optimized (WebP, resized)              |
| LaTeX math  | `$E=mc^2$` / `$$…$$`      | Rendered by KaTeX at build time (on-demand) |

Only `mermaid` is excluded from Shiki highlighting; every other fenced block gets Shiki highlighting. Frontmatter `hero` / `cover` images, Mermaid, and KaTeX are all rendered statically — no client-side JavaScript is shipped for them.

### Draft preview in development

Run the Astro dev server and open a draft's locale-free detail URL directly:

```sh
npm run dev -- --host 127.0.0.1
# http://127.0.0.1:4321/writing/2026/08/dsh-plugin-architecture-stability/
```

Development-only draft detail pages are excluded from lists and archives, marked `noindex`, and never emitted by `npm run build`. Template files are excluded from preview routing. If a page returns `Tsconfig not found astro/tsconfigs/strict`, reinstall dependencies with `npm ci` before debugging the content.

## Verification commands

Use Node `24.18.0` from `.node-version` and `npm ci` so local dependencies match CI:

```sh
npm test                 # pure Node contracts and audit tests
npm run check            # Astro schema and type diagnostics
npm run build            # production HTML, OG cards, rendered-content audit, and Pagefind output
npm run publish:check    # full local engineering gate (format, audits, tests, check, build, SEO, links)
npm run test:e2e:ci      # browser smoke against the existing dist/ build
npm run test:e2e:fresh   # build, then browser smoke
npm run test:a11y        # axe scan against the existing dist/ build
npm run test:a11y:fresh  # build, then axe scan
npm run test:draft:dev   # isolated Astro dev server and draft-route smoke
```

`publish:check` does not launch Chromium; CI builds once inside `publish:check`, then runs `test:draft:dev` and `test:browser:ci` against development and existing `dist/` contracts. Use the `:fresh` browser commands outside the publish gate. `npm run test:e2e` expects an already running server at `E2E_BASE` (default `http://localhost:4321`). Build-dependent audits (`audit:seo`, `audit:links`) must run after a fresh `npm run build`.

## Operations reference

<details>
<summary><strong>Cloudflare Pages deployment, Vectorize sync & GitHub Actions secrets</strong></summary>

The Cloudflare Pages project must have automatic production deployments disabled so only the verified GitHub Actions build is deployed. Keep Git integration connected if you want Cloudflare preview deployments.

Configure these values under repository **Settings → Secrets and variables → Actions**:

| Kind     | Name                       | Value                                                                                          |
| -------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| Secret   | `BUTTONDOWN_API_KEY`       | Buttondown API key                                                                             |
| Secret   | `CLOUDFLARE_API_TOKEN`     | Current-account token with **Cloudflare Pages Edit**, **Vectorize Edit**, and **Workers AI Read** |
| Variable | `CLOUDFLARE_ACCOUNT_ID`    | Cloudflare account ID                                                                          |
| Variable | `CLOUDFLARE_PAGES_PROJECT` | Exact name of the Cloudflare Pages project                                                     |

`CLOUDFLARE_ZONE_ID` is no longer needed because the workflow deploys directly to Pages rather than purging the zone cache.

Vector sync and Pages deployment share `CLOUDFLARE_API_TOKEN`. A Pages-only token cannot sync Vectorize; if sync fails with HTTP `401`/`403`, verify the token's validity, account resource scope, and the three permissions above ([Cloudflare permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/), [Workers AI inference permissions](https://developers.cloudflare.com/api/resources/ai/methods/run/)). Updating permissions on an existing token does not require replacing the secret value. Local Wrangler OAuth login and Pages runtime bindings do not grant permissions to the Actions token. After fixing permissions, rerun the failed workflow jobs; the verified build artifact is retained for one day.

A sync failure intentionally blocks production deployment and subscriber notification. Successful preview deployments do not prove production was updated — check the production deployment's commit and the public article URL.

</details>

<details>
<summary><strong>Site assistant (<code>POST /api/chat</code>) & Vectorize index</strong></summary>

The site assistant runs as a Cloudflare Pages Function at `POST /api/chat` (`functions/api/chat.ts`) — no separate Worker is required. Set the `GEMINI_API_KEY` runtime secret in the Cloudflare Pages project for both **Production** and **Preview** environments.

The assistant retrieves passages from the static keyword index (`/chat-index/<locale>.json`) and Cloudflare Vectorize, fuses both rankings, and streams the grounded Gemini response to the browser. The `VECTOR_INDEX`, `AI`, and `SEARCH_LOG` bindings are defined in [`wrangler.jsonc`](./wrangler.jsonc).

After a verified production build, `scripts/sync-chat-vectors.mjs` embeds only new or changed passages, deletes vectors for passages no longer published, and waits for Vectorize to ingest the writes before deployment. The deploy job caches a local content-hash manifest and reconciles directly against Vectorize on the first run or after changing indexes. The static chat index includes only published `writing`, `research`, `consulting`, and `project` entries.

</details>

<details>
<summary><strong>Subscriber notifications (Buttondown)</strong></summary>

After Cloudflare Pages deploys successfully, the `notify` job in `.github/workflows/deploy.yml` diffs the pushed content and sends via `scripts/notify-buttondown.mjs`:

- One newly published entry sends the standard title, summary, and link email.
- Multiple entries published in a single push are combined into one digest email containing each entry's available language versions and links.
- Only newly added published entries or `draft: true → false` transitions trigger emails; routine edits to already published entries do not.

Pull-request verification runs can be superseded; master verification queues instead of cancelling so notification diff windows remain contiguous. Deploy and notify serialize completed deployments independently. A notification failure remains visible and can be retried via [`.github/workflows/retry-buttondown.yml`](./.github/workflows/retry-buttondown.yml) without rolling back the deployed site. Existing emails are matched by subject and canonical URL, with legacy subject-only compatibility.

Test locally without sending (dry-run prints what would be emailed):

```sh
npm run notify:buttondown          # preview (no network)
# npm run notify:buttondown -- --apply   # actually send (requires the key)
```

</details>

## Local notes

The `docs/` directory is intentionally ignored by Git. It holds personal workflow notes, editorial plans, and source material that are not part of the repository contract or automated checks.

## Legacy site

The static site replaced by this build is preserved at the Git tag `legacy-static-site-2026-08-14`. Pre-migration source documents and image sources (files not rebuildable from the tag) are archived outside the repository.

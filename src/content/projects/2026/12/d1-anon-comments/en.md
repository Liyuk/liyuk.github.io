---
title: "d1-anon-comments: Zero-Login Comments and Likes for Static Sites on Cloudflare D1"
seoTitle: "d1-anon-comments: Cloudflare D1 Static Site Comments"
description: "A zero-runtime-dependency Cloudflare Workers and D1 kit for anonymous comments and likes on static sites: 1V batched hydration, orphan-safe deletion, canonical bilingual keys, split mail transports, and free-tier capacity math."
primaryQuery: "cloudflare d1 static site comments"
searchIntent: project
relatedQueries: ["giscus alternative anonymous comments", "cusdis archived replacement", "cloudflare workers d1 comment system", "static blog comments free tier budget"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/d1-anon-comments
hero:
  src: /images/projects/d1-anon-comments/hero.webp
  alt: "d1-anon-comments Cloudflare Edge Workshop showing a static blog post embedded with the article like button and anonymous comment form on the left, and the deploy guide trigger, pending moderation queue, and bilingual route check on the right"
  caption: "The Cloudflare Edge Workshop (v1.2.0): an in-browser D1 simulation for static blog embeds, bilingual route normalization, and moderation flows."
draft: true
tags: [open-source, typescript, static-site, privacy, community, capacity-planning, astro, architecture]
translationKey: 2026/12/d1-anon-comments
---

In [Building an Anonymous Comments MVP with AI](/en/writing/2026/10/comments-and-likes-for-a-static-blog/), I built a Cloudflare Workers and D1 prototype for zero-login comments and likes in a preview environment while keeping my production blog on Giscus. That prototype was wired straight into the blog repository's feature flags, still carried a known orphan-data edge case when deleting comments, and was never packaged so another static site (such as [Fourfold](/en/projects/2026/08/astro-fourfold/)) could drop it in.

When I revisited the code later in 2026, the surrounding ecosystem had also shifted: **Cusdis** (2,773 stars on GitHub), long the default reference for tiny, zero-login, moderation-first embeds, was archived in July 2026, and `cusdis.com` went offline near the end of the year. Without renting a VPS for containers or forcing every reader through GitHub OAuth, the remaining options were awkward. So I extracted those design constraints, SQL migrations, and quota formulas into a standalone MIT repository, [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments) (`v1.2.0`), paired with a static [Cloudflare Edge Workshop](https://liyuk.github.io/d1-anon-comments/).

## Architecture and four key design choices

The package runs with zero third-party runtime dependencies on Node 24 and strict TypeScript. The `<d1-anon-comments>` Web Component is roughly `8.5 KB` gzipped, renders plain text only, and caps payloads at `8,192 B`, comment bodies at `4,000` characters, and nicknames at `40` characters (falling back to a neutral server-generated handle when blank). Local tests use Node's built-in `node:sqlite` to run real migrations, triggers, and `EXPLAIN QUERY PLAN` assertions without needing a Cloudflare account:

```mermaid
flowchart LR
    StaticSite["Static Site (Astro / Hugo / HTML)"] --> Widget["Web Components (d1-anon-comments + d1-article-like)"]
    Widget -- "GET /api/comments (1V)" --> Worker["Cloudflare Worker API"]
    Widget -- "d1-anon:hydrated (0 extra reads)" --> LikeBtn["Standalone Article Like"]
    Worker -- "1 env.DB.batch([5 queries])" --> D1[("Cloudflare D1 (SQLite)")]
    Worker -- "POST pending alert ($0)" --> OwnerMail["OwnerAlertTransport (send_email)"]
    D1 -- "AFTER UPDATE trigger" --> Notices["reply_notices queue"]
    Cron["Cron Trigger (*/5)"] -- "Claims + 5x retry + HMAC unsub" --> ReaderMail["ReaderReplyTransport (Resend / Webhook / None)"]
```

Turning the prototype into a reusable kit meant locking down four choices where a naive alternative breaks in production:

**Collapse initial hydration into one `env.DB.batch([...])` call (`1V`) instead of relying on the Cache API.** The original prototype made three separate requests on load: comments, the widget's article-like count, and the standalone like button (`R = 3V + C + L + O`). Checking Cloudflare Workers Free pricing clarified why edge caching alone does not save quota: **Workers Cache API hits still count against the 100,000 requests/day limit**. `GET /api/comments` now packs keyset-paginated root comments, two-level replies (with `replyToNickname`), approved counts, article likes, and comment likes into a single `env.DB.batch([5 statements])` round-trip, then dispatches `d1-anon:hydrated` so `<d1-article-like>` reads the count at zero extra requests (`1V`).

**Split owner alerts from reader reply notices and hide the email opt-in when set to `none`.** Cloudflare's native `send_email` binding fails with `E_RECIPIENT_PLAN_RESTRICTED` on free plans if you try to email arbitrary reader addresses rather than verified owner addresses. Mixing both flows into one mailer either throws errors immediately or collects reader emails you cannot deliver to. Here, `OwnerAlertTransport` stays at `$0` via `send_email`, while `ReaderReplyTransport` is explicitly configured as `none | resend | mailchannels | webhook`. When set to `none`, the API reports `replyNotificationsEnabled: false` and the Web Component hides the reply-notice checkbox automatically.

**Guard deletion against SQLite's disabled `recursive_triggers` with `[deleted]` tombstones and explicit batch purges.** Because SQLite and D1 disable `recursive_triggers` by default, deleting a parent comment via `ON DELETE CASCADE` skips `AFTER DELETE` triggers on cascaded child replies, leaving orphaned rows in the polymorphic `likes` table. Alongside the trigger in `migrations/0001_init.sql`, the moderation endpoint handles both cases safely: deleting an approved root that already has approved replies converts it into a `[deleted]` tombstone (scrubbing nickname, body, email, and self-likes while keeping child context), while `cascade=true` or leaf deletion runs an atomic `env.DB.batch([...])` purge across all child `likes` and `reply_notices`.

**Render plain text via `.textContent` instead of Markdown and HTML sanitizers.** In December 2026, Waline disclosed a stored XSS vulnerability in `@waline/client <= 3.16.3` (`CVE-2026-64671`). For lightweight discussions on a personal blog, locking `<d1-anon-comments>` to `.textContent` eliminates HTML sanitizer bypasses and keeps the gzipped client near `8.5 KB`. Frontend, API, and Giscus migration scripts also share `normalizeArticleKey(path, locales)` to strip origins, query strings, trailing-slash drift, and `/en/` prefixes so bilingual translations share one comment thread.

## Moderation workflow and free-tier capacity math

The browser workshop loads a deterministic local fixture isolated from real accounts: 3 bilingual discussions imported from Giscus GraphQL, 2 anonymous approved comments (one from Alice Lin opted into reply notices), 2 pending submissions (a valid reply from Kenji T. and a spam link), plus 28 article likes and 18 comment likes. Opening the **Moderation** drawer and approving Kenji T.'s reply triggers the D1 `AFTER UPDATE` queue insert into `reply_notices`; clicking **Run Cron Flush (*/5)** previews the outgoing email or webhook JSON payload with a signed HMAC-SHA256 unsubscribe URL, and simulating an unsubscribe wipes `notification_email` and cancels unsent notices.

![d1-anon-comments Owner Moderation Drawer showing a pending spam item, free send_email owner alert preview, reader reply queue with HMAC unsubscribe URL, and batch SQL telemetry](/images/projects/d1-anon-comments/moderation-drawer.webp)

*The Owner Moderation Drawer keeps publication status (`comments.status`) separate from email delivery status (`reply_notices.status`) so mail failures never block moderation.*

Switching to **Free-Tier Capacity** (backed by the same math as the `budget` CLI command) lets you model daily pageviews, scroll-to-comments rate, new comments, likes, and Cron frequency before deploying. Under the simulated **65,000 PV/day spike at a 60% scroll rate** (`V = 39,000` widget loads), an unbatched `3V` setup consumes `117,431` Worker requests/day (`117.43%`, breaching the 100k cap), and unindexed table scans hit `43.29M` rows read/day against the `5M` cap. With `1V` batching and the three composite indexes, the same spike drops to `39,431` Worker requests/day (`39.43%`) and `1.46M` D1 rows read/day (`29.27%`).

![d1-anon-comments Free-Tier Capacity Calculator comparing batched 1V reads against unbatched 3V reads during a 65k PV/day spike](/images/projects/d1-anon-comments/capacity-calculator.webp)

*Capacity comparison: the green `1V` batched and indexed path stays inside free-tier quotas while the red `3V` unbatched path breaches both request and row-read limits.*

## How to use it

You can test the full interaction flow in 30 seconds in the static workshop at `https://liyuk.github.io/d1-anon-comments/`: post comments below the sample article to trigger the salted-IP 429 rate-limit probe, toggle `/en/` routes to inspect `article_key` normalization, run moderation and Cron delivery in the drawer, or open the **Deploy Guide** modal for copy-ready snippets.

To verify locally, estimate capacity, or convert a Giscus export without a Cloudflare account:

```bash
# Run strict TypeScript checks, build, 17 node:sqlite contract tests, and workshop bundle
npm ci && npm run typecheck && npm run build && npm test && npm run build:demo

# Estimate Cloudflare Free-Tier quota usage (1V vs 3V)
node bin/d1-anon-comments.mjs budget --pv 65000 --load-rate 0.6 --comments 25 --likes 90

# Convert exported GitHub Discussions / Giscus GraphQL JSON into normalized D1 SQL seed
node bin/d1-anon-comments.mjs migrate:giscus --input giscus-export.json --out seed-giscus.sql
```

Deploying to Cloudflare Workers + D1 and wiring it into a static Astro site (such as [Fourfold](/en/projects/2026/08/astro-fourfold/) with `output: 'static'`) takes three Worker setup steps plus one layout tag:

```bash
# 1. Create the D1 database and apply migrations (3 composite indexes + triggers)
npx wrangler d1 create d1_anon_comments
npx wrangler d1 migrations apply d1_anon_comments --remote

# 2. Copy packages/astro/wrangler.jsonc.example to wrangler.jsonc and set secrets
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put IP_HASH_SALT
npx wrangler secret put UNSUBSCRIBE_SECRET

# 3. Moderate remotely from the terminal when needed
node bin/d1-anon-comments.mjs moderate list --url https://comments.example.com --token "$ADMIN_TOKEN"
node bin/d1-anon-comments.mjs moderate approve --url https://comments.example.com --token "$ADMIN_TOKEN" --id cmt_...
```

On the static site side, drop `d1-anon-comments/astro` (`packages/astro/AnonComments.astro`) into your post layout as `<Comments slug={slug} />`, or mount `<d1-anon-comments>` and `<d1-article-like>` from `d1-anon-comments/web` in Hugo or plain HTML while keeping the build fully static.

## Comparing comment alternatives

When turning the prototype into a standalone repository in December 2026, I checked the main hosted, self-hosted, and D1-native comment tools against hosting friction, login requirements, XSS surface, and static-site compatibility:

| Option | Runtime & Cost (Dec 2026) | Where it fits best | Real trade-off on a static blog |
| --- | --- | --- | --- |
| **Giscus** | MIT / Free (GitHub Discussions) | Developer audiences already on GitHub, zero database ops | Forces every reader through GitHub OAuth; URL path changes can split discussion mappings |
| **Cusdis** | GPL-3.0 / Archived & offline | Historically the standard for tiny, zero-login, moderated embeds | Archived by its author in July 2026, `cusdis.com` is offline, no security updates or D1 support |
| **Remark42** | MIT / Free self-hosted (Go + BoltDB) | Mature multi-OAuth, spam filters, and full importers | Requires an always-on VPS or Docker host with volume backups rather than serverless Workers + D1 |
| **Waline** | GPL-2.0 / Self-hosted or Vercel + DB | Reactions, pageviews, and a large Hexo/Hugo/Astro ecosystem | ~100 KB client with rich Markdown/HTML parsing (`CVE-2026-64671` stored XSS disclosed Dec 2026); GPL-2.0 copyleft |
| **Twikoo (`twikoo-cloudflare`)** | MIT / Free self-hosted or Worker shim | Chinese static-blog ecosystems and R2 image uploads | Worker shim strips `jsdom` and `nodemailer` to fit the 1 MiB bundle cap; does not normalize trailing slashes (`/post` vs `/post/`) |
| **Disqus** | Proprietary (ad-supported Free / PV tiers) | Zero-ops outsourcing if you accept third-party monetization | Free tier injects ads and trackers and still requires guest email |
| **`d1-anon-comments`** | MIT / Free OSS (Worker + D1) | Static sites wanting zero-login plain-text comments, moderation first, and predictable free-tier math | Deliberately omits user profiles, Markdown rendering, multi-admin RBAC, and built-in anti-spam AI |

If you already run a VPS, **Artalk** (MIT, Go + SQLite/Postgres) is a clean self-hosted option. If you want an all-in-one Cloudflare D1 platform today and do not mind wiring KV, Turnstile, and Workers AI, **Garrul** (Apache-2.0) covers that suite. Meanwhile, pure static Astro builds cannot use `astro-d1-comments` because it locks Astro to the `@astrojs/cloudflare` SSR adapter.

## Scope boundaries, current status, and why my own site still uses Giscus

`d1-anon-comments` is at `v1.2.0` (MIT) targeting Node 24. All 17 unit and end-to-end contract tests (running real `migrations/0001_init.sql` SQLite schemas, `EXPLAIN QUERY PLAN` composite-index assertions, and bilingual workshop checks), the browser workshop build, and `npm pack --dry-run` pass in CI.

Even so, packaging this project did not mean migrating `liyuk.com` off Giscus. After finishing the preview prototype, I checked my Giscus threads and saw readers were already commenting and reacting with GitHub accounts. With a small personal blog audience, there is no statistically useful A/B split to prove whether removing login would actually generate more thoughtful discussion. Meanwhile, the cost of switching is concrete: even with `migrate:giscus` importing old threads by `article_key`, existing readers would lose native GitHub thread notifications, and I would take on manual moderation for every anonymous submission plus ongoing maintenance for an external reply mailer.

This repository exists for static-site authors who actually run into the GitHub login wall or miss Cusdis, with explicit boundaries on what it will not do:

- **Audience already active on GitHub with zero need for database ops:** Stay on **Giscus**.
- **Rich Markdown, image uploads, multi-moderator RBAC, or sybil-resistant likes:** Likes here use a weak browser-local `visitor_token` (clearing storage or switching devices lets someone like again), and comments stay plain text; use **Garrul**, **Remark42**, or **Hyvor Talk** instead.
- **Mid- or large-scale UGC moderation, dual-zone lexicons, and search/AI retraction:** That belongs in [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine), outside a static-blog widget.

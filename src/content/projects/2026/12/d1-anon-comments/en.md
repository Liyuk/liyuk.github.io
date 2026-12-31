---
title: "d1-anon-comments: Zero-Login Comments and Likes for Static Sites on Cloudflare D1"
seoTitle: "d1-anon-comments: Cloudflare D1 Static Site Comments"
description: "A Cloudflare Workers and D1 kit for anonymous comments and likes on static sites: single-batch 1V hydration, orphan-safe deletion, canonical bilingual keys, split mail transports, and free-tier capacity math."
primaryQuery: "cloudflare d1 static site comments"
searchIntent: project
relatedQueries: ["giscus alternative anonymous comments", "cusdis archived replacement", "cloudflare workers d1 comment system", "static blog comments free tier budget"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: maintained
repositoryUrl: https://github.com/Liyuk/d1-anon-comments
websiteUrl: https://liyuk.github.io/d1-anon-comments/
highlight: "Open source · Cloudflare D1 comment kit"
hero:
  src: /images/projects/d1-anon-comments/hero.webp
  alt: "d1-anon-comments Cloudflare Edge Workshop showing a static blog post embedded with the article like button and anonymous comment form on the left, and the deploy guide trigger, pending moderation queue, and bilingual route check on the right"
  caption: "The Cloudflare Edge Workshop (v1.2.0): an in-browser D1 simulation for static blog embeds, bilingual route normalization, and moderation flows."
draft: false
tags: [open-source, typescript, static-site, privacy, community, capacity-planning, astro, architecture]
translationKey: 2026/12/d1-anon-comments
---

Adding comments to a static blog usually forces an awkward trade-off. **Giscus** is easy to run because it needs no database, yet it shuts out readers who do not have a GitHub account or will not authorize OAuth just to leave a quick reply. Self-hosted alternatives like **Remark42** and **Waline** restore anonymous or multi-provider login, only to drag an always-on VPS, Docker container, or external database back into what used to be a purely static deployment. Earlier, in [Building an Anonymous Comments MVP with AI](/en/writing/2026/10/comments-and-likes-for-a-static-blog/), I built a Cloudflare Workers and D1 prototype for zero-login comments and likes, wired directly into my blog's feature flags with a known orphan-row risk on deletion. Because it lived inside that site repo, another static blog such as [Fourfold](/en/projects/2026/08/astro-fourfold/) could not pick it up cleanly.

When I revisited that code in the second half of 2026, the set of lightweight comment tools had thinned out further. **Cusdis** (2,773 GitHub stars), long the reference point for tiny, zero-login, moderation-first embeds, was archived by its author in July 2026, and `cusdis.com` went offline near the end of the year. Checking the remaining options side by side made the gaps clear: **Disqus** needs zero server ops, but its free tier injects ads and third-party trackers while still asking guests for an email address; **Waline** has rich plugins, yet ships a ~100 KB client with Markdown/HTML parsing (`CVE-2026-64671`, a stored XSS bug in `@waline/client <= 3.16.3`, was disclosed in December 2026) under a GPL-2.0 license that feels heavy for plain-text personal blogs; **Twikoo**'s `twikoo-cloudflare` port strips `jsdom` and `nodemailer` to squeeze under the 1 MiB Worker bundle limit and does not normalize trailing slashes by default (`/post` and `/post/` split into separate threads); **Remark42** (Go + BoltDB) and **Artalk** (Go + SQLite/Postgres) both assume you already run a VPS; **Garrul** (Apache-2.0) covers full-featured D1 comments if you want to wire KV, Turnstile, and Workers AI; and `astro-d1-comments` cannot run on `output: 'static'` Astro builds because it requires the `@astrojs/cloudflare` SSR adapter.

So I pulled the SQL migrations, bounds, and quota math out of that prototype into a standalone MIT repository, [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments) (`v1.2.0`), paired with a static [Cloudflare Edge Workshop](https://liyuk.github.io/d1-anon-comments/). The package runs on Node 24 and strict TypeScript without third-party runtime npm packages, and `<d1-anon-comments>` compiles to roughly `8.5 KB` gzipped.

## Four edge guards in one Workers and D1 request flow

The edge flow keeps the path from static HTML through the Worker and D1 to owner moderation and async reader notifications deliberately thin:

```mermaid
flowchart LR
    StaticSite["Static Site (Astro / Hugo / HTML)"] --> Widget["Web Components (d1-anon-comments + d1-article-like)"]
    Widget -- "GET /api/comments (1V)" --> Worker["Cloudflare Worker API"]
    Widget -- "d1-anon:hydrated (0 extra reads)" --> LikeBtn["Standalone Article Like"]
    Worker -- "1 env.DB.batch([5 queries])" --> D1[("Cloudflare D1 (SQLite)")]
    Worker -- "POST pending alert (free)" --> OwnerMail["OwnerAlertTransport (send_email)"]
    D1 -- "AFTER UPDATE trigger" --> Notices["reply_notices queue"]
    Cron["Cron Trigger (*/5)"] -- "Claims + 5x retry + HMAC unsub" --> ReaderMail["ReaderReplyTransport (Resend / Webhook / None)"]
```

Turning the prototype into a reusable kit meant locking down four guards where a looser design fails quickly after launch:

First, **pack initial page hydration into one `env.DB.batch([5 statements])` call (`1V`) instead of banking on the Cache API to absorb `3V`.** The original prototype made three separate requests on page load: the comment list, the thread's article-like count, and the standalone like button (`R = 3V + C + L + O`). I initially assumed edge caching would absorb most of the quota, until reading Cloudflare Workers Free pricing closely: **Workers Cache API hits still count toward the 100,000 free requests/day cap**. Caching spares D1 row reads, not Worker invocations. `GET /api/comments` now bundles keyset-paginated root comments, two-level replies (with `replyToNickname`), approved totals, article likes, and comment likes into a single `env.DB.batch` round-trip, then dispatches a `d1-anon:hydrated` DOM event so `<d1-article-like>` hydrates at zero extra requests (`1V`).

Second, **protect against spam bursts and XSS with salted IP rate limits and `.textContent`.** Anonymous submission does not mean unguarded endpoints: payloads are capped at `8,192 B`, comment bodies at `4,000` characters, and nicknames at `40` characters (defaulting to a neutral server-generated handle when empty), while write endpoints hash client IPs with `IP_HASH_SALT` and return HTTP `429` above short-window thresholds. On the client, `<d1-anon-comments>` renders user input solely through native `.textContent` with no Markdown HTML sanitizer, keeping the bundle near `8.5 KB` and eliminating parser bypasses like `CVE-2026-64671`. Frontend, API, and the Giscus importer share `normalizeArticleKey(path, locales)` to strip origins, query strings, trailing-slash drift, and `/en/` prefixes so bilingual translations share one thread.

Third, **split owner alerts from reader reply emails and hide the opt-in checkbox when set to `none`.** Cloudflare Workers Free's native `send_email` binding fails with `E_RECIPIENT_PLAN_RESTRICTED` if you try to send to arbitrary reader addresses instead of verified owner addresses. Combining both flows into one sender either throws errors in production or collects emails you cannot deliver to. Here, `OwnerAlertTransport` stays at \$0 via `send_email`, while `ReaderReplyTransport` is configured separately as `none | resend | mailchannels | webhook`. When it is `none`, the API returns `replyNotificationsEnabled: false` and the Web Component hides the reply-notice checkbox automatically.

Fourth, **cover SQLite's disabled `recursive_triggers` with `[deleted]` tombstones and explicit `cascade=true` purges.** SQLite and D1 disable `recursive_triggers` by default, which means deleting a parent comment via `ON DELETE CASCADE` skips `AFTER DELETE` triggers on cascaded child replies and leaves dangling rows in the polymorphic `likes` table. Alongside triggers in `migrations/0001_init.sql`, the moderation API branches cleanly: deleting an approved root comment that already has approved replies converts it into a `[deleted]` tombstone (scrubbing nickname, body, notification email, and self-likes while preserving child context), whereas `cascade=true` or leaf deletion runs an atomic `env.DB.batch([...])` purge across all matching polymorphic `likes` and `reply_notices`.

To test the flow without touching a live account, the workshop ships a deterministic fixture: 3 bilingual threads exported from Giscus GraphQL, 2 approved anonymous comments (with Alice Lin opted into reply notifications), 2 pending submissions (a legitimate reply from Kenji T. and one spam link), plus 28 article likes and 18 comment likes. Opening the **Moderation** drawer and approving Kenji T.'s reply fires the D1 `AFTER UPDATE` trigger into `reply_notices`; clicking **Run Cron Flush (*/5)** previews the outgoing email or webhook JSON payload with a signed HMAC-SHA256 unsubscribe link, and simulating an unsubscribe clears `notification_email` and marks unsent notices as `cancelled`.

![d1-anon-comments Owner Moderation Drawer showing a pending spam item, free send_email owner alert preview, reader reply queue with HMAC unsubscribe URL, and batch SQL telemetry](/images/projects/d1-anon-comments/moderation-drawer.webp)

*The Owner Moderation Drawer tracks publication visibility (`comments.status`) separately from delivery state (`reply_notices.status`) so mail delays or errors never block moderation.*

## Doing the Cloudflare Free-tier math at 65,000 PV/day

Most comment widgets look fine at low traffic and only hit limits when a post goes viral in one afternoon. The **Free-Tier Capacity** tab in the workshop (backed by the CLI `budget` command) models those numbers before you deploy.

Consider a **65,000 PV/day** spike with a **60% scroll-to-comments rate** (`V = 39,000` widget loads), `25` new comments, and `90` likes against Cloudflare's daily free allowances (`100,000` Worker requests, `5M` D1 rows read, and `100k` D1 rows written). An unbatched `3V` architecture (`R = 3V + C + L + O`) fires `117,431` Worker requests from hydration and activity alone (`117.43%`, breaching the 100k cap on day one), and missing composite indexes push table scans to `43.29M` rows read/day against the `5M` cap. Switching to `1V` batching and the three composite indexes in the migration drops that exact spike to `39,431` Worker requests/day (`39.43%`) and `1.46M` D1 rows read/day (`29.27%`), staying inside free-tier limits.

![d1-anon-comments Free-Tier Capacity Calculator comparing batched 1V reads against unbatched 3V reads during a 65k PV/day spike](/images/projects/d1-anon-comments/capacity-calculator.webp)

*Capacity comparison: the green `1V` batched and indexed path stays below 40% of daily request and row-read caps while the red `3V` unindexed path breaches both.*

## Testing locally with node:sqlite and mounting into Fourfold

Before changing any deployment config, you can exercise the interaction model in the static workshop at `https://liyuk.github.io/d1-anon-comments/`: post comments under the sample article to trigger the salted-IP `429` probe, toggle `/en/` routes to watch `article_key` normalization, run Cron flushes and unsubscribes in the drawer, or open the **Deploy Guide** modal for copyable snippets.

Without a Cloudflare account, Node 24's built-in `node:sqlite` runs the real `migrations/0001_init.sql` schema, triggers, and `EXPLAIN QUERY PLAN` composite-index assertions across all **17** unit and contract tests:

```bash
# Run strict TypeScript checks, build, 17 node:sqlite contract tests, and workshop bundle
npm ci && npm run typecheck && npm run build && npm test && npm run build:demo

# Estimate Cloudflare Free-Tier quota usage (1V vs 3V)
node bin/d1-anon-comments.mjs budget --pv 65000 --load-rate 0.6 --comments 25 --likes 90

# Convert exported GitHub Discussions / Giscus GraphQL JSON into normalized D1 SQL seed
node bin/d1-anon-comments.mjs migrate:giscus --input giscus-export.json --out seed-giscus.sql
```

Deploying the Worker and D1 backend for a static Astro site such as [Fourfold](/en/projects/2026/08/astro-fourfold/) (`output: 'static'`) takes three setup steps plus terminal moderation commands:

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

On the static site side, the build stays completely static: drop `d1-anon-comments/astro` (`packages/astro/AnonComments.astro`) into Fourfold's article layout as `<Comments slug={slug} />`, or load `<d1-anon-comments>` and `<d1-article-like>` from `d1-anon-comments/web` in Hugo or plain HTML.

## Why my own main site still runs on Giscus

Even with `v1.2.0` (MIT) packaged and passing all 17 `node:sqlite` contract tests, workshop builds, and `npm pack --dry-run` in CI, `liyuk.com` itself still runs on Giscus.

The reason has nothing to do with missing features. After finishing the October prototype, I checked my actual Giscus threads and saw real readers already commenting and reacting with GitHub accounts. On a personal blog with modest traffic, there is no statistically valid A/B split to prove that dropping login would bring more thoughtful discussion. Meanwhile, the cost of switching is concrete: even when `migrate:giscus` imports old threads by `article_key`, existing readers lose their GitHub notification loop, and every anonymous submission plus ongoing external reply-mailer upkeep falls on me to moderate and maintain.

This kit is built for static-site owners whose readers actually hit the GitHub login wall or who want a clean replacement for Cusdis, with clear limits on what it will not become:

- **Audience already active on GitHub with no appetite for database ops:** Stay on **Giscus**.
- **Rich Markdown, image uploads, multi-moderator RBAC, or sybil-resistant likes:** Comments stay plain text and likes rely on a weak browser-local `visitor_token` (clearing storage or switching devices lets someone like again); pick **Garrul**, **Remark42**, or **Hyvor Talk** instead.
- **Mid- or large-scale UGC moderation queues, dual-zone lexicons, and search/AI retraction:** That scope lives outside a lightweight blog widget, in [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine).

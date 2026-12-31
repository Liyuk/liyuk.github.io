---
title: "comment-101-engine: Turning Comment Systems 101 into Four Reproducible Scale Outages"
seoTitle: "Comment Governance & Retraction Lab: comment-101-engine"
description: "An interactive engineering lab accompanying Comment Systems 101: a pure-TypeScript in-memory reference kernel reproducing non-boolean moderation, dual-zone lexicons, five-surface retraction, single-flight shielding, and anti-brigading ranking in the browser and CLI."
primaryQuery: "comment system moderation state machine retraction"
searchIntent: project
relatedQueries: ["comment outbox retraction search AI summary", "hot thread single-flight sharded counters", "dual-zone moderation lexicon design", "comment-101-engine vs d1-anon-comments"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/comment-101-engine
websiteUrl: https://liyuk.github.io/comment-101-engine/
highlight: "Open source · 4-outage interactive lab"
hero:
  src: /images/projects/comment-101-engine/hero.webp
  alt: "The comment-101-engine interactive outages lab showing the companion-pick contrast with d1-anon-comments at the top and four production comment outage drills below"
  caption: "The Four Production Comment Outages Lab (v1.3.0, Seed = 20261214). The pure-TypeScript kernel runs directly in the browser to contrast naive implementations against the full architecture."
draft: false
tags: [open-source, typescript, systems-design, governance, metrics, reproducibility]
translationKey: 2026/12/comment-101-engine
---

**If you just want a working anonymous comment box on a static blog in ten minutes, use [`d1-anon-comments`](https://github.com/Liyuk/d1-anon-comments).** [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine) (`v1.3.0`, MIT license) is the interactive scale-outage lab accompanying [Comment Systems 101](/en/writing/2026/10/comment-101/), [Comment Systems 101 (4): Ranking, Moderation, and Governance](/en/writing/2026/10/comment-101-governance/), and [Comment Systems 101 (5): Data Models, Cleaning, and Algorithms](/en/writing/2026/10/comment-101-architecture/): a Node 24 + pure-TypeScript in-memory kernel with no third-party runtime packages and a bilingual [browser lab](https://liyuk.github.io/comment-101-engine/) where you can toggle the four production failures that break comment systems under real traffic (`💥 Watch Naive Break` vs. `🛡️ Run Fixed Engine`).

## Four Production Outages in Practice

Starting on Day 1 with a single wide table—`comments(id, target_id, body, approved, likes, reply_count)`—works until concurrency, asynchronous moderation, and downstream search indexes arrive together and fail four ways at once:

**Outage 1: Boolean deletion and one global regex wipe anti-scam guides while resurrecting deleted spam.**
In naive mode, a global regex flags an anti-scam quote warning readers about `"Add me on WeChat wx_refund99 for private refund"` as `deleted = true`, wiping the article itself; a real 50-minute wait dining critique flips to `hidden = true` on merchant complaint; and a `v1` classifier callback arriving ten seconds late executes `UPDATE comments SET is_deleted=0` right after the user edited to `v2` or deleted the comment. The fixed engine keeps provenance metadata on `CommentObject`, moves reply links to `CommentRelation` (enforcing `depth <= 1` on restaurant POIs while keeping `replyToUserId`), and models moderation as a four-axis `ModerationCase` (`lifecycle × visibility × riskTier × appealStatus`). Writes check `expectedVersion`, lexicons split into `content_zone` and `comment_zone` (with expiring allowlists and obfuscation normalization), and `ModerationClassifier` swaps cleanly without relying on Jigsaw Perspective API ahead of its December 31, 2026 shutdown. The run produces `0/3` false positives in `content_zone`, `100%` containment into `author_only_shadow` in `comment_zone`, `3/3` preserved negative reviews (merchant disputes stay `merchant_disputed_visible`), and `50/50` rejected stale `v1` callbacks.

**Outage 2: Primary-table deletes leave 4 of 5 downstream read surfaces serving ghost text.**
Flipping `is_deleted = true` on the primary table without emitting propagation events leaves a retracted `"20分钟"` (`20 min`) wait-time review exposed on `4/5` downstream surfaces: read cache, notification previews, search index, and AI summaries. In the fixed run, editing the review and then deleting it appends monotonic `(objectVersion, seq)` outbox events inside the same transaction, updating **Read Cache**, **Sharded Counters**, **Notification Previews**, **Search / Vector Index**, and **AI Summary & GEO Citations** together. Searching `"20分钟"` drops to `0` hits, notification previews scrub to `[Comment retracted — content unavailable]`, AI summaries drop the stale citation, `50` replayed `v1` events are blocked by watermark, and `p95` propagation stays under `0.05 ms` (`0` leaks across `30` retraction ops / `435` deliveries).

![comment-101-engine Outage 2 five-surface retraction lab view comparing naive code leaking across 4 of 5 downstream surfaces against atomic outbox propagation with zero leaks](/images/projects/comment-101-engine/outage-cascade.webp)
*Outage 2 comparison: after editing and deleting a 20-minute wait review, naive code leaks across 4 of 5 read surfaces while the outbox clears all five together.*

**Outage 3: A `500 → 1,200 QPS` viral burst locks rows and drifts counters by `-37`.**
Under a cold-cache burst, naive code fires `500` concurrent `SELECT COUNT(*)` queries and contends on single-row `UPDATE likes = likes + 1`, pushing `p99` to `1,840 ms`, dropping updates to `-37` drift, and duplicating or skipping rows under offset pagination. The fixed engine uses single-flight coalescing to collapse `500` concurrent reads into `1` backend query (`99.8%` collapse; `p99 54.3 ms` in the browser simulation, `p95 < 10 ms` in the Node benchmark), spreads `120` writes (`20` retries) across `8` idempotent shards to reach `0` drift, and paginates with a `(sortScore, commentId)` composite cursor. When `MockMLClassifier` trips the circuit breaker (`OPEN`), unverified external-link comments fail closed to `pending_manual` while verified low-risk comments pass through rule checks for async review.

![comment-101-engine Outage 3 hot-thread single-flight and 8-shard counter lab view collapsing 500 concurrent reads into 1 query with zero counter drift](/images/projects/comment-101-engine/hot-thread.webp)
*Outage 3 comparison: single-flight read coalescing with 8-shard idempotent writes eliminates row-lock contention and `-37` drift.*

**Outage 4: Early-bird noise and 180 coordinated downvotes bury a verified answer at `#9`.**
Under naive `upvotes - downvotes`, `180` coordinated downvotes push a verified visit review with `42` organic helpful votes down to `#9` (`-138`), `"First! Looks ok"` takes `#1` on `26` early votes, and vote-ring noise inflates a naive Composite Engagement Score (CES) by `+281.5%`. The engine scores SimHash / 3-gram Jaccard near-duplicate clusters and vote-rings (`6` accounts quarantined, `18` manipulated votes stripped) separately from text toxicity, then ranks with a Wilson lower bound, time decay, and evidence weighting so the verified answer holds `#1` while non-compensatory gates block the gamed CES run at `Stage 1/4`.

| Outage Scenario | Where Naive Code Breaks | Engine Fix | Source Module |
| --- | --- | --- | --- |
| Boolean delete + single regex | Wipes guides & honest critiques; `v1` callbacks resurrect deleted spam | Object/Relation/Case split + `expectedVersion` + dual-zone lexicons | `src/governance/{state-machine,risk}.ts` |
| Ghost text across 5 surfaces | Primary-table delete leaks on cache/notifs/search/AI (`4/5`) | Monotonic `(objectVersion, seq)` outbox across all 5 surfaces | `src/pipeline/propagation.ts` |
| Viral thread lockup & drift | `500` reads hit `COUNT(*)` (`p99 1,840 ms`), `-37` counter drift | Single-flight (`500→1`) + 8 shards + composite cursor + breaker | `src/runtime/hot-thread.ts` |
| Brigading & early-bird gaming | `180` downvotes bury verified post to `#9`; CES jumps `+281.5%` | Behavioral quarantine + Wilson + evidence rank + `Stage 1/4` gate | `src/metrics/evaluation.ts` |

Existing tools left a gap for deterministic outage replay: lightweight self-hosted widgets (`Remark42`, `Artalk`, `Isso`, `Coral`) fold moderation into booleans or integers without a five-surface outbox (`Coral` also couples built-in toxicity to Perspective API ahead of its year-end shutdown), `Discourse` and `ROOST Osprey / Coop` bring either a full forum monolith or six-plus infrastructure components with no comment-depth primitives, and hosted moderation services (`FastComments`, `Hyvor Talk`, `Checkstep`) neither expose host-side multi-projection retraction state machines nor let you deterministically replay all four races locally from a fixed seed.

## Run the Local Benchmark, and What This Kernel Is Not

Open the [interactive outages lab](https://liyuk.github.io/comment-101-engine/) (`EN / 中文` toggle) to inspect live metric diffs across all four outages, or run the `Seed = 20261214` benchmark, lexicon evaluator, and full verification suite locally on Node 24+ (or import `createSeededEngine()` directly):

```sh
npx --yes comment-101-engine bench
npx --yes comment-101-engine eval --surface comment_zone --text "加我微信 wx_refund99"
git clone https://github.com/Liyuk/comment-101-engine.git && cd comment-101-engine && npm ci && npm run check
```

Be clear on what this repository is not: **it is a pure-TypeScript in-memory reference kernel and synthetic benchmark sandbox, not a hosted SaaS or a production Postgres/Redis driver.** Multi-instance deployment still requires wiring `ShardedCounterStore` and `OutboxPropagator` to real databases, caches, and search clusters (search here is an in-memory bilingual inverted index, and `MockMLClassifier` is an offline simulator—production requires `BYOKModerationAdapter`). It also omits drop-in blog comment UIs (use [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments) for simple sites), full forum portals, human moderation queues, and audio/video CSAM hashing. Real false-positive lexicon cases or race bugs are welcome as issues in the [GitHub repository](https://github.com/Liyuk/comment-101-engine).

---
title: "comment-101-engine: An Interactive Lab for Comment Governance and Five-Surface Retraction"
seoTitle: "Comment Governance & Retraction Lab: comment-101-engine"
description: "The interactive engineering and teaching lab companion to Comment Systems 101: a zero-dependency pure-TypeScript in-memory kernel reproducing four scale outages across non-boolean moderation, dual-zone lexicons, five-surface retraction, single-flight shielding, and anti-brigading ranking."
primaryQuery: "comment system moderation state machine retraction"
searchIntent: project
relatedQueries: ["comment outbox retraction search AI summary", "hot thread single-flight sharded counters", "dual-zone moderation lexicon design", "comment-101-engine vs d1-anon-comments"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/comment-101-engine
hero:
  src: /images/projects/comment-101-engine/hero.webp
  alt: "The comment-101-engine interactive outages lab showing the companion-pick contrast with d1-anon-comments at the top and four production comment outage drills below"
  caption: "The Four Production Comment Outages Lab (v1.3.0, Seed = 20261214). The workbench runs the pure-TypeScript kernel in the browser to contrast naive implementations against the full architecture."
draft: true
tags: [open-source, typescript, systems-design, governance, metrics, reproducibility]
translationKey: 2026/12/comment-101-engine
---

After finishing the [Comment Systems 101 series](/en/writing/2026/10/comment-101/), I felt prose and static architecture diagrams still left a gap. The essays repeatedly argue that moderation cannot sit in a single boolean, articles and comment threads cannot share one keyword blacklist, and edits or deletions must retract across search, notification previews, and AI summaries together. Yet without something to run, it is hard to get a feel for how a stale moderation callback sent ten seconds earlier actually resurrects a comment the user just deleted.

Before anything else, it helps to separate the two companion repositories so you pick the right tool: **if you just want a working anonymous comment box on a static blog in ten minutes, use [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments)**. [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine) (`v1.3.0`, MIT license) is the **interactive engineering and teaching lab** built alongside *Comment Systems 101*. It pairs a zero-runtime-dependency Node 24 and pure-TypeScript in-memory kernel with a bilingual [browser outages lab](https://liyuk.github.io/comment-101-engine/) where you can reproduce and stress-test the four production outages that break comment systems once traffic scales.

## Four scale outages and the design decisions behind them

Many teams start on Day 1 with one wide table: `comments(id, target_id, body, approved, likes, reply_count)`. That holds up under light traffic, then tangles four failure modes together as soon as concurrency, asynchronous moderation, and downstream consumers arrive: delayed callbacks overwrite newer edits, anti-scam articles quoting solicitation scripts get flagged, deleted comments linger in search and AI summaries for days, and a viral thread's `SELECT COUNT(*)` locks up the database.

This diagram maps how `comment-101-engine` separates the write plane, governance plane, hot-thread runtime, and five-surface retraction outbox inside its in-memory reference kernel:

```mermaid
flowchart LR
    Write["Write Plane: CommentObject / Relation / UserReaction"] -->|"expectedVersion + idempotencyKey"| Gov["Governance Plane: 12-State Machine"]
    Lex["Dual-Zone Lexicon + Pluggable Classifier"] --> Gov
    Anti["Anti-Manipulation: Brigading / SimHash / Vote-Ring"] --> Runtime["Hot-Thread Runtime: Single-Flight + 8 Shards + Breaker"]
    Gov -->|"Atomic Commit"| Outbox["Transactional Outbox (objectVersion, seq)"]
    Outbox --> P1["1. Read Cache"]
    Outbox --> P2["2. Sharded Counters"]
    Outbox --> P3["3. Notification Previews"]
    Outbox --> P4["4. Search & Vector Index"]
    Outbox --> P5["5. AI Summary & GEO Citations"]
```

Across the four outage modules, each piece reverses a Day-1 shortcut:

**1. Non-boolean moderation state machine and dual-zone lexicon (`src/governance/state-machine.ts`, `src/governance/risk.ts`).** The engine keeps immutable revision history and decomposed provenance metadata on `CommentObject` (never a binary `is_ai` flag), moves reply links into `CommentRelation` (enforcing `depth <= 1` on restaurant POI threads while preserving `replyToUserId`), and splits moderation into `ModerationCase` across four orthogonal axes (`lifecycle × visibility × riskTier × appealStatus`). Every edit and moderation callback requires an `expectedVersion`: when a stale `v1` classifier callback arrives after a user has edited a comment to `v2` or deleted it, the state machine rejects the transition and logs it in `rejectedCallbacks` (`50/50` stale callbacks blocked in fuzz testing, with `0` resurrections). Merchant disputes set `visibility` to `merchant_disputed_visible` and open a review case without hiding genuine negative reviews, matching the rules in [Comment Systems 101 (4): Ranking, Moderation, and Governance](/en/writing/2026/10/comment-101-governance/).

Risk screening splits `content_zone` and `comment_zone` into separate lexicon tables backed by expiring scoped allowlists and obfuscation normalization. When an anti-scam guide quotes `"警惕骗局：加我微信 wx_refund99"` inside `content_zone`, it stays `public` (`0/3` false positives); the exact same string submitted to `comment_zone` hits `comment.off_platform_solicitation` and drops into `author_only_shadow` (`100%` recall), while real negative dining reviews remain `public` (`3/3` preserved). The `ModerationClassifier` interface swaps cleanly between `RuleBasedClassifier`, `MockMLClassifier`, and `BYOKModerationAdapter`, keeping the engine independent of Jigsaw Perspective API ahead of its December 31, 2026 shutdown.

**2. Five-surface transactional outbox retraction (`src/pipeline/propagation.ts`).** Flipping `is_deleted = true` only on the primary table leaves `4/5` downstream read surfaces serving ghosted claims in the simulation. Following the contract in [Comment Systems 101 (5): Data Models, Cleaning, and Algorithms](/en/writing/2026/10/comment-101-architecture/), every authoritative write appends a monotonic `(objectVersion, seq)` outbox event that updates **Read Cache**, **Sharded Counters**, **Notification Previews**, **Search / Vector Index**, and **AI Summary & GEO Citations** together. Once a comment is edited or deleted, searching the retracted wait time returns `0 hits`, notification previews scrub to `[Comment retracted - content unavailable]`, AI summaries strip the stale citation immediately, `50` replayed `v1` events are dropped by the watermark, and `p95` propagation latency stays under `0.05 ms`.

![comment-101-engine Outage 2 five-surface retraction lab view comparing naive code leaking across 4 of 5 downstream surfaces against atomic outbox propagation with zero leaks and five dropped stale replays](/images/projects/comment-101-engine/outage-cascade.webp)
*Outage 2 comparison: after editing and deleting a review mentioning a 20-minute wait, naive code leaks across 4 of 5 read surfaces while the outbox clears all five together.*

**3. Hot-thread single-flight shield and 8-shard counters (`src/runtime/hot-thread.ts`).** Under a cold-cache viral burst of `500-1,200 QPS`, naive reads hammer `SELECT COUNT(*)` while single-row `UPDATE likes = likes + 1` writes create row-lock contention (`p99 1,840 ms` in simulation, with concurrent retries drifting the counter by `-37`). The engine collapses `500` concurrent reads into `1` backend query via single-flight coalescing (`99.8%` collapse; `p99 54.3 ms` in the browser simulation, `p95 < 10 ms` in the Node benchmark), spreads reaction toggles across `8` shards reconciled with `idempotencyKey` (`120` concurrent writes including `20` retries finish at `0` drift), and paginates with a composite `(sortScore, commentId)` cursor so rows neither duplicate nor disappear. When the simulated ML classifier trips the circuit breaker (`OPEN`), unverified comments with external links fall back to `pending_manual`, while low-risk comments with verified visits pass through rule checks and queue for async audit.

![comment-101-engine Outage 3 hot-thread single-flight and 8-shard counter lab view collapsing 500 concurrent reads into 1 query with zero counter drift and 50 blocked stale callbacks](/images/projects/comment-101-engine/hot-thread.webp)
*Outage 3 comparison: single-flight read coalescing paired with 8-shard idempotent write-behind counters against naive row locks and counter drift.*

**4. Anti-brigading Wilson ranking and CES-trap guardrails (`src/metrics/evaluation.ts`).** Behavioral anti-manipulation (burst brigading, 64-bit SimHash and 3-gram Jaccard near-duplicate clusters, and vote-rings, quarantining `6` sockpuppet accounts and stripping `18` manipulated votes in the suite) is scored separately from text toxicity, then combined with a Wilson lower bound, time decay, and structured evidence weighting. In Outage 4, 180 coordinated downvotes push a verified answer down to `#9` under naive sorting, while Wilson plus trust keeps it at `#1`. The evaluation module also enforces non-compensatory stage gates: when synthetic vote-ring traffic inflates a naive Composite Engagement Score (CES) by `+281.5%`, the guardrail blocks the experiment at `Stage 1/4` instead of mistaking brigading for product lift.

## Why existing comment widgets or Trust & Safety suites were not enough

Reviewing active open-source and commercial tools in December 2026 showed a clear split where each side missed half of the problem:

| Category | Representative Tools | Why they fell short for these constraints |
| --- | --- | --- |
| **Lightweight self-hosted widgets** | `Remark42`, `Artalk`, `Isso`, `Coral` | Collapse moderation into booleans or integers, keep counters on comment rows, and lack a five-surface retraction outbox. `Coral` also ties built-in toxicity to Perspective API (sunsetting December 31, 2026) and uses a single global word list. |
| **Full forum monolith** | `Discourse` | Heavy Rails, Postgres, Redis, and Sidekiq stack (~4 GB RAM) designed as a standalone forum rather than an embeddable data and governance layer for articles, POIs, or SKUs. |
| **Open-source Trust & Safety suites** | `ROOST Osprey` & `Coop` | Bundle six or more heavy infrastructure dependencies (Kafka, Druid, ClickHouse, Scylla) with zero comment, thread, cursor, or POI domain primitives. |
| **Commercial SaaS & external APIs** | `FastComments`, `Hyvor Talk`, `Deploy`, `Alice / Checkstep` | Closed-source hosted widgets or stateless external classification/compliance layers that do not own host-side multi-projection retraction or dual-zone rule versioning. |

Going with the simpler engineering fallback ("one Postgres `comments` table + an `approved` boolean + a nightly index rebuild") is easy in week one, then runs into two hard limits. One boolean cannot distinguish unscreened, overturned, and user-deleted states when an async callback arrives late, and nightly batch rebuilds leave retracted wait times or false claims live inside notifications, search, and AI summaries for hours.

## Honest boundaries and explicit non-goals

To keep deterministic reproduction fast and self-contained, the project holds strict boundaries:

- **It is a pure-TypeScript in-memory reference kernel and synthetic benchmark sandbox (`Seed = 20261214`), not a hosted SaaS or a production Postgres/Redis driver.** The sharded structures and transaction boundaries are explicit in code, so multi-instance production deployment still requires wiring `ShardedCounterStore` and `OutboxPropagator` to your own PostgreSQL and Redis instances.
- **The built-in `MockMLClassifier` is a deterministic semantic simulator for offline reproducibility.** Production use requires plugging a real key or inference gateway into `BYOKModerationAdapter`, and the search projection is an in-memory bilingual inverted index rather than a dedicated search cluster.
- **Explicit non-goals:** No drop-in multi-theme frontend widget for personal blogs (use [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments) for that), no full discussion forum portal, no 24/7 BPO review operations or statutory DSA/OSA filing tools, and no video/audio frame extraction or CSAM media hashing.

## How to use it

**30-second browser demo:** Open the [interactive outages lab](https://liyuk.github.io/comment-101-engine/) (switch `EN / 中文` at the top right, or open `?lang=en` / `?lang=zh` directly), pick any of the four production outages, and toggle between `💥 Watch Naive Break` and `🛡️ Run Fixed Engine` to inspect live metrics and jump straight to the underlying `src/` module.

**Local CLI and TypeScript usage (Node >= 24, zero runtime dependencies):**

```sh
# Run the deterministic Seed=20261214 benchmark and dual-zone lexicon check
npx --yes comment-101-engine bench
npx --yes comment-101-engine eval --surface comment_zone --text "加我微信 wx_refund99"
```

To clone the repository and run the full verification suite (typecheck, `dist/` build, `18/18` unit and integration tests, and the benchmark):

```sh
git clone https://github.com/Liyuk/comment-101-engine.git
cd comment-101-engine
npm ci
npm run check
npm run build:demo
```

You can also import the exported kernel modules directly in TypeScript:

```ts
import { createSeededEngine } from 'comment-101-engine';

const engine = await createSeededEngine();
const verdict = engine.lexicon.evaluate({
  body: '加我微信 wx_refund99',
  surface: 'comment_zone',
});
```

If you run into a real-world moderation race or lexicon false positive in your own comment system, feel free to open an issue in the [GitHub repository](https://github.com/Liyuk/comment-101-engine).

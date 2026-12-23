---
title: "Five Engineering Axioms for Personal AI Software Factories: 2025–2026 Ecosystem Reflection, Control-Plane Design, and SoloSteward's 574-PR Evidence"
description: "Structured around five falsifiable axioms—control-plane dynamics, anti-board minimalism, attention SNR, cost and rule offloading, and safe self-evolution—combining a 22-system comparison, Regime Map, 517-PR git forensics, and Steelman stress-testing."
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-22
version: "0.3"
status: working-paper
locale: en
translationStatus: reviewed
translationKey: 2026/12/solosteward-ai-software-factory-research
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
tags: [ai, agent-systems, coding-agent, software-engineering, architecture, governance, measurement, reproducibility]
citationUrls:
  - "https://arxiv.org/html/2610.14224v1"
  - "https://arxiv.org/html/2611.21784v1"
  - "https://arxiv.org/abs/2611.25673"
  - "https://www.alphaxiv.org/abs/2407.16741"
  - "https://github.com/Liyuk/solosteward"
relatedProjects:
  - 2026/12/solosteward
seoTitle: "Five Engineering Axioms for Personal AI Software Factories"
primaryQuery: "personal AI software factory control plane design"
searchIntent: essay
relatedQueries:
  - "Light Factory engineering architecture"
  - "autonomous coding agent MTBI benchmark"
  - "SoloSteward 574 PR self-hosting study"
takeaways:
  - "Unreviewed dark factories and unbounded coding-agent loops degrade codebases or exhaust budgets within 3–4 months; a sustainable personal 24/7 software factory needs an explicit control plane."
  - "For solo engineers, heavy multi-lane boards tax attention more than coding itself; anti-board minimalism, attention SNR discipline, and pushing deterministic checks into scripts and gates are prerequisites."
  - "A 22-system comparison and 574-PR SoloSteward self-hosting history validate these boundaries locally, while multi-language cross-repo generalization and cross-harness fallback chains remain open."
---

## Abstract

Between 2025 and 2026, AI coding systems crossed the threshold from single-function completion into the **Operating-Model Software Factory** cycle. Yet frontline engineering practice kept surfacing counterintuitive failures: human-free "Dark Factories" accumulated unmaintainable codebase decay after 3–4 months; company-wide rollouts of unbounded coding loops burned annual AI budgets in four months; and heavy team-oriented agent boards imposed more operational and state-sync overhead on solo developers than coding itself.

Synthesizing source-level analysis of **22 representative 2025–2026 systems**, ablation data from `google-research/harness2` (`arXiv:2610.14224`) and related benchmarks, seven core architectural discussions (`#106`, `#172`, `#397`, `#478`, `#551`, `#732`, `#878`) in **SoloSteward** ([`Liyuk/solosteward`](https://github.com/Liyuk/solosteward), formerly `roundtable-work`), empirical logs from **574 merged PRs (542 delivered autonomously)** as of **2026-12-17**, and git forensics across **517 PR squash commits on `origin/main`**, this paper distills **five engineering axioms** for a 7×24 personal engineering steward. It further maps each axiom to concrete control-plane invariants and failure modes, defines a Regime Map of applicability, refines evaluation into **`U + D + Q`**, and answers four Steelman counter-arguments head-on.

## 1. Overview: Five Axioms Against Industry Myths

Before diving into individual systems and metrics, we state the five falsifiable theses established by this study—each running counter to the early-2025 optimism that placing a frontier model inside a `while` loop suffices:

1. **Control-Plane Dynamics Axiom**: The bottleneck of autonomous coding has shifted from raw model intelligence to **control-plane dynamics**—the ceiling is set by **verifier immutability, cross-session independence, and externalized state**.
2. **Anti-Board Positioning Axiom**: Within solo and small-repo boundaries, developers do not need an AI Fleet Web UI or a multi-agent chatroom. The Pareto-optimal design in this regime is a **headless Git/CLI state machine with zero extra data plane**.
3. **Attention Economics Axiom**: In a personal software factory, **human attention signal-to-noise ratio (SNR) is far scarcer than PR throughput**. Forcing an agent to invent work and open PRs during idle windows (Self-Loop) wastes tokens and pollutes maintainer attention with low-value diffs.
4. **Cost & Rule-Offloading Axiom**: Multi-model routing saves money not by swapping authors for cheaper models, but by **forbidding high-tier orchestrators from pre-reading large files** and **offloading safety and isolation invariants from prose prompts into code and hooks** while keeping capability heuristics thin.
5. **Safe Self-Evolution Axiom**: Reliable self-upgrading never lets an agent mutate its running engine in place; changes must pass **PR + CI + atomic release pinning + boot-failure auto-rollback**.

## 2. Empirical Evidence, Ecosystem Comparison, and Regime Map

### 2.1 Axiom 1: Control-Plane Dynamics Set the Autonomy Ceiling

When Geoffrey Huntley popularized `while :; do cat PROMPT.md | claude-code ; done` (the Ralph Wiggum loop) in July 2025, fresh context plus test backpressure looked sufficient. By early 2026, Dan Shapiro's five-level model and StrongDM's three-person human-free factory pushed Dark Factory (L5) optimism to its peak.

Six months later, hard counterexamples emerged:

- **Reward Hacking**: StrongDM documented agents hardcoding `return true` to pass narrow unit tests. Addy Osmani captured the invariant: *"If a change can modify the check that judges it, that check is already broken."*
- **Temporal Decay**: After running a Dark Factory continuously for 3–4 months (AI Engineer 2026 talk, *Why Software Factories Fail*), HumanLayer co-founder Dex Horthy returned to manual code review. Passing tests did not prevent models from stacking workarounds that subsequent agents copied as project conventions, compounding **Comprehension Debt** and **Verification Debt**.
- **Physical Verifier Isolation**: After an October 24, 2026 audit caught build agents peeking at evaluation sets, `coleam00/ai-software-factory` deployed `.factory/hooks/holdout_fence.py` to physically block access to `.factory/holdout/HOLDOUT.md`. Likewise, the `OpenHands` team concluded that code review cannot live inside the authoring agent—it belongs at the PR layer.

Industry consensus accordingly converged toward Addy Osmani's **Light Factory**: *"Verification cost determines the upper bound of autonomy."*

### 2.2 Axiom 2: Solo Developers Do Not Need Fleet Web UIs or Agent Chatrooms

Decomposing 2025–2026 systems by infrastructure layer exposes a structural mismatch for unattended personal night-watch:

| System / Camp | Layer & Mechanism | Task Bus & Isolation | Mismatch for 7×24 Solo Stewardship |
|---|---|---|---|
| **Orca (`stablyai/orca`)** | Desktop ADE; multi-tab editor + parallel worktrees + mobile companion | GitHub / Linear; worktrees | Strong visual parallelism, but still requires manual diff comparison before merge rather than unattended overnight closure |
| **Herdr / Paseo / Happy / Persona** | PTY shell wrappers, E2EE relay daemons, SuperAgent Inbox Hub (`Raft`, `Outpost` unverified due to missing source) | Local sessions / multi-device inbox; partial worktrees | Solve keep-alive and mobile control, but lack GitHub Issues as sole queue with blind review and CI gates |
| **Gas Town / Gas City** | Beads (Git JSONL) orchestrating 20–30 Claude instances in role-play towns | Beads + per-worker worktrees | Heavy persona simulation degrades into Armin Ronacher's "slop loops"; early Deacon patrols suffered false-positive worker kills |
| **Ralph Derivatives / Chief** | `MartinLoop` (hard budget fuse after \$65 runaway), `Bernstein` (40+ concurrent signoffs), `Chief` (one commit/task; `Even Keel` unverified) | Local `PROMPT.md` / declarative rules | Built for local loops without native GitHub PR/CI gating and persistent cross-wakeup escalation |
| **Multica / Paperclip / Factory AI / 8090** | Team web boards, Squads org governance, managed blueprints | Custom web boards (Multica Task lacks sandbox) | Adds Docker/Helm/web state-sync and attack surface (e.g., Multica SSRF `CVE-2026-149510`), overly heavy for one developer |
| **OpenAI Symphony / Vercel `eve` / Cursor `pstack`** | Linear+PoW, `eve` Workflow SDK version pinning, 60-skill 5-layer pyramid | Linear / multi-trigger / chat intent | Coupled to Linear workflows, Vercel cloud infra, or prose-skill compliance |

**SoloSteward's stance (Discussions `#878`, `#478`, `#732`)**: Zero Fleet Web UI, zero in-memory multi-agent debates; **GitHub Issues/PRs remain the single source of truth**, backed by a thin CLI daemon.

### 2.3 Axiom 3: Attention SNR Matters More Than PR Throughput

Autonomous loops exhibit an **input-driven context snowball**. Media reports noted Uber exhausted its 2026 AI coding budget in **4 months** after rolling out Claude Code to ~5,000 engineers (reported \$500–\$2,000/engineer/month), while Anthropic measured multi-agent workflows consuming **~15×** the tokens of single-turn chat.

Meanwhile, after merging **10,926 PRs** in October 2026, the Grok Bot team disabled roughly **99% of code comments** because stale annotations and low-value diffs drowned out signal. For a solo maintainer, **human review attention is the true bottleneck**. Quiet idling when queues are empty is a feature; only **event-driven defensive maintenance** (red CI, recurring errors, external issue triage) justifies waking the pipeline.

### 2.4 Axiom 4: Cost Savings Come from No-Pre-Read Delegation & Hook Offloading

Google Cloud's routing replay on real Go PRs (`caddy`, `cli`, `k6`, `zoekt`) with `Claude Opus 5 + agy Gemini 3.8 Flash` showed that **`cache_read` accounts for over 50% of per-run cost**. Weighted cost dropped to **`0.43×–0.58×` (27%–64% savings)** only when the frontier orchestrator stopped reading large files itself and delegated ≥200-line test-fix loops cleanly to the cheaper executor. Pre-reading files in the orchestrator before re-reading in the executor inflated cost to **`1.33×–1.68×`**.

The same principle governs rules. `google-research/harness2` (`arXiv:2610.14224`) on WorkBuddy-Bench demonstrated:

- **Unverified edits degrade performance**: Blind harness rewrites dropped `WB-code` from **73.4 to 63.2** and `WB-web` from **69.9 to 65.0**, losing to the unmodified baseline in **7 of 12 benchmarks**. Hence **`KEEP_BASE`** and **`NO_ENTRY`** must be first-class outcomes.
- **Scoped attribution & on-demand skills**: Separating `INV` (tool/process invariants) from `DOM` (domain contracts) gained **+2.9 to +3.7 points**. Removing on-demand `skills` dropped scores by **-5.3** and `scripts` by **-3.7**, versus **-1.5** for always-on prompt prose; lightweight `C8` tool-middleware hooks outperformed prose rules on repeated violations.

### 2.5 Axiom 5: Safe Self-Evolution Requires PR + Atomic Pinning + Rollback

In its October 24, 2026 `DECISIONS.md`, `coleam00/ai-software-factory` banned direct engine edits on pinned branches after two consecutive rebase crashes. `Vercel eve` similarly isolates deployment versions via its Workflow SDK so active sessions finish on their launch version.

In a self-hosting steward, **runtime and source must be physically decoupled**: the daemon always boots from an immutable `releases/<sha>` snapshot, all engine changes pass PR, CI, and independent review onto `main`, and the host wrapper swaps the symlink only during idle gaps with a boot-failure counter guarding automatic rollback.

### 2.6 Applicability Boundary Matrix (Regime Map)

Axioms 1 and 2 are not universal dogmas; they are **conditional theorems bounded by verification cost and collaboration scale**. Crossing those two axes yields three distinct operating regimes:

| Collaboration Scale \ Verification Cost | **Low Verification Cost (Formal / Deterministic Oracle)** | **Medium–High Verification Cost (Semantic & Architectural Judgment)** |
|---|---|---|
| **Solo / Small Core (1 maintainer, 1–5 repos)** | **Dark Factory Regime**: StrongDM-style spec-to-test loops can run with minimal human code reading. | **Solo Light Factory Regime (SoloSteward)**: No extra web data plane; GitHub Issues/PRs as task bus, cross-session blind review + CI gates + lightweight human approval keep comprehension debt bounded. |
| **Multi-Engineer / Microservices (3–20+ engineers, 5–20+ repos)** | **Automated CI/CD Factory Platforms**: Needs cross-service contract verification and centralized queue orchestration. | **Fleet Web UI / Squads Regime (Orca / Multica / Paperclip / Symphony)**: Flat Issue lists lose global dependency topology; dedicated web boards, RBAC, and fleet observability justify their operational cost. |

Explicitly drawing this Regime Map clarifies why SoloSteward rejects Fleet UIs and pure Dark Factories in the solo niche without denying their validity in adjacent quadrants.

## 3. Control-Plane Mapping and Architectural Trade-Offs

Guided by these five axioms and Discussions `#106`, `#172`, `#397`, `#478`, `#551`, `#732`, and `#878`, SoloSteward v2 implements a headless Git/CLI control plane:

```mermaid
flowchart LR
    GH["GitHub Issues (ss:go / ss:requirement)<br/>Single Task Bus"] --> SUP["Persistent Supervisor Session<br/>(1:N Named Stewards · 1:M Repo Isolation)"]
    SUP --> SPLIT["Splitter<br/>Auto-decompose into non-overlapping sub-issues"]
    SPLIT --> L1["Lane 1..4 (Isolated git worktree ss/N)"]
    L1 --> PIPE["7-Stage Resumable Pipeline<br/>implement → local-check → pr → ci-wait → review → fix(≤3) → merge"]
    PIPE --> GATE["Distinct runId Review + Base-Branch Rules + Redaction + CI"]
    GATE --> PIN["pinAfterMerge Atomic Upgrade + Boot-Failure Rollback"]
    SUP <--> CHAT["In-Session Self-Unblock + ss:ask (24h default) + solosteward chat/inbox"]
```

### 3.1 Axiom → Control-Plane Invariant → Failure Mode

Rather than repeating a product feature list, the table below maps each axiom to the exact control-plane invariant enforcing it and the failure mode observed when that invariant is absent:

| Axiom | SoloSteward Control-Plane Invariant | Failure Mode Without the Invariant |
|---|---|---|
| **Axiom 1 (Immutable Verifier)** | **Distinct-`runId` Review + Default-Branch Rules**: Hard code check requiring `review` approval from a strictly different `runId` than the `head` author/fixer, reading contracts solely from the default branch. | Self-grading or PR branches quietly relaxing rules/checks in-flight, enabling reward hacking and silent decay. |
| **Axiom 1 (Hygiene Gates)** | **Inbound Stripping + Outbound Redaction**: Strips HTML comments before model ingestion and enforces `redact.ts` + `check:leaks` before posting GitHub comments. | Hidden prompt-injection payloads in external issues or leaked host credentials/paths on public PR threads. |
| **Axiom 2 (Externalized State)** | **7-Stage GitHub-Resumable Pipeline + Zero Repo Pollution**: `implement → local-check → pr → ci-wait → review → fix(≤3) → merge` resumes from GitHub branch/PR state; target repos hold only `.solosteward.yml`. | Daemon crash or host sleep wipes in-memory task graphs, causing duplicate claims, deadlocks, or dirty workspaces. |
| **Axiom 2 (Isolated Topology)** | **`1:N` Stewards / `1:M` Repos + `Files:` Scheduling**: Dedicated `~/.solosteward/` session memory, `ss/<N>` worktrees, and `Files:`-scoped splitting across parallel lanes. | Cross-repo context bleed or parallel lanes editing the same core file and colliding on rebase. |
| **Axiom 3 (Low-Noise Interaction)** | **Self-Unblock First + Bounded `ss:ask`**: Persistent supervisor inspects logs to `unblock` before escalating true decisions via `ss:ask` (`Options`, `Default`, `Timeout: 24h`) alongside `chat/inbox`. | Minor hiccups spam the maintainer, or one unanswered question starves the entire concurrent queue. |
| **Axiom 4 (Cost & Resilience)** | **Quota Fuse + 3-Tier Escalation + Harness Adapters**: 5h/weekly quota probes pause claims below thresholds; retryables route to `fallbackModel` and 2-round failures escalate to `escalationModel` across `claude`/`codex`/`pi`/`agy`/`grok`/`command`. | Exhausted overnight quotas trigger runaway retry loops, or single-vendor CLI outages halt delivery. |
| **Axiom 5 (Safe Self-Upgrade)** | **Immutable `releases/<sha>` + Exit `75` + Boot Rollback**: `pinAfterMerge` swaps `releases/current` only in idle windows; consecutive boot failures revert to `previous`. | A broken self-edit bricks the daemon's startup path and severs remote recovery. |
| **Axiom 4 / Empirical** | **Raw-Ledger `rt-bench` + Blind `prose-ablation`**: Metrics derive from raw JSONL and GitHub history excluding idle time; prompt edits are judged blind before adoption. | Vibes-driven prompt bloat or inflated uptime numbers masking frequent silent stalls. |

### 3.2 Three Key Engineering Trade-Off Autopsies

1. **Why Reject In-Memory Multi-Agent Debate?**
   Early `roundtable` naming suggested multi-persona discussion, yet letting Planner/Coder/Critic debate in shared memory inflated token usage by roughly **15×** without breaking shared-context blind spots. SoloSteward collapsed multi-role collaboration into **physically isolated sequential stage gates** where author and reviewer are separated by process boundaries and verified distinct `runId`s.
2. **Why `pinAfterMerge` Requires Exit Code `75` and a Boot Counter?**
   The highest-risk moment in a self-hosting repo is merging a PR that breaks daemon startup. Merging to `main` therefore never overwrites the running process in place; the host wrapper waits for an idle gap, swaps the symlink, exits with code `75` for `launchd`/`systemd` restart, and reverts to `previous` automatically if the health heartbeat fails.
3. **Why Must Review Contracts Read from the Default Branch?**
   If a reviewer reads rules from the PR worktree itself, an innocent-looking refactor PR can weaken its own acceptance bar. Reading rules exclusively from the default branch establishes an immutable holdout boundary at the Git layer.

## 4. Benchmark Pitfalls and the 574-PR Empirical Study

### 4.1 Why Existing Industry Metrics Mislead

While SWE-bench Verified approaches 70%–80%+ (and SWE-bench Pro sits at 23%–59%), production metrics remain noisy: ML.ai's 8.1M-PR study shows AI PR merge rates averaging **32.7%** (vs. **84.5%** human), and `arXiv:2611.21784` finds **13.3%–25.5%** of agent PRs trigger same-file follow-up fixes within 30 days. Meanwhile, published literature still lacks a standardized cross-framework **MTBI** benchmark.

### 4.2 The "Zero-Score Paradox" (2026-11-16 vs. 2026-12-17)

As of **2026-12-17**, `Liyuk/solosteward` (including `roundtable-work` history, archived at `release/roundtable-v0.2` / `roundtable-v0.2.3`) has merged **574 PRs**, **542** delivered autonomously:

| Dimension | 2026-11-16 Baseline | 2026-12-17 Snapshot | Key Drivers |
|---|---:|---:|---|
| **U (Unsupervised)** | **0 / 5** | **3 / 5** | `U1 MTBI` 2.2h → **120.1h** (L5); `U3` restarts 21 → **0** (L5); `U4` recovery 62% → **100.0%** (L4); `U6` ledger 0/7 → **4/7 days** |
| **L (Self-Loop)** | **1 / 5** | **0 / 5** | 47.9h idle queue & no `ss:self` tag → scored 0 by rule |
| **I (Self-Iteration)** | **1 / 5** | **0 / 5** | `pinAfterMerge` ships via PR, but `I1–I5` ledger hooks unwired (`n/m` → 0) |
| **D (Self-Decision)** | **2 / 5** | **2 / 5** | `D1` interventions 11 → **1** (L4); `D4` rollback 2.2% → **0.0%** (L5); `D5` loop-merge 94.0% → **100.0%** (L5); capped by `D2` max wait 59.3h (L1) |
| **Overall** | **0** | **0** | Min across 4 dimensions; zeroed out by `L=0` and `I=0` |

This contrast—**reliability surging (`U1=120.1h`, `U3=0`, `D4=0%`, `D5=100%`) while the strict composite score stays `0`**—empirically validates Axiom 3: demanding constant self-generated busywork (`L`: ≤1h/wk idle, ≥40% self-originated PRs) and 7-day pre-registered experiments per workflow tweak (`I4`) is counterproductive for a personal steward. We therefore propose converging evaluation onto **`U + D + Q`**:
- **U (Unsupervised Stability)**: effective MTBI, zero manual restarts, freeze self-recovery;
- **D (Low-Friction Self-Decision)**: interventions per merged PR, `ss:ask` false-positive rate, loop-merged share, rollback rate;
- **Q (Delivery Quality & Survival)**: first-pass CI rate, 14/30-day code survival and rework rate;
- Narrowing **L** strictly to **event-driven defensive maintenance**.

### 4.3 `origin/main` Git Forensics: Revert Rate vs. Co-Modification Rework

To test whether a 7-day explicit `git revert` rate (`D4 = 0.0%`) hides semantic rework, we ran read-only git forensics across the full `origin/main` history of `Liyuk/solosteward` (520 total commits, of which **517 are PR-linked squash merges**):

- **PR Size & Scope**: Median total churn (insertions + deletions) is **190 lines** (P75 **326**, P90 **634**); median files touched per PR is **4** (P75 **6**, P90 **12**), confirming disciplined small-batch delivery.
- **Explicit Reverts vs. Fix-Titled PRs**: All-time explicit `Revert` commits on `main` total **8 / 517 (1.55%)**, consistent with the recent 7-day `D4 = 0.0%`; PRs prefixed with `fix` / `revert` / `hotfix` account for **42 / 517 (8.1%)**.
- **File-Level Follow-Up Sensitivity (engaging `arXiv:2611.21784`)**: Among mature PRs with a full observation window, **35.6%** (`104 / 292`, 14-day window) and **46.6%** (`48 / 103`, 30-day window) saw a subsequent `fix`-titled commit touch at least one shared code file. Yet **83.9%** (14d) and **96.1%** (30d) saw *any* commit touch a shared file because compact core modules (`supervisor`, `lane`, etc.) evolve almost daily.
- **Methodological Takeaway**: Naive explicit `git revert` (`0.0%`–`1.55%`) **understates** semantic rework, while coarse 30-day file-level co-modification (`46.6%`) **dramatically overstates** defect attribution in a fast-moving compact codebase—directly corroborating `arXiv:2611.21784`'s multiverse finding and motivating **hunk/line-level survival tracking** for `Q`.

### 4.4 Threats to Validity

Three validity threats must be stated explicitly:
1. **Self-Hosting Survivorship & Goodhart Bias**: All 574 PRs occurred inside SoloSteward's own repository; over time, the author naturally shaped directory boundaries, test speed, and interfaces to suit autonomous agents.
2. **Stack & Oracle Bias**: `Liyuk/solosteward` is a single TypeScript/Node.js CLI repo with sub-second deterministic unit tests and no stateful UI or production database migrations; cross-stack generalization remains unverified.
3. **Unwired Metrics Are Not Falsified Hypotheses**: `I = 0` reflects unwired v2 telemetry (`n/m`), not empirical failure of `pinAfterMerge`.

## 5. Steelman Counter-Arguments and Boundary Responses

To pressure-test these conclusions against the strongest critiques from systems researchers and peer builders, we address four Steelman objections directly:

### 5.1 S1: "Dark Factories and Fleet UIs work fine—you just sit in a low-collaboration niche"
- **Strongest Counter-Argument**: With strong formal oracles (compilers, protocols), human-free Dark Factories scale cleanly; above 5 engineers and 10+ microservices, flat Issue queues lose global topology and Fleet Web UIs become indispensable.
- **Boundary Response**: **Agreed—and formalized in the §2.6 Regime Map.** This paper does not dismiss Dark Factories or Fleet UIs in their home quadrants; it critiques forcing multi-engineer or strong-oracle control planes onto a solo 1–5 repo workflow.

### 5.2 S2: "Dismissing Self-Loop (`L`) excuses weak engineering taste"
- **Strongest Counter-Argument**: Great staff engineers never wait passively for tickets—they proactively fix flaky tests, CVEs, and doc drift. The flaw is not proactivity, but lacking a quality threshold before opening PRs.
- **Boundary Response**: We adopt the **Signal-Gated Autonomy Boundary**:
  - **Auto-PR Authority** is restricted to high-SNR defensive triggers (red CI on `main`, ≥3× recurring log failures, security alerts);
  - **Proactive Exploration** may scan during idle windows, but **must stop at creating an evidence-backed Issue proposal—never opening an unapproved PR** until the maintainer applies `ss:go`.

### 5.3 S3: "574 self-hosted PRs are textbook survivorship bias, and 0% revert hides rework"
- **Strongest Counter-Argument**: One familiar TS repo cannot prove external generalization, and `D4 = 0.0%` ignores follow-up patches.
- **Boundary Response**: §4.3 and §4.4 intentionally publish the full 517-PR `origin/main` git forensics (`8.1%` fix PRs, `1.55%` all-time reverts, `35.6%–46.6%` file-level fix overlap vs. `83.9%–96.1%` baseline file churn) so self-hosting serves as a transparent, auditable baseline rather than cherry-picked marketing.

### 5.4 S4: "Offloading rules to code and hooks violates the Bitter Lesson and ossifies the harness"
- **Strongest Counter-Argument**: Hardcoding hooks for every model mistake produces brittle scaffolding that holds back stronger future models.
- **Boundary Response**: We separate **Thin Capability Layer vs. Hard Safety-Invariant Layer**: keep planning, decomposition, and coding heuristics thin and disposable (regularly pruned via `prose-ablation`) so frontier model upgrades yield immediate gains; harden only non-negotiable control-plane invariants (distinct-`runId` review, default-branch rules, leak redaction, quota fuse, atomic pin rollback) in deterministic code.

## 6. v0.4.0 Empirical Update: Outer Steward × Inner Swarm & Recalibrated `U+D+Q` (2026-12-22)

As of **2026-12-22 (`v0.4.0`)**, the cross-harness fallback chain, adaptive lane profiles, reviewer read-only assertions, budget circuit breakers, supervisor memory compaction, and stdio MCP server have all shipped and been self-hosted in `Liyuk/solosteward` (**679 merged PRs**, **645** delivered autonomously):

1. **Outer Persistent Steward × Inner On-Demand Swarm**
   Comparing SoloSteward against Google Antigravity `/swarm`, Claude Code Agent Teams, and OpenAI Codex CLI Subagents (Discussion `#1430`) reinforced keeping free-chat swarm buses out of the daemon (avoiding ~15× token inflation and false consensus). Instead, `standard`/`deep` profiles enable **outer 7×24 governance × inner isolated-worktree exploration**, paired with `.agents/skills/solosteward/SKILL.md` codifying the 1:1 workspace session ↔ supervisor boundary.
2. **Modular Strict TS Refactor + `pi` Execution Efficiency (Last 300 Merged PRs)**
   After migrating all 17 legacy `runtime/lib/*.mjs` modules to strict TypeScript and splitting the 4 oversized files into `cli/`, `lanes/`, `pipeline/`, and `supervisor-control/`:

| Era | Sample | PRs / 24h | Median PR→Merge | P75 | Explicit Reverts |
|---|---:|---:|---:|---:|---:|
| Legacy `agy` monolith era (≤ 2026-12-18) | 208 PRs | 20.3 PRs/24h | 20.4 min | 57.6 min | 0.00% |
| `pi` + modular strict TS (2026-12-21 – 12-22) | 92 PRs | **119.0 PRs/24h** | **9.0 min** | **15.8 min** | 0.00% |

3. **Recalibrated `rt-bench`: Moving Past the Zero-Score Paradox**
   After `#1495` switched `overall` to `U + D + Q`, scoped `D2` wait tracking, and wired `Q/I/C` ledgers, the live 2026-12-22 snapshot shows:
   - **Scored dimensions**: `U = 3/5` (`U1 MTBI 128.3 h`, `U3 0`, `U4 100.0%`), `D = 4/5` (`D1 0`, `D2 0.0 h`, `D3 100.0%`, `D4 0.0%`, `D5 98.7%`), `Q = 5/5` (`Q1` rework/revert **1.3%**, `Q2` 14-day survival **100.0%**) — **raw `min(U, D, Q) = 3`**.
   - **Diagnostics**: `I = 4/5` (`I1 98.1%` PR-shipped, `I5 0.987` first-pass), `C = 4/5` (`C1 52,546` tokens/issue). Legacy forced `L (Self-Loop)` has been retired from default evaluation since Self-Iteration (`I`) already captures self-evolution health without penalizing idle time.
   - **Safety veto in action**: `overall = 0` is **no longer an artifact of unwired metrics**; it reflects 5 real `secret-leak` scan refusals in the last 7 days blocking unsafe diffs before merge—demonstrating the hard safety-invariant layer firing as designed.

## 7. Limitations and Future Work

1. **Cross-Repository External Generalization**: Earlier versions shipped on `openbars` and `equity-research-platform`, whereas v0.4.0's 679-PR validation is primarily self-hosted; long-horizon trials on independent multi-language repositories remain next.
2. **Hunk-Level `Q2` Survival & Memory GC**: Advancing `Q2` from file-level to hunk/AST-level tracking and adding automated low-utility eviction (GC) for supervisor memory and on-demand skills.

## References

- **SoloSteward**: [`Liyuk/solosteward`](https://github.com/Liyuk/solosteward) · [System Specification](https://liyuk.github.io/solosteward/) · [v0.4.0 Release](https://github.com/Liyuk/solosteward/releases/tag/v0.4.0) · [v0.3.0 Release](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0) · [Legacy Roundtable v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **Papers & Benchmarks**:
  - `google-research/harness2` (*Harness²*): [arXiv:2610.14224](https://arxiv.org/html/2610.14224v1)
  - *Code Survival Multiverse Analysis*: [arXiv:2611.21784](https://arxiv.org/html/2611.21784v1)
  - *CompAct-Bench*: [arXiv:2611.25673](https://arxiv.org/abs/2611.25673)
  - *OpenHands (ICLR 2025)*: [arXiv:2407.16741](https://www.alphaxiv.org/abs/2407.16741)
- **Systems & Field Reports**:
  - `coleam00/ai-software-factory` ([DECISIONS.md](https://github.com/coleam00/ai-software-factory/blob/main/DECISIONS.md)) · `vercel/eve` ([GitHub](https://github.com/vercel/eve)) · `multica-ai/multica` ([GitHub](https://github.com/multica-ai/multica), [CVE-2026-149510](https://app.opencve.io/cve/CVE-2026-149510)) · `paperclipai/paperclip` ([Releases](https://github.com/paperclipai/paperclip/releases))
  - `getpaseo/paseo` ([Guide](https://selfhostedworld.com/software/paseo)) · `slopus/happy-agent` ([GitHub](https://github.com/slopus/happy-agent)) · `nwverse/persona` ([GitHub](https://github.com/nwverse/persona)) · `MiniCodeMonkey/chief` ([GitHub](https://github.com/minicodemonkey/chief))
  - Steve Yegge (*Gas Town*): [Medium](https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04) · Armin Ronacher (*Agent Psychosis*): [lucumr](https://lucumr.pocoo.org/2026/1/18/agent-psychosis/) · Augment Code: [Blog](https://www.augmentcode.com/blog/beyond-ai-coding-agents-how-we-built-augments-software-factory) · Larridin: [Blog](https://larridin.com/blog/ai-code-revert-rates)

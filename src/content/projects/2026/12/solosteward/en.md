---
title: "SoloSteward — 7×24 Personal Autonomous Engineering Steward"
description: "A 7×24 local engineering steward that turns GitHub Issues into a self-upgrading delivery pipeline with parallel git worktrees and independent code review."
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-22
status: active
locale: en
translationStatus: reviewed
translationKey: 2026/12/solosteward
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
websiteUrl: "https://liyuk.github.io/solosteward/"
highlight: "v0.4.0 · 679 Self-Hosted PRs · Zero-Dep MCP"
hero:
  src: /images/projects/solosteward/hero.webp
  alt: "Isometric architecture diagram of SoloSteward: a central supervisor hub dispatching tasks across three parallel isolated tracks through an independent review gate into a pinned release node."
  caption: "SoloSteward control plane and parallel delivery pipeline: isolated worktree tracks, cross-session review gate, and atomic release pinning."
tags: [open-source, agent-systems, coding-agent, workflow, delivery, typescript]
relatedResearch:
  - 2026/12/solosteward-ai-software-factory-research
seoTitle: "SoloSteward: 7×24 Personal Autonomous Engineering Steward"
primaryQuery: "SoloSteward autonomous engineering steward"
searchIntent: project
relatedQueries:
  - "GitHub Issues autonomous delivery pipeline"
  - "parallel git worktree coding agent"
  - "self-upgrading CI steward"
---

> **One-line pitch**: Neither a team Fleet UI nor a multi-agent chatroom. **SoloSteward** is a 7×24 personal engineering steward running on your own machine—turning GitHub Issues into a traceable, independently reviewed, auto-merged, and self-upgrading software delivery pipeline.

## Why SoloSteward?

Interactive coding agents (Claude Code, Codex CLI, pi) are remarkably capable in a terminal, yet stop the moment you close the window. Cloud black-box agents sit outside your local environment and permission boundaries, while team-oriented multi-agent boards carry heavy web operations and coordination ceremony.

**What a solo developer actually needs is a quiet background steward on night watch:**

- Drop well-scoped Issues on GitHub during the day (labeled `ss:go`). Overnight, SoloSteward splits requirements, writes code, runs tests, opens PRs, waits for CI, launches an independent review session, fixes feedback, squash-merges, and atomically pins its own new release.
- When anomalies or edge cases arise, the persistent supervisor checks logs to self-unblock first. Only genuine decisions escalate via `ss:ask` with explicit options, a default choice, and a 24h timeout fallback—never stalling the rest of the queue.

## System Architecture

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

## Nine Core Capabilities

1. **Multi-Steward & Multi-Repo Topology (`1:N` Supervisor, `1:M` Ownership)**
   Run multiple isolated named supervisors on one host (`solosteward supervisor add/bind`), each with its own `~/.solosteward/` session memory and inbox/outbox, managing multiple repositories. Target repos only need a single `.solosteward.yml` at the root—runtime state, ledgers, and worktrees stay completely externalized.
2. **Requirement Splitting & Conflict-Aware Parallelism**
   Large tasks labeled `ss:requirement` are decomposed into sub-issues with explicit `Files:` boundaries; 3–4 parallel lanes advance in isolated `ss/<N>` git worktrees while avoiding file-level collisions.
3. **7-Stage Resumable Pipeline**
   Every lane progresses through `implement → local-check → pr → ci-wait → review → fix (≤3 rounds) → squash merge`. On crash or host restart, lanes resume directly from existing GitHub branch and PR state without duplicate claims or lost stages.
4. **Enforced Independent Review & Hygiene Gates**
   Code-level guards verify that an approved `review` `RoleResult` comes from a strictly different `runId` than the `head` author or fixer—eliminating self-grading. Model inputs and outgoing comments strip HTML comments and pass through `redact.ts` and `check:leaks`.
5. **Cross-Harness `fallbackChain` & Adaptive Routing (`standard` / `deep`)**
   Ordered failover across `pi`, `claude`, `codex`, `agy`, `grok`, and custom `command` templates when quotas run dry or transient errors hit. Normal `ss:go` issues run on `standard`; `ss:complex` or escalated rounds route to `deep` (higher-effort or inner-swarm execution inside isolated `ss/<N>` worktrees).
6. **Read-Only Review Assertion, Budget Circuit Breakers & 1:1 Agent Skill / MCP**
   Enforces `git status` + `HEAD` immutability across `reviewer` runs, configurable per-lane and daily budget circuit breakers (defaults: `200`/day, `10M` tokens/day, overridable in `.solosteward.yml`), canonical `.agents/skills/solosteward/SKILL.md`, and zero-dependency `solosteward mcp` (`status`/`queue`/`inbox_send`/`chat`).
7. **Memory Compaction, Worktree Pruning & macOS TCC Hardening**
   Compacts closed issues/PRs into single-line index entries to cut `cache_read` tokens; removes merged worktrees and local branches automatically; collapses Homebrew Cellar node paths in `launchd-plist` and warns on `~/Documents` TCC directories.
8. **Strict TypeScript Modularity & Atomic Self-Upgrade**
   All 17 legacy `runtime/lib/*.mjs` modules converged to strict TypeScript across `cli/`, `lanes/`, `pipeline/`, and `supervisor-control/`; `pinAfterMerge` swaps `releases/current` atomically with boot-failure rollback.
9. **Recalibrated `rt-bench` (`U+D+Q`) & Blind Ablation**
   Focuses `overall` on `U+D+Q` (keeping `I` and `C` as diagnostics; legacy forced `L` Self-Loop has been retired), computed directly from raw ledgers and git history.

## Empirical Evidence (v0.4.0 Live Snapshot, 2026-12-22)

As of **2026-12-22 (v0.4.0)**, `Liyuk/solosteward` has merged **679 PRs**, with **645** delivered autonomously from pipeline branches (`rt/*` / `ss/*`; `168` on `ss/*`).

- **Recalibrated `rt-bench` Readout (2026-12-22)**:
  - **U — Unsupervised (3 / 5)**: `U1 MTBI` **128.3 h** (L5), `U3` manual starts **0** (L5), `U4` freeze recovery **100.0%** (L5)
  - **D — Self-Decision (4 / 5)**: `D1` interventions **0** (L5), `D2` max wait **0.0 h** (L5), `D3` self-settled **100.0%** (L5), `D4` rollback **0.0%** (L5), `D5` loop-merged **98.7%** (L4)
  - **Q — Quality (5 / 5)**: `Q1` rework/revert **1.3%** (L5), `Q2` 14-day survival **100.0%** (L5)
  - **Diagnostics**: `I = 4/5` (`I1 98.1%` PR-shipped, `I5 0.987` first-pass), `C = 4/5` (`C1 52,546` tokens/issue); legacy forced `L (Self-Loop)` has been retired from default evaluation since `I` already tracks self-evolution health without penalizing idle time.
  - **Raw `min(U, D, Q) = 3`**, **`overall = 0`** *(capped by the 7-day safety veto after 5 real `secret-leak` scan refusals blocked unsafe diffs before merge — proving the guardrail works as designed)*.
- **Efficiency Jump (Last 300 Merged PRs)**: Moving from the legacy `agy` monolith era (`20.3 PRs/24h`, median PR→merge **20.4 min**) to **`pi` + modular strict TS** lifted throughput to **`119.0 PRs/24h` (5.8×)**, cut median PR→merge to **9.0 min (2.3× faster)** and P75 to **15.8 min (3.6× faster)**, with **0.00%** reverts.

*(Note: The final stable snapshot of legacy `Roundtable Work` remains preserved on branch [`release/roundtable-v0.2`](https://github.com/Liyuk/solosteward/tree/release/roundtable-v0.2) and release [`roundtable-v0.2.3`](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3).)*

## 5-Minute Quickstart

Requires **Node.js 24**, authenticated **GitHub CLI (`gh`)**, and any local coding CLI (Claude Code, Codex, pi, etc.).

```bash
git clone https://github.com/Liyuk/solosteward.git
cd solosteward
node bin/solosteward.ts install --sha "$(git rev-parse HEAD)" --repo .
node bin/solosteward.ts add /path/to/your/repo

# macOS 7×24 daemon (use `systemd-unit` on Linux)
node bin/solosteward.ts launchd-plist --global --log-dir ~/.solosteward/logs > ~/Library/LaunchAgents/io.solosteward.supervisor.plist
launchctl bootstrap "gui/$(id -u)" ~/Library/LaunchAgents/io.solosteward.supervisor.plist

node bin/solosteward.ts status
node bin/solosteward.ts chat "What is currently in the queue?"
```

Drop a `.solosteward.yml` into your target repository (ready-to-use templates `solosteward-claude.yml`, `solosteward-codex.yml`, and `solosteward-pi.yml` live under `docs/examples/`). It is the only file added to the target repo—all runtime state, ledgers, and worktrees stay externalized under `~/.solosteward/`:

```yaml
# .solosteward.yml (only file needed in the target repo)
repo: owner/repo
defaultBranch: main
harness: claude # or codex / pi / agy / grok / command
maxLanes: 3
localCheck: "npm test"
pinAfterMerge: false
```

## Positioning Comparison

| Dimension | SoloSteward | Interactive Coding CLI (Claude Code / Codex) | Team AI Fleet Platforms | Multi-Agent Chat Frameworks |
|---|---|---|---|---|
| **Runtime Model** | Host 7×24 daemon + persistent supervisor | Single interactive session; stops on close | Heavy web board + multi-user auth | In-memory conversation graph |
| **Task Queue** | GitHub Issues (`ss:go` / `ss:wip` / `ss:ask`) | Manual turn-by-turn prompts | Custom web ticket store | Hardcoded task graph |
| **Isolation & Review** | Parallel git worktrees + distinct-`runId` review + CI | Shared workspace, self-grading | Platform-dependent | Often lacks Git/CI gates |
| **Self-Upgrade & Recovery** | `pinAfterMerge` atomic swap + boot rollback | None | Platform-managed upgrades | None |

## Related Links

- **GitHub Repository**: [Liyuk/solosteward](https://github.com/Liyuk/solosteward)
- **System Specification (GitHub Pages)**: [liyuk.github.io/solosteward](https://liyuk.github.io/solosteward/)
- **Latest Release**: [v0.4.0](https://github.com/Liyuk/solosteward/releases/tag/v0.4.0) (initial SoloSteward release: [v0.3.0](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0))
- **Legacy Roundtable Snapshot**: [roundtable-v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **License**: MIT License
- **Companion Research Paper**: For the five control-plane axioms, 22-system comparison, 517-PR git forensics, and Steelman boundary analysis, see the linked Research working paper below (*Five Engineering Axioms for Personal AI Software Factories*).

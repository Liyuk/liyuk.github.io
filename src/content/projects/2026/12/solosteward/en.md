---
title: "SoloSteward — 7×24 Personal Autonomous Engineering Steward"
description: "A 7×24 local engineering steward that turns GitHub Issues into a self-upgrading delivery pipeline with parallel git worktrees and independent code review."
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-17
status: active
locale: en
translationStatus: reviewed
translationKey: 2026/12/solosteward
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
websiteUrl: "https://liyuk.github.io/solosteward/"
highlight: "7×24 Autonomous Steward · 574 Self-Hosted PRs"
hero:
  src: /images/projects/solosteward/hero.webp
  alt: "Isometric architecture diagram of SoloSteward: a central supervisor hub dispatching tasks across three parallel isolated tracks through an independent review gate into a pinned release node."
  caption: "SoloSteward control plane and parallel delivery pipeline: isolated worktree tracks, cross-session review gate, and atomic release pinning."
tags:
  - AI Agents
  - Autonomous Engineering
  - GitHub Automation
  - TypeScript
  - Node.js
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
5. **Quota Protection & 3-Tier Model Escalation**
   Probes 5-hour and weekly CLI quotas before dispatch and pauses cleanly below safety thresholds. Retryable errors switch to `fallbackModel`, while two consecutive failures on the same issue escalate to `escalationModel`.
6. **Self-Unblock First + Bounded Async Escalation + Two-Way Chat**
   The persistent supervisor carries memory across wakeups to inspect logs and unblock stuck lanes. Irreversible or scope decisions mirror to `ss:ask` (`Options`, `Default`, `Timeout: 24h`), while `solosteward chat`, interactive REPL, and `inbox`/`outbox` support direct two-way control.
7. **Atomic Self-Upgrade & Boot-Failure Rollback**
   After merging to `main`, `pinAfterMerge` waits for an idle window, atomically swaps `releases/current`, and triggers a graceful daemon restart. If the boot-failure counter trips, it rolls back to the previous pin and flags the offending issue.
8. **Harness-Agnostic & Cross-Platform 7×24 Daemonization**
   Built-in adapters for `claude`, `codex`, `pi`, `agy`, `grok`, plus a generic `command` template for any CLI. One-command generation for macOS `launchd-plist` and Linux `systemd-unit`.
9. **Built-In Anti-Gaming Benchmark & Blind Ablation**
   Ships `rt-bench` (computed directly from raw ledgers and GitHub history) and `prose-ablation` (blind judge evaluation of prompt edits) to drive architecture changes with empirical data.

## Empirical Evidence (Self-Hosted Live Snapshot)

`SoloSteward` has been developing itself continuously since its `roundtable-work` origins. As of **2026-12-17**:

- **Cumulative Delivery**: **574 merged PRs** in the repository, of which **542** were delivered and merged autonomously from pipeline branches (`rt/*` / `ss/*`).
- **Live `rt-bench` Core Metrics (2026-12-17)**:
  - **Mean Time Between Interventions (U1 MTBI)**: **120.1 h** (Level 5 target ≥72 h)
  - **Manual Restart Dispatches (U3)**: **0** (Level 5 target 0)
  - **Freeze Self-Recovery Rate (U4)**: **100.0%** (Level 4)
  - **7-Day Rollback Rate (D4)**: **0.0%** (Level 5 target ≤2%)
  - **Loop-Merged Share (D5)**: **100.0%** (Level 5 target 100%)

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
- **First SoloSteward Release**: [v0.3.0](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0)
- **Legacy Roundtable Snapshot**: [roundtable-v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **License**: MIT License
- **Companion Research Paper**: For the five control-plane axioms, 22-system comparison, 517-PR git forensics, and Steelman boundary analysis, see the linked Research working paper below (*Five Engineering Axioms for Personal AI Software Factories*).

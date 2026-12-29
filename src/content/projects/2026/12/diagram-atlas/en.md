---
title: "DiagramAtlas: The Model Can Draw — It Was Missing the Right Framework"
seoTitle: "DiagramAtlas: Role-Driven SVG Diagram Skill"
description: "146 scenario- and role-driven pure-SVG skeletons, 6 orthogonal Design Systems, a Zero-MCP Agent Skill, and a Live Sync pipeline that import cleanly into Feishu/Lark whiteboards and other whiteboard MCPs."
primaryQuery: role-driven SVG diagram agent skill
searchIntent: project
relatedQueries:
  - Claude Code diagram skill
  - diagram-design vs DiagramAtlas
  - Feishu whiteboard compatible SVG
  - Okabe-Ito academic paper figure SVG
createdAt: 2026-12-29
publishedAt: 2026-12-29
locale: en
translationStatus: reviewed
status: active
repositoryUrl: https://github.com/Liyuk/diagram-atlas
hero:
  src: /images/projects/diagram-atlas/hero.webp
  alt: "DiagramAtlas web studio homepage showing the headline 'The model can draw. It was missing the right framework.', global search bar, five scenario chips, and one-line installer button"
  caption: "DiagramAtlas online framework catalog: browse by scenario and role, preview styles, and copy prompts — your coding agent handles the drawing and delivery."
draft: false
tags: [ai, architecture, coding-agent, documentation, open-source, workflow]
translationKey: 2026/12/diagram-atlas
---

AI drawing models are already strong. Hand an LLM a clear description and it can produce a surprisingly polished picture without forcing you to start over on every tweak. The real bottleneck sits one step before and one step after rendering: faced with a PRD, a tangled system architecture, quarterly financials, or a paper method, most people are not sure **which structural framework fits the occasion or whose perspective should lead the layout**—and six months later, after thirty code or business changes, nobody trusts the diagram sitting in the doc.

[DiagramAtlas](https://github.com/Liyuk/diagram-atlas) (MIT-licensed) targets both gaps. It is an open-source diagram kit built around an **Agent Skill**. The web site at [liyuk.github.io/diagram-atlas](https://liyuk.github.io/diagram-atlas/) is strictly a **visual catalog for choosing frameworks by scenario and role, previewing 6 orthogonal Design Systems, and grabbing prompts**; your coding agent does the actual drawing, validation, and delivery into files, Feishu Whiteboard (ByteDance's collaborative workspace), or MCP workflows.

## How to use it

Install the Skill into the coding agent you already use—the universal Skills CLI is the fastest route:

```bash
# Quickest (works across Claude Code, Codex, Cursor, Antigravity)
npx skills add Liyuk/diagram-atlas

# Full local kit: 146 SVG skeletons + Live Sync pipeline in ~/.diagram-atlas
curl -fsSL https://raw.githubusercontent.com/Liyuk/diagram-atlas/main/install.sh | bash
```

Then ask from any repository. Here is a typical call and simulated execution receipt:

```text
> /diagram-atlas Read docs/arch.md and prep diagrams for our CTO review
  picks perspective: CTO / RFC · matches #046 C4 + #196 Attack Tree
  applies Design System: Apple Bento · redacts secrets · QA 0 warnings
  wrote arch.svg (Feishu Whiteboard native-editable) · hash synced
```

Use `$diagram-atlas` in Codex, or reference `diagram-atlas` (`~/.diagram-atlas/skills/diagram-atlas/SKILL.md`) in Cursor or Antigravity.

Delivery typically follows one of three paths:

1. **Let your agent generate a role-matched set:** filter the [online catalog](https://liyuk.github.io/diagram-atlas/) by `5 Domain × 4 Structure × 7 Style` or eight role views (CTO, CEO, PM, AI Engineer, SRE, GTM, Manager, Researcher), preview 6 orthogonal Design Systems (Default Slate, Anthropic Sand, Apple Bento, Academic Okabe-Ito, Editorial, Sketch), and hand the `/diagram-atlas` prompt to your agent with your real content.
2. **Painless import into Feishu/Lark whiteboards and other whiteboard MCPs:** exports strip forbidden SVG tags and `opacity` and use `<polygon>` arrowheads by default, so clean SVGs import directly into Feishu/Lark document whiteboards (ByteDance's collaborative workspace), Figma, or Overleaf as natively editable shapes. For automated updates, use `pipeline/run_pipeline.py` with `--sink feishu-whiteboard` (via local `lark-cli`), or bridge other whiteboard MCP / CLI tools with `--sink cmd`.
3. **Keep diagrams evergreen with Live Sync:** the zero-dependency Python 3 pipeline masks emails, phone numbers, cloud keys, and common tokens before building `DiagramIR`, then computes a SHA-256 `source_hash` to skip unchanged inputs automatically.

```mermaid
flowchart LR
  A["Markdown / CSV / JSON / Repo"] --> B["Redact secrets & build DiagramIR"]
  B --> C["source_hash diff check"]
  C --> D["SVG skeleton + Design System"]
  D --> E["svg_qa_check gate"]
  E --> F["SVG file / Feishu Whiteboard / CLI sink"]
```

```bash
# Single run / watch on save / emit crontab (or enable .github/workflows/diagram-live-sync.yml)
python3 ~/.diagram-atlas/pipeline/run_pipeline.py --input docs/arch.md --mode once --theme apple --sink svg-file --out /tmp/da_demo
python3 ~/.diagram-atlas/pipeline/run_pipeline.py --input docs/arch.md --mode watch --sink svg-file --out /tmp/da_demo
python3 ~/.diagram-atlas/pipeline/run_pipeline.py --input docs/arch.md --mode schedule --emit-cron
```

Here are two pure-SVG samples from the repository: an Anthropic-inspired agent control-flow diagram (`#230`) and an Okabe-Ito colorblind-safe paper method overview (`#206`):

![DiagramAtlas #230 Anthropic visual paradigm pure-SVG sample using warm sand canvas and terracotta accents to show agent control-flow patterns](/images/projects/diagram-atlas/anthropic-agent-patterns.svg)
*#230 Anthropic visual paradigm pure-SVG sample: warm sand `#FAF7F2` canvas with `#C96442` accent.*

![DiagramAtlas #206 academic paper Method Overview pure-SVG sample using Okabe-Ito colorblind-safe palette on a white canvas](/images/projects/diagram-atlas/paper-method-overview.svg)
*#206 academic paper Method Overview pure-SVG sample: Okabe-Ito colorblind-safe palette ready for Overleaf.*

## Where it sits alongside existing tools

The 2025–2026 AI diagramming landscape already has strong specialists. Rather than ranking them on one favorite metric, the map below uses two **neutral axes**—*structured / template- or code-driven vs. freeform canvas* (X-axis) and *internal dev / code-coupled vs. cross-role briefings & publishing* (Y-axis). Every quadrant represents a valid workflow:

![Neutral two-axis selection map of the AI diagramming landscape comparing structured/code-driven vs. freeform canvas on the X-axis and internal dev docs vs. cross-role briefings and publishing on the Y-axis, placing DiagramAtlas alongside diagram-design, PaperBanana, LikeC4, Mermaid, Eraser, visual-explainer, next-ai-draw-io, Excalidraw MCP, and Napkin AI](/images/projects/diagram-atlas/ecosystem-positioning.svg)
*Neutral selection map: every quadrant fits a real workflow depending on whether you want template structure or canvas freedom, and internal docs or external briefings.*

Putting the most commonly compared tools side by side makes each tool's trade-offs explicit:

| Tool | Delivery mode | Primitives / taste | Role & scenario frameworks | Canvas round-trip | Drift prevention / Live Sync | Standout strength |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`diagram-design`** | Agent Skill | **Strong (54 types + editorial taste)** | Generic primitives | Standalone HTML | None | **URL brand match, draw.io / Excalidraw redraws** |
| **`next-ai-draw-io` / Excalidraw MCP** | MCP Server | General / sketch | None | **Strong (live canvas edits)** | Manual | **Interactive human + AI round-trip editing** |
| **`LikeC4` / `IcePanel`** | DSL / SaaS (+MCP) | C4 standard | **Deep (software C4 only)** | Model-driven views | **Strong (single source of truth)** | **Large microservice architecture governance** |
| **`PaperBanana`** | Multi-agent pipeline | Academic style | **Deep (papers only)** | Multi-pass critic loop | None | **Automated research-paper figure generation** |
| **`DiagramAtlas`** | Zero-MCP Skill (optional MCP/CLI) | Core types + 6 orthogonal styles | **Strong (146 cross-role frameworks)** | Clean SVG into Feishu Whiteboard / Figma | **Lightweight (`source_hash` + `watch`/CI)** | **Role/scenario framework library + Feishu Whiteboard + lightweight Live Sync** |

Three comparisons explain the trade-off best:

- **`cathrynlavery/diagram-design` ([diagramdesign.dev](https://diagramdesign.dev/)) and `visual-explainer`:** both are excellent agent skills. `diagram-design` covers 54 generic diagram types with sharp editorial taste, URL brand matching, and imports from draw.io, Mermaid, and Excalidraw into self-contained HTML—ideal when you **already know what chart type you want and just want designer-level craft**. DiagramAtlas focuses one layer higher: **146 finished frameworks and structural patterns organized for executive briefings, RFC reviews, postmortems, business analysis, and academic papers**, wired into Feishu Whiteboard, MCP, and Live Sync rather than stopping at standalone HTML.
- **`next-ai-draw-io` and Excalidraw MCP:** strong when you want interactive round-trip editing inside a single canvas over MCP (`draw.io` cloud icons or hand-drawn whiteboards). DiagramAtlas stays **Zero-MCP and file-first** by default because modern coding agents already read files and run scripts—adding MCP/CLI bridging via `--sink cmd` or the optional `mcp_server.py` only when needed—and targets higher-density executive, RFC, and paper layouts.
- **`LikeC4` / `IcePanel` and `PaperBanana`:** deep specialists in one domain (C4 software modeling via DSL, or multi-agent academic figure generation). DiagramAtlas trades single-domain modeling depth for one lightweight system spanning architecture, business decisions, and 24 cross-disciplinary paper templates.

## Current status and how it pairs

The repository currently ships `146` curated S+A pure SVGs (`99` S-Tier core skeletons + `47` A-Tier high-frequency variants, including `24` Okabe-Ito academic paper figures and `5` Big-Tech lab visual paradigms), alongside `88` archived sources for local lookup.

It focuses on turning complex material into standardized decision frameworks and editable SVGs, pairing naturally with the tools you already use: freehand multiplayer collaboration stays in Figma, Excalidraw, or Feishu Whiteboard; live statistical plotting stays in ECharts or Matplotlib; and URL brand matching or legacy draw.io/Excalidraw redraws pair well with `diagram-design`.

Templates default to English for immediate use in open-source docs and academic papers, and your agent localizes labels on generation whenever you need another language. Dragging exported clean SVGs onto a Feishu Whiteboard needs no CLI, while automated updates through `--sink feishu-whiteboard` just use a local `lark-cli` login.

DiagramAtlas is MIT-licensed. Source code lives at [Liyuk/diagram-atlas](https://github.com/Liyuk/diagram-atlas), and the online framework catalog is at [liyuk.github.io/diagram-atlas](https://liyuk.github.io/diagram-atlas/).

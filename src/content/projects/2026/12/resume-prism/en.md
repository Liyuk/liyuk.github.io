---
title: "resume-prism: A Zero-Upload Five-Lens Resume Diagnostic Bench and Probe Lab"
seoTitle: "resume-prism: Zero-Upload Five-Lens Resume Diagnostics"
description: "A zero-upload, browser-local resume diagnostic bench shaped by reviewing 3,000-4,000 resumes: parses PDF, Markdown, and JSON locally, splits drafts across HR and four interviewer lenses, flags ungrounded claims, and bridges to Interview Compass."
primaryQuery: "zero-upload local resume diagnostic tool"
searchIntent: project
relatedQueries: ["why AI rewritten resumes fail interviews", "HR vs interviewer resume screening criteria", "browser-local PDF resume analyzer privacy", "resume-prism vs interview-compass"]
createdAt: 2026-12-17
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/resume-prism
hero:
  src: /images/projects/resume-prism/hero.webp
  alt: "The resume-prism browser workbench with local PDF, Markdown, TXT, and JSON drop-zone input on the left and five parallel reader spectra from HR to Skip-Level Leader on the right"
  caption: "The Five Reader Spectra workbench (v1.2.0). All parsing and rule scans run locally in the browser with no 0-100 composite score and no one-click bullet ghostwriting."
draft: true
tags: [interview, hiring, career-development, campus-recruitment, engineering-management, open-source, typescript, judgment]
translationKey: 2026/12/resume-prism
---

After writing [How to Revise Your Resume: What HR and Interviewers Actually Look For](/en/consulting/2026/12/how-to-revise-your-resume/), I noticed a sticking point even more common than not knowing how to write a resume at all. People often bring a draft that AI tools have already polished into tidy prose, packed with lines like "spearheaded 0-to-1 architecture" and "boosted team efficiency by 50%," and scoring well on popular resume-rating sites. Then they walk into an interview, get two follow-up questions on a bullet saying "built a web video player" (codecs, multi-tab memory limits, garbage collection), and fall apart on the spot.

First, it helps to draw the line between this project and [Interview Compass](/en/projects/2026/10/interview-compass/). **Interview Compass covers the downstream half once you enter interviews or promotion reviews**: defining what a role needs to solve, mapping question intent, and organizing evidence against four calibration levels. [`resume-prism`](https://github.com/Liyuk/resume-prism) (`v1.2.0`, MIT license) is the **upstream 15-minute pre-flight red-pen desk** before you send an application or promo packet. It runs 100% locally in your browser with zero file uploads, accepts `.pdf`, `.md`, `.txt`, and `.json` (JSON Resume) drafts, refuses to output an arbitrary 0-100 score or rewrite bullets for you, and separates one resume across HR, a direct hiring manager, and three interviewer lenses so fragile claims get tightened before they hit a live room, then links surviving stories straight into Interview Compass.

## Why split a resume into five spectra instead of computing one score

Generic resume tools backfire because both sides picture one blurry "employer." In real hiring, a resume passes through five distinct readers: an HR screener, a fundamentals interviewer, a cross-check interviewer, a direct hiring manager, and a skip-level leader. The same line ("owned component development, improved performance by 50%") may look tidy to an HR keyword pass while raising immediate red flags for a cross-check interviewer because it lacks a personal slice and a baseline. Collapsing opposite signals into a single 0-100 score erases the exact warning you need and pushes applicants to stuff even more unverified numbers onto the page.

```mermaid
flowchart LR
    Input["Local PDF (pdfjs-dist) / MD / TXT / JSON + JD"] --> PdfHelper["(y, x) Reading-Order & Bullet Reconstruction"]
    PdfHelper --> Parser["Deterministic Parser & Metric Tokenizer"]
    Parser --> Scanner["Anti-AI-Bloat, Attribution & Ceiling Scanner"]
    Scanner --> Triage["Keep / Narrow / Cut Triage"]
    Parser --> Lenses["Five Reader Spectra (Zero Composite Score)"]
    Scanner --> Lenses
    Triage --> Probes["3-Tier Cascading Probes (L1 -> L2 -> L3)"]
    Probes --> Inline["Red-Pen Bullet Drill & Live Inline Revision"]
    Inline --> Exports["revised-resume.md + interview-defense-cheatsheet.md"]
    Scanner --> Bridge["Interview Compass Bridge (Domains A-H)"]
    Bridge --> Packet["Sanitized 1v1 Diagnostic Packet"]
```

The pure-TypeScript engine runs across four connected pieces:

**1. Browser-local PDF reconstruction and stage-calibrated Five Reader Spectra (`src/pdf.ts`, `src/engine/lenses.ts`).** When you drop a PDF into the workbench, a self-hosted `pdfjs-dist` worker (`docs/vendor/pdfjs/`, with zero external CDNs) reconstructs reading order, section headers, and wrapped bullets from `(y, x)` coordinates locally. You pick a target career stage (`Intern`, `Campus / New Grad`, `Mid-Senior IC`, or `Engineering Manager`) alongside two recurring real-world switches: **Non-Linear / Gap History** (checking for plain context around shutdowns or lateral moves instead of forced upward spin) and **Hobby-to-Pro Crossover** (adding checks for business model, stakeholder work, KPIs, and passion-versus-role boundaries). Stack keywords earn credit at intern or campus levels to prove fundamentals, whereas at senior or management levels a page full of API integration and slow-SQL fixes flags a stage mismatch.

**2. Anti-AI-bloat, attribution, and 20%-30% editing-ceiling scanner (`src/engine/scanner.ts`).** Deterministic bilingual rules catch five common interview traps: **attribution inflation** (claiming solo 0-to-1 leadership on multi-team work without team size or personal scope), **denominator-free metrics** (isolated `+50%` or `3x` claims with no baseline, sample window, or counter-metric; when business data is unavailable, rules steer toward reproducible stability baselines rather than invented percentages), **execution logs**, **AI clichés**, and the **20%-30% editing ceiling** (`ai-veneer-ceiling`, reminding users how much leverage wording alone actually has). Every bullet is then triaged into `Keep`, `Narrow`, or `Cut` to protect the top three proof points per role.

**3. "Video Player Test" 3-tier probes and live inline revision (`src/engine/probes.ts`, `src/workbench.ts`).** For flagged or load-bearing bullets, domain-specific probe packs generate cascading drill questions (`L1 Ownership & Baseline` for cross-check, `L2 Constraints & Alternatives Rejected` for fundamentals, `L3 Failure Modes & Metric Causality` for managers), paired with an explicit reminder at the bottom of every card: **keep trade-offs and rejected options for your 90-second spoken answer rather than cramming them onto the page**. You can edit any red-pen bullet inline (`Drill & Revise Bullet`), watch the deterministic rules re-score live until the line turns forest green (`within-ceiling`), and export `revised-resume.md` plus `interview-defense-cheatsheet.md` in one click.

![resume-prism triage cards and 3-tier cascading probe trees after local PDF parsing showing Keep, Narrow, and Cut cards alongside Video Player Test follow-up layers](/images/projects/resume-prism/probes-and-triage.webp)
*Triage and 3-tier probe view after local PDF parsing, breaking each load-bearing bullet into L1 ownership, L2 constraints, and L3 causality checks.*

**4. Bilingual Before/After benchmarks and Interview Compass bridge (`src/bridge/interview-compass.ts`).** To test that strict rules do not punish grounded writing, the repository locks four bilingual synthetic studies (campus frontend, mid-senior frontend with an involuntary team shutdown, senior commerce backend, and engineering manager) in paired over-packaged (`Before`) and evidence-grounded (`After`) versions. Running `npm test` drops all critical flags to zero (for example, campus frontend drops from `4` to `0` critical flags in English and `3` to `0` in Chinese, with total flags falling from `9` to `0` in both; senior frontend total flags drop from `11` to `0` in English and `12` to `0` in Chinese), moving every case into `within-ceiling`. Remaining gaps map directly to `A-H` domains in [Interview Compass](/en/projects/2026/10/interview-compass/) (centering on Domain `C` metrics causality and Domain `H` attribution and integrity) with stage-matched bilingual deep links.

![resume-prism Before vs After diff view comparing an over-packaged campus frontend draft with 9 red-pen flags against an evidence-grounded version with 0 flags](/images/projects/resume-prism/before-after-diff.webp)
*Before vs. After diff: narrowing "spearheaded company-wide video player, +50% performance" into personal module ownership, test concurrency, and comparable stability baselines.*

## Comparing open-source tools and commercial ATS scanners

Before building this, I checked where existing open-source tools and commercial scanners focus. They largely solve a different job:

- **Reactive Resume** (MIT): A strong open-source visual builder and PDF renderer (18 templates) whose browser `/ats-checker` checks formatting readability and text extraction rather than five-interviewer separation or cascading follow-up probes.
- **OpenResume** (AGPL-3.0): A single-column US-style resume builder and `pdf.js` parser that checks whether English fields (name, email, phone, sections) extract cleanly; it deliberately stops at structural ATS parsing rather than stage calibration, attribution checks, or bilingual interview probes.
- **Resume-Matcher** (Apache-2.0): A local FastAPI, Next.js, and Ollama harness designed to tailor a master resume to a target JD around a composite ATS match score and LLM rewrites, taking the opposite stance from `resume-prism`'s zero-ghostwriting, zero-score design.
- **Commercial ATS scanners and AI writers** (`Jobscan`, `Resume Worded`, `Teal HQ`, `Kickresume`, paid tiers roughly \$24 to \$49.95/month): Optimize around chasing an opaque 80%+ match rate or 90+ score with cloud AI rewrites. Real ATS systems do not rank applicants by those third-party percentages, and hosted scanners send resume drafts through vendor clouds and third-party AI subprocessors.

If you want layout templates and PDF typesetting, use **Reactive Resume** or **RenderCV**. Use `resume-prism` when you already have a working draft and want a pre-application stress test against live interview probing.

## Privacy guarantees, current status, and honest boundaries

**Privacy model:** All `.pdf`, `.md`, `.txt`, and `.json` parsing and five-lens rule checks execute locally in your browser or local Node process. **Nothing is uploaded to a server, and no remote LLM calls are made.** Resume text only leaves your browser if you explicitly copy the **Oral-Drill Prompt** or **Defense Brief** to paste into an external model yourself, or click **Copy Sanitized Diagnostic Packet** (which strips names, emails, phones, URLs, and company names) to share with a human mentor for 1-on-1 calibration.

**Current status and limits:** At `v1.2.0` (`active`), strict typechecking and `18/18` Node 24 tests pass across `(y, x)` PDF coordinate reconstruction, JSON Resume parsing, bilingual scanning, inline re-scoring, CLI commands, and the read-only stdio MCP server. The boundaries are just as explicit:

- **Input format limits:** Local PDF parsing requires a selectable text layer, so image-only scanned PDFs cannot be extracted directly, and **`.docx` files are not parsed directly** (export to a text-layer PDF or paste Markdown or plain text instead). Complex multi-column layouts are still worth a quick glance in the left-hand text box for line wrapping.
- **Rule limits:** Deterministic rules catch common fluff patterns, missing denominators, and stage mismatches, not subtle fabricated details buried in domain jargon. Only speaking through the three-tier probes out loud verifies real depth.
- **Explicit non-goals:** No visual typesetting or PDF export, no one-click AI rewriting or outline generation, no 0-100 composite score or hire/reject verdict, and no bulk HR screening or job-application autofill.

## How to use it

**30-second browser demo:** Open the [resume-prism workbench](https://liyuk.github.io/resume-prism/) (`?lang=en` or `?lang=zh`), drop a local `.pdf`, `.md`, `.txt`, or `.json` file (or start with `Quick 1-3 Bullet Check` or `4 Before / After Case Studies`), inspect the five reader lenses for your target career stage, edit red-pen bullets inline in `Keep / Narrow / Cut` and the 3-tier probes until they turn green, and export `revised-resume.md` and `interview-defense-cheatsheet.md`.

**Local CLI and read-only MCP server (Node >= 24):**

```sh
git clone https://github.com/Liyuk/resume-prism.git
cd resume-prism
npm ci
npm test
```

Run diagnostics, generate probe trees, or attach the read-only stdio MCP tools to a local coding assistant:

```sh
# Analyze a local PDF or Markdown resume (with an optional target JD file)
node ./bin/resume-prism.mjs analyze \
  --file ./tests/fixtures/sample-resume.pdf \
  --stage mid-senior \
  --role frontend \
  --lang en

# Generate 3-tier "Video Player Test" probes
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang zh-CN

# Compare Before vs. After calibration changes
node ./bin/resume-prism.mjs compare --preset senior-frontend-fullstack --lang en

# Start the read-only stdio MCP server (analyze_resume, generate_probes, compare_revisions, bridge_interview_compass)
node ./bin/resume-prism.mjs mcp
```

If you encounter a false-positive rule or a PDF reading-order edge case on a real draft, feel free to share an anonymized sample as an issue in the [GitHub repository](https://github.com/Liyuk/resume-prism).

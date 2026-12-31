---
title: "resume-prism: No Composite Score, No Ghostwriting—Five Lenses and Three-Tier Probes to Ground Your Resume"
seoTitle: "resume-prism: Zero-Upload Five-Lens Resume Diagnostics"
description: "A zero-upload, browser-local resume diagnostic bench built from reviewing 3,000–4,000 resumes: parses PDF, Markdown, and JSON locally, splits drafts across HR and four interviewer lenses, catches denominator-free percentages and AI filler, generates three-tier probes, and links to Interview Compass."
primaryQuery: "zero-upload local resume diagnostic tool"
searchIntent: project
relatedQueries: ["why AI rewritten resumes fail interviews", "HR vs interviewer resume screening criteria", "browser-local PDF resume analyzer privacy", "resume-prism vs interview-compass"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/resume-prism
websiteUrl: https://liyuk.github.io/resume-prism/
highlight: "Open source · Zero-upload 5-lens audit"
hero:
  src: /images/projects/resume-prism/hero.webp
  alt: "The resume-prism browser workbench with local PDF, Markdown, TXT, and JSON drop-zone input on the left and five parallel reader spectra from HR to Skip-Level Leader on the right"
  caption: "The Five Reader Spectra workbench (v1.2.0). All parsing and rule scans run locally in the browser with no 0–100 composite score and no one-click AI ghostwriting."
draft: false
tags: [interview, hiring, career-development, campus-recruitment, engineering-management, open-source, typescript, judgment]
translationKey: 2026/12/resume-prism
---

Countless AI-polished resumes carry almost the exact same line:

> "Spearheaded end-to-end architecture of the Web video player from scratch across the core platform, improving playback performance by 50%."

Drop that sentence into a typical resume grader and it scores well—every keyword and percentage is in place. Sit down in a live interview, though, and watch what happens on the second follow-up question: how did you fall back between hardware and software decoding across multiple browser tabs, how did your sliding-window GC cap memory spikes, and what sample set gave you that 50%? Anyone who dressed up a third-party player SDK as "from-scratch architecture" stalls right there.

It helps to draw the boundary with this site's companion tool first: [Interview Compass](/en/projects/2026/10/interview-compass/) handles the downstream half once you reach interviews or promotion packets, helping you define the problem a role exists to solve and structure spoken evidence against four calibration levels. [`resume-prism`](https://github.com/Liyuk/resume-prism) (`v1.2.0`, MIT license)—paired with a browser-only [local workbench](https://liyuk.github.io/resume-prism/)—turns the review criteria from [How to Revise Your Resume](/en/consulting/2026/12/how-to-revise-your-resume/) into an upstream red-pen check before you send an application. It parses `.pdf`, `.md`, `.txt`, and `.json` drafts on your machine, refuses to hand out a 0–100 composite score or rewrite bullets for you, and passes each claim in front of five distinct readers so shaky wording gets tightened before it enters the room.

## How Five Readers Dissect One "Video Player" Bullet

A real resume has to clear at least five different readers: an HR screener, a fundamentals interviewer, a cross-check interviewer, a direct hiring manager, and a skip-level leader. Averaging five conflicting signals into a single 0–100 score blurs away the exact lines you need to fix.

Take the repository's built-in campus frontend fixture (`campus-new-grad`) to see what `resume-prism` actually outputs across the five lenses, three-tier probes, and tightened rewrite:

<details open>
<summary>Open the dissection log: five-lens scan, L1–L3 Video Player probes, and the tightened rewrite</summary>

**Draft under inspection (stage: `Campus / New Grad` · `Frontend`):**
- `Spearheaded end-to-end architecture of the Web video player from scratch across the core platform, improving playback performance by 50%.`
- Sibling bullets in the same internship block: `Responsible for developing live comment UI widgets, integrating APIs, and fixing bugs, significantly improved team efficiency.` / `Built from scratch a holistic component build workflow that delivered 3x developer productivity.`

**Layer 1: Rule scan and what lights up across the five lenses**
- **Attribution inflation (`attribution-inflation` · critical)**: `"Spearheaded"` and `"from scratch across the core platform"` turn a team player into solo ownership with no team headcount or personal module slice; the cross-check interviewer (Lens 3) exposes that on the first question about teammate boundaries.
- **Denominator-free metrics (`denominator-free-metric` · critical)**: `"50%"` and `"3x"` lack a pre-change baseline, sample window, and counter-metric; when real business numbers are unavailable, rules tell you to fall back to reproducible stability baselines rather than making up percentages.
- **Stage mismatch and AI clichés (`stage-mismatch` / `ai-veneer-ceiling`)**: An internship bullet wears five-year architecture slogans (`"holistic"`, `"significantly improved"`); the draft triggers `3` critical flags (`4` in the EN fixture, `3` in ZH) and `9` total flags, landing in `exceeds-defensible-depth`.
- **Triage**: The video player line has real technical footing, so it is marked `Narrow`; pure filler lines are marked `Cut`.

**Layer 2: The "Video Player Test" three-tier probe tree (`L1 → L2 → L3`)**
- **L1 · Context & Ownership (Cross-Check · Lens 3)**: What state was the playback pipeline in before you touched it? How many engineers were on the team, what did teammates own, and which exact decision or module was yours? For `"50%"`, what were the baseline, denominator, sample window, and industry norm?
- **L2 · Constraints & Alternatives (Fundamentals · Lens 2)**: Which codecs did you choose (H.264, H.265, hardware vs. software fallback)? How did you cap CPU and memory across multiple tabs or app instances, virtualize or decouple the container, and trigger sliding-window GC?
- **L3 · Failure Modes & Causality (HM & Skip-Level · Lens 4 / 5)**: What broke in production (black first frame, seek deadlock, multi-tab OOM crash)? Without final retention attribution, how did you isolate startup latency and peak memory against comparable products, and which higher-complexity decoding option did you reject?
- *The Video Player Rule*: **Keep those rejected alternatives and implementation trade-offs off the resume page**—plant a clean, verifiable outcome hook on paper and hold the three-layer defense for a 90-second spoken answer.

**Layer 3: Inline narrowing (`within-ceiling` · critical flags `4 → 0`, total flags `9 → 0`)**
- State team context: `Frontend Intern @ Nebula Media (6-person playback squad, 2025.07 - 2025.11)`
- Tightened bullet 1: `To reduce playback drop-off caused by peak-hour lag and multi-tab crashes, I personally owned container decoupling and sliding-window GC reclamation, bringing startup latency and peak client memory within the stability baseline of comparable products (verified across 120 1080p test sessions, 0 OOM crashes at 4 concurrent tabs).`
- Tightened bullet 2: `Added abort tokens for HLS/MSE prefetching and structured playback trace logs so black-first-frame defects shifted from irreproducible to deterministically replayable.`

</details>

You never need to memorize rule IDs in the workbench. Open a `Keep / Narrow / Cut` card, edit the flagged line directly, and the rule scanner re-runs on every keystroke until the inflated phrasing drops back into the green `within-ceiling` band.

![resume-prism triage cards and 3-tier cascading probe trees after local PDF parsing showing Keep, Narrow, and Cut cards alongside Video Player Test follow-up layers](/images/projects/resume-prism/probes-and-triage.webp)
*Triage and three-tier probe view after local PDF parsing, splitting each load-bearing bullet into L1 ownership, L2 constraints, and L3 causality checks.*

The repository locks four bilingual case studies (campus frontend, mid-senior frontend after a business-line shutdown, senior commerce backend, and engineering manager). Running `npm test` confirms that every `After` revision drives critical and total flags to zero (`9 → 0` in both EN and ZH for campus frontend; `11 → 0` EN and `12 → 0` ZH for senior frontend)—strict rules block empty inflation without punishing grounded work.

![resume-prism Before vs After diff view comparing an over-packaged campus frontend draft with 9 red-pen flags against an evidence-grounded version with 0 flags](/images/projects/resume-prism/before-after-diff.webp)
*Before vs. After diff: narrowing "Spearheaded... video player... 50%" into personal module scope inside a 6-person squad, 120 test sessions, and replayable trace logs.*

## Local Parsing, the 20%–30% Ceiling, and Where Other Resume Tools Diverge

When you drop a PDF into the workbench, a self-hosted `pdfjs-dist` worker (`docs/vendor/pdfjs/`, with no external CDN) reconstructs reading order, section headings, and wrapped bullets from `(y, x)` coordinates locally in your browser; pasting Markdown, plain text, or JSON Resume skips PDF extraction altogether. One format limit up front: **`.docx` files are not parsed directly** because Word text boxes and nested tables scramble multi-column reading order. Export to a PDF with a selectable text layer or paste plain text instead; image-only scanned PDFs are also rejected with a clear prompt.

Alongside the four career stages (`Intern`, `Campus / New Grad`, `Mid-Senior IC`, `Engineering Manager`), the engine includes two switches drawn from consulting sessions: **Non-Linear / Gap History** (checking that shutdowns or lateral moves have a plain factual line rather than a forced upward arc) and **Hobby-to-Pro Crossover** (injecting four reality checks into the Skip-Level lens: commercial model, people-facing execution, KPI accountability, and job-versus-passion boundaries). Behind the whole scanner sits one hard rule: **resume editing only unlocks roughly 20%–30% upside** (`ai-veneer-ceiling`). It can clarify real work you explained poorly, not manufacture depth you never built. Once your bullets are grounded, `src/bridge/interview-compass.ts` deep-links weak spots straight into [Interview Compass](/en/projects/2026/10/interview-compass/) domains `A–H`, centered on Domain `C` (metrics causality) and Domain `H` (attribution and integrity).

That stance puts `resume-prism` in a different category from other tools. **Reactive Resume** (MIT) and **RenderCV** focus on visual layout and clean PDF typesetting; **OpenResume** (AGPL-3.0) focuses on US single-column formatting and `pdf.js` field extraction; **Resume-Matcher** (Apache-2.0) pairs local Ollama models with a composite ATS match score to rewrite drafts; and commercial scanners and AI writers like **Jobscan**, **Resume Worded**, **Teal HQ**, and **Kickresume** (paid plans around \$24–\$49.95/month) revolve around chasing an 80%+ match rate or 90+ score with cloud rewrites. Use Reactive Resume or RenderCV when you want layout and PDF export; use `resume-prism` right before submitting to put your draft in front of five skeptical readers and cut out every line that crumbles under probing.

## Run Your Own Draft Through the Five Lenses

Open the [browser workbench](https://liyuk.github.io/resume-prism/) (`?lang=en` or `?lang=zh`), drop in a local `.pdf`, `.md`, `.txt`, or `.json` file—or start with `Quick 1–3 Bullet Check` or the `4 Before / After` studies—and edit flagged lines until they turn green, then export `revised-resume.md` and `interview-defense-cheatsheet.md`. If you want human calibration from a mentor, **Copy Sanitized Diagnostic Packet** strips names, emails, phones, URLs, and company names first; only that deliberate copy action (or exporting the Oral-Drill Prompt yourself) sends text outside the browser tab.

In a terminal or local coding assistant on Node 24+, you can run the CLI or read-only stdio MCP server directly:

```sh
git clone https://github.com/Liyuk/resume-prism.git && cd resume-prism
npm ci && npm test
node ./bin/resume-prism.mjs analyze --file ./tests/fixtures/sample-resume.pdf --stage mid-senior --role frontend --lang en
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang en
node ./bin/resume-prism.mjs mcp
```

A few clear limits keep expectations honest: **it cannot prove authorship or truthfulness**—deterministic rules catch common phrasing inflation, missing denominators, and stage mismatches, not plausible benchmark numbers fabricated in domain jargon; **and it cannot replace a domain mock interview**—only answering L1–L3 aloud without notes, or letting a peer in your field press you through all three layers, tests live depth. It also **does not typeset or export PDFs, ghostwrite bullets, emit 0–100 scores, or parse `.docx` files and image scans**. Anonymized false-positive bullets or tricky multi-column PDF samples are welcome via issues in the [GitHub repository](https://github.com/Liyuk/resume-prism).

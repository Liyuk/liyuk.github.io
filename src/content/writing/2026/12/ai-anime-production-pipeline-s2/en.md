---
title: "24 AI-Animated Episodes in 37 Hours: Season 2 Costs, Rework, and Audio Upgrades"
seoTitle: "24 AI-Animated Episodes in 37 Hours: Season 2 Postmortem"
description: "A postmortem on producing 24 vertical AI-animated episodes of Funding's Bizarre Adventures Season 2 in 37.6 wall-clock hours: 6,085 agent turns, 7 credit-burning prompt lessons, and a zero-video-credit upgrade to 10 original OST tracks plus local voice cloning."
locale: en
translationStatus: reviewed
createdAt: 2026-12-29
type: case-study
draft: false
tags: [ai, workflow, engineering, quality, human-ai-collaboration, everyday-life]
translationKey: 2026/12/ai-anime-production-pipeline-s2
primaryQuery: "AI animated series production postmortem"
searchIntent: howto
relatedQueries:
  - "Google Flow video generation lessons"
  - "how to reduce AI animation rework rate"
  - "multi-agent AI video generation cost"
  - "AI anime OST and local voice cloning"
citationUrls:
  - https://colab.research.google.com/signup
  - https://one.google.com/
---

When I wrapped up the 16 episodes of Season 1 (12.2 minutes total), my takeaway was simple. Today's video models can mostly carry cozy, low-stakes slice-of-life shorts. Still, Season 1 never left our living room or bedroom. For Season 2, I raised the bar—*Funding's Bizarre Adventures* Season 2 (`S2E01–S2E24`) expanded to 24 episodes covering months 7 to 11 after Funding came home, running 62 to 70 seconds each for 25.5 minutes total.

Instead of one uniform look, Season 2 rotated through 24 genres and visual shells: *Final Fantasy*, 3D *Zelda*, *Okami* ink-wash seasons, *Inception* layered papercraft, and more. It shipped 48 final MP4s (24 episodes × 2 languages) plus 48 vertical `1080×1920` covers. Wall-clock time from kickoff to archive was 37.6 hours across two calendar days. Google Flow burned 5,058 credits across the 24 episodes—1,142 credits (-18.4%) under the 6,200-credit cap.

If you missed how the Season 1 pipeline was put together, see the earlier post, [Making 16 Vertical AI-Animated Episodes: Gates and Consistency Are Harder Than Generation](/en/writing/2026/12/ai-anime-production-pipeline-s1/). This piece tracks only what happened once Season 2 ran for real: the bill, the failures, and a major audio upgrade that cost zero video credits.

## Time and Token Bill: Where Multi-Agent Overhead Actually Went

Season 1 could still be babysat semi-manually. At 24 episodes and nearly 300 shots, the work had to fan out across parallel agents. Season 2 spun up 1 main session and 63 subagents—14 browser/Flow subagents submitting music, OP/ED sequences, main-season shots, and three rework passes, plus 49 image and storyboard subagents handling style demos, multi-angle house plates, episode boards, and deduplication reviews.

Raw wall-clock time (37.6 hours) looks alarming until you count only active turns separated by gaps of five minutes or less (stripping out review pauses, wait time, and idle subagents):

- **Main session**: 367.8 minutes (6.13 hours) covering script planning, prompt orchestration, download QA, FFmpeg re-encoding, and archiving;
- **14 browser/Flow subagents**: 480.6 cumulative minutes (8.01 hours), run in parallel so wall-clock impact was far smaller;
- **49 image and storyboard subagents**: 65.8 cumulative minutes (1.10 hours).

Token consumption tells a similar story. Across all 64 agents/sessions, Season 2 ran **6,085 turns**, touching roughly `1.43B` apparent context tokens (38.94M + 1,392.99M = 1,431.93M). A **97.3%** blended cache-hit rate compressed actual uncached input down to **38.94M**, alongside **2.58M** output tokens. The split by role is stark:

| Layer | Agents | Turns | Uncached Input | Cache Read | Output | Cache Hit Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Main session · Planning model | 1 | 212 | 6.48M | 41.86M | 0.28M | 86.6% |
| Main session · Execution model | 1 | 668 | 8.46M | 183.38M | 0.68M | 95.6% |
| Subagents · Browser & image execution | 53 | 5,084 | 23.01M | 1,163.33M | 1.36M | 98.1% |
| Subagents · Script & storyboard review | 10 | 121 | 0.99M | 4.43M | 0.27M | 81.8% |
| **Total (no double counting)** | **64** | **6,085** | **38.94M** | **1,392.99M** | **2.58M** | **97.3%** |

*Accounting note*: The main session is split into planning and execution rows without double-counting headcount (64 unique agents total). The 53 execution subagents consist of 14 browser agents and 39 image/helper agents. Individual rows may differ by ±0.01M due to rounding; totals come directly from raw logs.

One structural pattern jumps out: **53 execution subagents consumed 83.6% of all turns and 83.5% of cache reads, yet only `59.1%` of uncached input**. The heaviest offenders were browser agents dragging full DOM snapshots—because Flow has no native API or MCP, agents had to click through the web UI cell by cell. One agent submitting 31 shots peaked at 871 turns and ~217M cache reads. By contrast, the main planning model used just **3.5%** of turns (212) and **10.9%** of output tokens, yet drove all architecture, deduplication, and rework decisions.

It also helps to separate money from time so 37.6 hours does not read like a zero-cost myth. Only 6.13 hours were active main-session work; the rest was parallel waiting and human review. The 5,058 Flow credits map to roughly **\$40–\$50** under a Google AI Ultra subscription (about **\$1.6–\$2.0/minute** of finished video credits). Token usage stayed manageable thanks to the 97.3% cache-hit rate, but those 6,085 turns are still real model calls, not free compute.

## Four Production Passes and a 22.7% Rework Rate: Why Half-Fixes Cost the Most

Video generation in Flow ran across four passes totaling **362 calls** (plus 3 zero-credit composites or reuses):

| Pass | Scope | Target Shots | Calls Run | Billed Credits | Effective Credits | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| Pass 1 · Full draft | `S2E01–S2E24` | 298 | 295 | 3,990 cr | 3,990 cr | Includes 3 zero-credit reuses; ~3 safety false-positives auto-refunded |
| Pass 2 · Option A polish | 24 close-ups across 8 eps | 24 | 24 | 339 cr | 339 cr | Ruff fixes, watermark removal, `S2E12` style alignment |
| Pass 3 · Defect cleanup | 6 shots across 5 eps | 6 | 6 | 87 cr | 87 cr | `S2E19` double binoculars, 4 wood-beam ceilings, `S2E24` cut |
| Pass 4 · Final sweep | 32 shots across 16 eps | 32 | 37 | 642 cr | 462 cr | Remaining 27 Siamese-drift shots, `S2E02` 3D, `S2E09` clippers |
| **Season total** | **24 episodes** | — | **362** | **5,058 cr** | **4,878 cr** | **6,200 cr cap, 1,142 cr remaining** |

With 295 Pass 1 calls and 67 rework calls across Passes 2–4, the rework rate hit **22.7%** (`67/295`; total rework pool `1,068 cr`, or `21.1%` of the season). Yet the 5,058 credits were not what bothered me in hindsight. Two avoidable mistakes did.

The first was the **half-measure "Option A" polish**. When Pass 1 came back with Funding looking like a sleek shorthair Siamese in too many shots, I tried to compromise in Pass 2 by fixing only the 24 most glaring close-ups across 8 episodes. Once stitched together, the remaining 27 Siamese-drift shots clashed badly on every cut, so Pass 4 still had to clear them all (32 target shots, 37 calls including retries). I saved zero credits and paid for an entire extra cycle of downloading, contact-sheeting, human QA, and re-encoding. Execution itself was fast—the 31-shot batch in Pass 4 took only 11 minutes to generate and 10 minutes to download and inspect. Hesitation was what burned time.

The second was **156 credits lost to a UI mis-click**. Under our generation spec (`Omni 1.2 Flash`, `9:16`, `720p`, `x1`), the billed rate was `3 cr/s` (12 cr for 4s, 15 cr for 5s). During Pass 4 fixes on `S2E09`, Flow's duration slider jumped unexpectedly to `11s / 15s / 15s` instead of `4s / 5s / 4s`. The browser subagent submitted without asserting the duration label, ruining all three shots for **156 billed credits** (the full cost of those discarded clips, not just the duration delta). Add the 24 cr spent retrying a contaminated reference image, and Pass 4 alone burned 180 cr in dead clips.

Roughly speaking, avoiding the core poison phrase, skipping the half-fix, and locking the slider would have brought the season close to **~4,200 credits** (items overlap across shots, so 750 and 156 cannot be subtracted mechanically).

To stop fighting a probabilistic model, I also enforced a **hard 3-retry circuit breaker per shot**. After three failed attempts, the shot drops down a fallback ladder: `0-cr post-production fallback (still Ken Burns or reusing an approved clip) → split action → change camera angle`. Two examples paid off cleanly: `S2E05` (*Everything Everywhere All at Once*) used FFmpeg `xstack` to build a four-panel split screen for zero credits; `S2E13` (*Octopath Traveler*) reused two approved clips stamped with `SAVE #42 / #299` UI overlays. Both saved credits and actually strengthened the gag.

## Seven Credit-Burning Prompt Lessons You Cannot Skip

Break down the 67 rework calls and one number dominates: **51 shots (`51/67`, or `76.1%`, ~750 cr) failed because of the same early prompt poison phrase**. Six other concrete traps rounded out Season 2 (estimated credit figures below overlap where single shots had multiple defects, so do not sum them):

1. **Species anchor and positive ruff phrasing (~750 cr)**: To keep Funding's slim 7-to-11-month build, the draft prompt included `slender` and `NO winter lion mane`. Flow read "slim + no mane" as a short-haired Siamese across 51 shots in 16 episodes. Replacing it with positive phrasing—medium-long fluffy colorpoint Siberian Forest Cat (`NOT a sleek shorthair Siamese cat!`), compact 3 kg frame, soft fluffy cream ruff, plush torso, and thick bushy tail—fixed it.
2. **Prop geometry and negative guards (~84 cr + cover redo)**: In `S2E09` (nail-trimming battle), writing `metallic nail clipper` gave me human folding-lever clippers every time. The fix was spelling out `SCISSOR-STYLE PET CAT NAIL TRIMMER`—curved half-moon blades, red-and-black finger-ring scissor handles, and an explicit ban on flat folding human clippers.
3. **Disconnect contaminated reference images during rework (~24 cr)**: The follow-up trap on the same episode. When regenerating `S2E09`, leaving the old `S2E09_demo.png` attached as a style reference bled the wrong folding-lever clippers straight into the first two seconds of the new clip. When fixing a prop or style defect, attach only a clean character sheet or run with zero reference images—never keep a tainted demo image.
4. **Render-dimension locks (~27 cr)**: Plain `anime style` breaks down across 24 rotating styles. In `S2E02` (3D), `shot_11` snapped to flat 2D; in `S2E24` (2D), `shot_03` jumped to photorealistic 3D. Splitting 2D and 3D into mutually exclusive templates solved it: 2D requires hand-drawn line art plus flat cel shading and bans 3D CGI; 3D specifies stylized semi-3D animated film shading and bans flat 2D cel.
5. **Eye-color locks under warm lighting (~30 cr)**: Golden-hour lighting in `S2E23` dutifully tinted Funding's icy blue-grey eyes amber. Warm-lit scenes need an explicit `expressive icy blue-grey eyes (NOT yellow/amber eyes)`.
6. **Clean-shaven and closed-mouth locks (~30 cr)**: Even after Season 1 taught this lesson, `S2E14` grew stubble on the male lead and `S2E19` had both leads grinning wide in silent shots. Keep pasting the full lock: young man in his 20s, clean-shaven, thin-framed glasses, mouth completely closed, zero lip movement.
7. **Clean ceilings and zero-text rules (~75 cr)**: Four living-room shots sprouted wood-beam ceiling grids, `S2E04` invented a watermark reading `Funding 自拍`, and `S2E09`'s high-saturation manga look generated Japanese SFX text (`ドォーン`). White flat ceilings and `ZERO TEXT / WATERMARKS` block the first two; for SFX text, the model treats onomatopoeia as part of the `manga-anime` style itself, so swap `manga` for `vivid cel-shaded action anime` whenever you want clean frames.

## Scripts Are Actually the Hardest Part: Turning Daily Notes Into 24 Episodes

Once generation and assembly are automated, the real bottleneck stops being compute and becomes **what each episode is actually about**. Trying to invent 24 vertical shorts from scratch at a desk dries up around Episode 6. Five habits kept Season 2 moving:

1. **Daily note bank + AI abstraction + light human edit**: Before starting, my notes app held ~30 tiny cat moments (guarding cardboard boxes, airplane-ears at the sight of nail clippers, refusing to leave an open suitcase). Feeding raw scraps to AI let it extract the comic core, fit a three-beat structure (setup → escalation → twist), and draft shot lists. My job shrank from inventing stories from 0 to 1 into trimming rhythm and tone from 0.7 to 1.
2. **Old bottles, new wine—borrowing classic genre shells**: Sixty seconds leaves no time for world-building. Borrowing familiar shells—games (*Final Fantasy*, *Zelda: Breath of the Wild*, *Okami*), films (*Inception* papercraft layers), anime (*Baccano!* retro train, shonen nail-clipping duel), and web-novel high concepts (cardboard-box isekai market)—tells the viewer where the joke lives in frame one.
   - **Real example (`S2E09`)**: My raw note was one line: "the second the clippers come out, Funding flattens her ears into a ball." AI abstracted a slow-motion shonen weapon-draw gag. Three beats locked in: slow-mo scissor-clipper draw / aura standoff / hard cut to reality snipping thin air. My only edit was deleting the dialogue so Funding just glared silently.
3. **Dramatic contrast ("treating tiny errands like boss fights")**: Framing nail trimming, box guarding, or snack defense with dead-serious cinematography maximizes comedic density in 60 seconds.
4. **Human–cat perspective mismatch**: Funding narrates via deadpan internal voice-over while the parents react only off-screen. Misunderstandings generate jokes naturally—and keep the lead character's mouth closed, avoiding lip-sync rework.
5. **Batch filtering with shootability gates**: Generate 30–40 "daily scrap × classic shell" pairings up front, keep 24, and kill shots requiring complex multi-person fights or intricate hand interactions **at the script stage**.

I expected visuals and music to be the real bottleneck in Season 2. It turned out to be the opposite—Flow and Lyria moved fastest, while scripts were the hardest part to force. AI is great at stretching a structure from 0.7 to 1, not at living through real moments; what separates a watchable short from template slop is usually that one lived-in line sitting in your notes app.

## Zero-Video-Credit Audio Upgrade: 10 Original OSTs and Local Voice Cloning

Once the picture locked, two post-production gaps stood out: rotating just 3 BGM tracks across 24 episodes fatigued viewers quickly, and silent parents left the show feeling less like a three-member household.

Neither fix required a single extra Flow video credit.

On the music side, Flow Music (Lyria) expanded the 3 base tracks into **8 distinct instrumental cues**; combined with Season 2's OP and ED, the season shipped **10 original OST tracks**. Each BGM covers only 1 to 6 episodes. Alongside the original isekai adventure orchestra, comic pizzicato, and warm piano strings, Season 2 added 1930s swing jazz (*Cuphead* hair dryer, retro train, canned-food detective), shamisen plus shakuhachi (*Okami* ink-wash), 16-bit chiptune RPG (*Portal*, *Octopath*, floor-is-lava), symphonic boss-battle cues (*Final Fantasy*, *Zelda*, robot vacuum, nail clippers), and a late-night music-box rain lullaby (*4AM Inside Out*, *Inception*, finale).

Here is the full 10-track Season 2 OST preview:

<div class="video-embed">
  <iframe
    src="https://www.youtube-nocookie.com/embed/0lrpcR_s37o"
    title="Funding's Bizarre Adventures | Season 2 OST Preview — All 10 Tracks"
    loading="lazy"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    referrerpolicy="strict-origin-when-cross-origin"
    allowfullscreen
  ></iframe>
</div>

If the player does not render in your RSS reader, open the [YouTube watch page ↗](https://www.youtube.com/watch?v=0lrpcR_s37o) or [YouTube Shorts link ↗](https://youtube.com/shorts/0lrpcR_s37o).

Voice lines ran 100% locally. I trimmed two clean reference clips from Season 1—`6.89s` for Mom, `7.37s` for Dad—and ran `f5-tts-mlx` on Apple Silicon for zero-cost voice cloning. That produced **48 parent reaction lines** (148.1 seconds total) with zero errors.

Mixing rules live inside the local assembly script: the OP plays solo for the first 1.8 seconds; body BGM defaults to `0.40` and ducks smoothly to `0.18` (~-7 dB) whenever a cloned parent voice (or Funding's rare spoken line in the finale) enters. Both English and bilingual releases share the English voice track, displaying non-intrusive `MOM` / `DAD` badge subtitles above Funding's OS. After one rework round, batch re-encoding 14 episodes (28 MP4s) took **4 minutes 34 seconds** (under 10 seconds per file)—meaning a full 24-episode, 48-file re-encode runs under 8 minutes.

Packaging kept Season 1's clean separation of master video and language layers: zero extra video credits to export **48 MP4s and 48 vertical `1080×1920` covers** (clean text-free overseas cuts plus bilingual cuts), followed by MD5-verified cleanup of duplicate temporary downloads.

## Stack Comparison: Google Flow + Lyria vs. Colab MiniMax H3 + ComfyUI

This repository was originally named with MiniMax H3 in mind. During early Season 1 tests on Colab, editing scripts, tweaking prompts, and reading logs left the GPU idling ~80% of the time. I switched the default rule to keep Colab disconnected (`0 CU`) and shipped the series on Google Flow.

| Dimension | Google Flow + Lyria | Google Colab + MiniMax H3 + ComfyUI |
| :--- | :--- | :--- |
| Billing | Per clip/second credits (`Omni 1.2 Flash` `3 cr/s`; safety false-positives refunded; Lyria uses zero video credits) | Per-minute Compute Units (Pay-As-You-Go / Pro \$9.99 for 100 CU, Pro+ \$49.99 for 600 CU, ~\$0.08–\$0.10/CU) |
| GPU / Rate reference | Managed cloud, no GPU selection | L4 (24 GB) ~1.7–2.4 CU/hr; A100 80 GB dynamic ~13+ CU/hr |
| Equivalent cost (362 clips) | **5,058 cr** actual; ~**\$40–\$50** at Ultra rates (near \$0 marginal cash if already subscribed with spare credits) | Estimated 9–18 hrs pure offline batch on A100 80 GB (1.5–3 min/clip = 120–240 CU, ~**\$10–\$24**); interactive tweaking doubles it |
| Hidden costs | No API/MCP; 53 execution agents ate 83.6% of turns plus UI slider-jump risk | Environment ops, 33B cold starts, custom node bugs, idle GPU billing while reviewing |
| Automation & control | Web UI; no LoRA, ControlNet, or fixed seed; keyword safety false-positives | Native JSON API + queues, fixed seed / LoRA / ControlNet, audio-video sync, no cloud moderation blocks |
| Music ecosystem | Built-in Lyria (10 OST tracks, zero video credits) | No turnkey multi-genre instrumental generator |

The rule of thumb is straightforward: **for interactive exploration, rotating styles, and personal projects**, pick Flow + Lyria so you never pay GPU rent while thinking. **Once style is locked, everything is scripted, and you are ready to batch hundreds of shots offline**, spin up a big GPU with ComfyUI's API and shut it down automatically.

## Overseas Distribution Pitfalls: Why You Should Not Dump a Whole Season at Once

Domestic Chinese micro-drama apps like Hongguo (ByteDance's free ad-supported drama app) routinely drop full seasons at once backed by paid user acquisition. Overseas **TikTok, Instagram Reels, and YouTube Shorts** work differently: flooding an account with dozens of posts at once cannibalizes initial test pools and triggers spam/duplicate-content flags.

For Season 2, I compiled a machine-readable release queue (guarded by a local state log to prevent duplicates) covering 27 vertical items (`#01–#24` main episodes → `#25` full 50s OP → `#26` full 52s ED → `#27` 42.5s OST teaser, plus a separate **YouTube-only** `16:9` 21-minute full OST album), spaced across **8 main weeks + Week 9 extras**:

- **Week 1 cold start (4 episodes in 6 days)**: Mon, Tue, Thu, Sat (`S2E01–S2E04`) to establish the Season 2 playlist;
- **Weeks 2–7 steady cadence (Tue / Thu / Sat)**: consistently posted at **`17:00–19:00 PT`** (catching `20:00–22:00 ET` evening prime time and morning traffic in Asia);
- **Week 8 finale + Week 9 extras**: `S2E23` (Tue) and `S2E24` (Thu) close the season; `#25–#27` ship in Week 9 so they never compete with episode slots.

Four traps stand out when batch-posting AI animation overseas:

1. **Cross-platform duplicate detection and watermark penalties**: Upload directly from clean local masters to each platform—never cross-post watermarked downloads. Run **idempotency checks** (query live posts + local state log) before auto-publishing so retries never create duplicates.
2. **Hashtag limits and aspect-ratio mixing**: I trimmed 10–11 tags per episode down to **5 targeted hashtags** to match IG Reels limits; the `16:9` full OST album goes exclusively to YouTube.
3. **AI disclosure vs. low-effort spam throttling**: All three platforms permit properly disclosed, story-driven AI animation to distribute and monetize; what gets throttled is template spam. I upload custom vertical covers (avoiding dark auto-frames), pin a discussion comment within 2 minutes, and reply to the first 10 comments in Funding's deadpan voice within 2 hours.
4. **Do not delete and repost early zero-view clips**: On `@where_isfunding`, an IG Reel sat at `0` views on day one and climbed to `169` on its own days later. On TikTok, the sharpest drop-off is at `1–2 seconds` (lead immediately with the cat's face or action). Deleting and re-uploading is the fastest way to trip duplicate filters.

I assumed shipping 24 episodes in 37.6 hours was the hard part. Overseas platforms disagree—they would much rather you drip-feed a season over 8 weeks than dump 24 clips overnight. Finishing the files is only half the job; matching platform cadence is the other half.

## Where This Workflow Breaks Down: Self-Critique and Boundaries

Before this starts sounding like a victory lap, let me throw two buckets of cold water on my own pipeline. Just because it carried Season 2 does not mean it works everywhere.

- **"\$40–\$50 for 24 episodes" really trades cash for time and taste**: The video credits look cheap on paper. Add 6,085 multi-agent turns plus my own hours spent writing scripts, scanning contact sheets, spotting drift, and tightening edits, and at a normal hourly rate this is not cheaper than hiring a team. It pencils out only because I am documenting my own cat—my time is the hobby itself, not payroll.
- **Hit daily commercial cadence, strict face locks, or multi-person fights, and zero-infra cloud breaks fast**: Flow has no fixed seed, no LoRA, and no native API. Browser subagents dragging DOM snapshots cell by cell are a solo hack, not production infrastructure. Season 2 kept rework at 22.7% largely because "one style per episode + off-screen parent voices" sidestepped the model's weakest spots. If a client demands the exact same face fighting through 30 episodes with zero drift, a light cloud setup collapses under QA and retries.

Put simply, the decision splits along three lines:

- **Stay light on Flow + Lyria**: personal logs, hobby projects, and cheap concept testing where you do not want to pay GPU rent while thinking.
- **Move to ComfyUI + LoRA batching**: locked IPs in long-running series, steady output of hundreds of minutes a month, strict face consistency, and 100% reproducibility.
- **Skip pure AI video altogether**: photorealistic multi-actor dialogue or hero commercial plates—shooting live-action or running a conventional 3D pipeline still saves headaches.

## Hard Rules Left Behind After Two Seasons

After 40 episodes across two seasons, I no longer believe longer "magic spells" stabilize video models. What actually saves money is unglamorous engineering discipline:

- **Zero-cost prompt linter before submission**: Regex-scan banned patterns (`slender` paired with `NO mane`, bare `nail clipper`, moderation-prone words like `Mom`/`Dad`/`Family`, and instrument names) to block the poison phrases responsible for `76.1%` (`51/67`) of rework before spending a credit.
- **Fix global character defects in one full sweep**: Clear systemic identity drift against a complete checklist—never repeat Pass 2's half-fix of 24 shots while leaving 27 broken.
- **Double-assert specs before clicking submit**: Browser agents must assert `Omni 1.2 Flash`, `9:16`, `720p`, `x1`, and an exact credit label of `12 credits` or `15 credits` before clicking `Start generation`, preventing another 156-credit slider mishap.
- **Disconnect tainted references on rework**: Never keep old `demo.png` attachments when fixing props or render style.
- **Guard against out-of-order batch downloads**: Flow's media library (`All media → Videos`) sorts by **completion time**, not submission order. Keep downloads pinned to scripted filename prefixes plus 3-frame contact-sheet verification.

Season 2's 24 episodes are finalized and rolling out over 8 weeks on `@where_isfunding`. This is a personal project documenting Funding growing up—I have no intention of chasing paid domestic user-acquisition odds.

After 37.6 hours, 25.5 minutes, 48 final MP4s, and 10 original tracks, what stuck around were pre-submit assertions and regexes, not longer prompts. Season 3 is on hold until these 24 episodes finish rolling out and enough fresh daily moments pile up.

If you want the wider industry economics—9-item production cost splits, lifecycle funding funnels, named company filings, platform settlement scenarios, and payback thresholds across 5 layers and 9 pieces of industrial infrastructure—continue with the companion working paper: [Cheaper Video Won't Save AI Micro-Dramas: Zero-Infrastructure Solo Baseline, Full-Cost Accounting, and Platform Settlement Scenarios](/en/research/2026/12/ai-anime-industrial-pipeline-economics/).

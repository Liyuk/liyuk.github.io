---
title: "Making a 16-Episode Vertical AI Anime: Consistency and QA Gates Matter More Than Generation"
seoTitle: "Making a 16-Episode AI Anime: Consistency & QA Pipeline"
description: A field retrospective on producing Funding's Bizarre Adventures Season 1 (16 vertical episodes) with Google Flow, a coding agent, and ffmpeg—why single-clip generation is only 60/100, and how serialization depends on hard specs, four QA gates, and decoupled assembly.
locale: en
translationStatus: reviewed
createdAt: 2026-12-27
type: case-study
draft: false
tags: [ai, workflow, engineering, quality, human-ai-collaboration, everyday-life]
translationKey: 2026/12/ai-anime-production-pipeline-s1
primaryQuery: "AI anime series production workflow"
searchIntent: howto
relatedQueries: ["AI video character consistency", "Google Flow anime workflow lessons", "AI short series QA pipeline", "ffmpeg dual-edition subtitle assembly"]
---

Turning Funding's first six months at home into an animated series started from a simple impulse: I had hundreds of cat photos and stray clips sitting on my phone, and they felt too scattered to post one by one. Making a vertical short series seemed like a fun way to see how far one person plus AI tools could actually go.

The smoothest part of the whole process turned out to be "AI-to-AI" handoffs. Instead of writing rigid storyboard prompts by hand, I explained the idea, mood, and real-life moments to an agent and let it decide what steps to break down, what prompts to write, and which tools to chain together. Early on, that felt effortless: a multimodal model cleaned and tagged our real photos while pulling out Funding's quirks and daily habits and sketching the release plan; Gemini organized the scenes and paced each episode into a 45-to-55-second slice-of-life arc (quick hook, one small twist or joke, a warm landing beat); and Nano Banana generated a pile of multi-angle character and room reference sheets. Once those assets piled up into a small visual knowledge base, they held down most of the style and design defaults on their own.

Actually producing the series quickly reminded me that making one decent clip and shipping 16 watchable episodes in a row are completely different problems. Season 1 totals 16 vertical episodes (`1080×1920`), 12.2 minutes combined. Most of my energy didn't go into making pretty prompts—it went into catching the tiny defects creeping into every second, and dealing with how awkward the generation tools themselves are to automate.

If you just want to watch the result, start with the published 78-second full OP ([TikTok ↗](https://www.tiktok.com/@where_isfunding/video/7723903087458405662) · [Instagram ↗](https://www.instagram.com/p/DhciRt4tzfE/)), visit the [Funding's Bizarre Adventures Season 1 project card](/en/projects/2026/12/fundings-bizarre-adventures-s1/), or browse [Funding's real-life photos](/en/photos/maomao/). This write-up covers the concrete failure modes, the tool trade-offs, and where I think AI short-series production actually hits its ceiling.

## I picked Google Flow for the free credits, not the automation

Purely from an engineering standpoint, I already had Colab compute tokens and could have stayed on a MiniMax H3 pipeline. But during early workflow tuning, Colab burned me badly: while I was editing scripts, tweaking prompts, and checking logs, the GPU runtime kept idling in the background—easily wasting 80% of the clock time on nothing. So I moved Season 1 mostly onto Google Flow for a very practical reason: it came with a generous pool of free credits, and leaving them on the table made no sense.

In practice, automating it was painful. Flow has no MCP server and no clean programmatic API, so automation meant clicking through a browser with computer use. Uploading reference images, waiting on renders, downloading images, videos, and audio—almost every boundary invited manual intervention. More than once I wished the agent could just conjure up its own MCP wrapper. What eventually helped wasn't fighting the browser UI harder, but tightening the workflow contract upstream so every step's inputs and outputs were locked down. Manual confirmations dropped sharply once the rules were rigid, though the missing native MCP/API remains a real bottleneck.

## Gacha gives you clips; serialization magnifies every defect

When you only generate one or two videos, you're forgiving. An extra bookshelf in the background is fine, a slightly oversized cat is cute, and a silent character moving their lips barely registers if you watch muted. Stitch shots into 45-second episodes and put 16 of them back to back, though, and your eyes turn unforgiving immediately.

An AI-built series bible genuinely helps—especially for pulling real details about Funding out of photos—but you cannot expect text alone to keep a diffusion model honest. I kept hitting the same four failure patterns across the season:

The worst one was mid-clip diffusion morphing. Frame zero looked spotless, and then around 2.5 seconds in, our seal-point Siberian Forest cat would drift into an orange tabby. In EP03's 3 AM feather-wand raid, his tail detached completely and floated mid-air. Single-frame spot checks miss this every time.

Second came spatial and scale hallucinations. A single bedroom bed would expand into a double bed. The living room—normally plain cream walls and a three-tier white metal rolling cart—sprouted an imaginary wooden bookshelf in S1-EX01, then a wooden ceiling beam grid and a center wooden pillar in S1-EX02. In EP05, when Funding perched on top of the bathroom door, the model invented a wooden railing on top of the door and flipped the door color between pure white and brown wood. Cat scale drifted constantly too: in EP05 and EP06, Funding occasionally ballooned to half the width of a doorway, looking less like a 4 kg house cat and more like a boss monster.

Third was character and silent-shot drift. At 9 seconds in EP01, nobody has a line, yet the characters' mouths kept flapping. During EP11's Christmas Eve selfie—supposed to be two adults holding one cat—a phantom third person appeared at 22 seconds holding a phone to take the photo. And at 11 seconds in EP03, the clean-shaven young male lead suddenly grew a beard mid-shot.

The biggest surprise was safety false positives. Early Flow prompts used `Mom`, `Dad`, and `Family`, which kept triggering minor-safety blocks and refusing to submit. Switching every description to `adult man`, `adult woman`, and `adult couple` stopped those false blocks immediately.

Each issue looks like a harmless "just reroll it" moment in isolation. Multiplied across 16 episodes of credits and retries, manual spot-checking alone would have made me quit around episode five.

## Turn fuzzy taste into hard constraints before generating

After those first few rounds of rework, I stopped improvising prompts per episode and maintained a fixed Series Bible alongside the Nano Banana reference sheets.

The idea was turning vague aesthetics into checkable boundaries. Funding was locked as a seal-point Siberian Forest cat: blue eyes, cream coat, dark espresso ears, mask, and tail, and solid dark espresso "black gloves" paws—no white socks. His English name stayed strictly `Funding`. Season 1 also locked him as non-speaking, with all inner thoughts rendered purely as deadpan subtitle OS—sidestepping talking-cat lip-sync disasters while establishing a sharp slice-of-life character anchor. Both human characters stayed equal height, wearing thin-rimmed glasses, clean-shaven in a consistent slice-of-life anime style.

For rooms and framing, negative checklists worked far better than saying "keep the background consistent." Listing the exact recurring hallucinations alongside concrete physical anchors—`normal ~4kg cat`, `~1/3 door width`, and `ONLY TWO HUMANS + ONE CAT` for selfies—cut down the weirdest surprises. Audio and mouths got their own guardrails: `NO background music` and zero instrument words in every prompt, at most one short spoken line per 4-second clip, and `mouths completely closed, NO lip movement` on every silent shot. Keeping each episode inside a single Flow chat also helped avoid cross-chat drift in outfits and lighting.

## Four QA gates ordered by credit cost

Even a tight bible won't make a video model obey every instruction. What actually dragged rework down was splitting quality checks into four sequential gates ordered by when credits get spent. Since every 4-second video generation in Flow costs 12 credits, anything catchable at zero cost never reached video generation.

```mermaid
flowchart TD
  accTitle: Four-gate cost-aware QA pipeline for Season 1 anime production
  accDescr: Shows prompt pre-flight and keyframe checks at 0 credits before 12-credit video generation, followed by 3-frame clip audit and automated master assembly checks with P0 rejection loops.
  G0["Gate 0: Prompt Pre-flight (0 cr)\nSafety wording, closed-mouth lock, room & cat rules"] --> G1["Gate 1: Keyframe Check (0 cr)\nStyle, anatomy, props, scale"]
  G1 -- "Reject" --> G0
  G1 -- "Pass" --> GEN["Generate 4s Video Clip (12 cr)"]
  GEN --> G2["Gate 2: 3-Frame Strip Audit\n0.5s / 2.0s / 3.4s check (P0 vs P1)"]
  G2 -- "P0 Defect" --> G0
  G2 -- "Pass / Minor P1" --> ASM["Assemble Episode (ffmpeg, 0 cr)"]
  ASM --> G3["Gate 3: Master & Post Audit (0 cr)\nAudio RMS vs subtitles, red-line text, white/black frame scan"]
  G3 -- "Post-proc Bug" --> ASM
  G3 -- "PASS" --> OUT["Release Archive (EN + Bilingual)"]
```

Front-loading Gates 0 and 1 at `0 cr` paid for itself immediately. Gate 0 is pure text pre-flight—catching risky phrasing, missing closed-mouth locks, and forgotten red lines. Gate 1 forces every shot through a still keyframe check before spending 12 credits on motion, so wrong framing, missing props (like the sky-blue feather wand), or broken anatomy die at zero cost.

Once a clip renders, Gate 2 skips casual timeline scrubbing and uses a script to pull `0.5s / 2.0s / 3.4s` into a three-frame contact strip to catch temporal morphing. Separating P0 from P1 mattered just as much: coat morphs, detached limbs, white/black screens, phantom third people, dropped subtitles, and timeline errors (like calling six-month-old Funding "one year old" in EP12) were mandatory P0 fixes, while minor outfit shade variance or tiny geometry drift stayed acceptable P1s. Without that cutoff, chasing hand-drawn perfection means never finishing the season.

Gate 3 automated the post-processing bugs that only appear after assembly. Two hurt enough to automate permanently: first, dropped subtitles—the model occasionally spoke two short lines in a 4-second clip while the script manifest only captured the first (EP01 lost lines at both 7s and 14s), so an audio RMS check now flags any sustained vocal energy missing a subtitle entry. Second, a transition white-screen bug: writing `fade=t=in:st={dur}:d=0.24:color=white` in ffmpeg painted `0..dur` solid white, wiping out seconds 46–50 of EP01. Switching to a `0.22s` alpha-faded white overlay plus an automated frame-brightness scan stopped that class of bug for good.

## Decoupling clean footage from language packaging

Halfway through, I made one architectural call that paid off twice: keep every generated clip visually clean—no burned-in text, no model-generated BGM. Titles, OP typography, subtitles, Funding's OS bubbles, and ED teasers all get layered locally via Python and ffmpeg at assembly time.

Originally that just made fixing typos cheap. By the end of Season 1, it meant the same clean master footage could serve **two different content-community contexts** at zero extra generation cost. The overseas edition for TikTok and Instagram Reels uses crisp English-only OP typography, single-line English subtitles, pure-English OS bubbles, and 16 English posters; the domestic edition switches to bilingual subtitles and calligraphic short-drama cover typography. After all 16 episodes passed `16/16 PASS`, rendering the entire pure-English overseas edition cost **`0 cr`** in additional Flow credits.

## Where pure gacha tops out—and what still matters

Finishing all 16 episodes left me more sober about pure-gacha animation, not more hyped.

Shot continuity, relative scale, and basic physical common sense are still expensive to wrestle out of diffusion models. Longer term, I expect two paths to diverge: either video models like Seedance, Kling, and MiniMax keep improving stability through training until anomalies and physics breaks become rare, or—echoing lessons from the SDXL era—teams wanting rock-solid spatial consistency move back to Blender modeling and rendering with AI layered on top. If I push further, there are two things I'd love to borrow directly from open-source GitHub workflows rather than reinventing them: standardized MCP wrappers for browser-bound tools, and Blender-plus-AI hybrid pipelines.

The other reminder is not to confuse "rerolling clips" with the actual craft. What consumes real effort—and decides whether anyone finishes watching—is engineering discipline, planning, script pacing, camera language, and taste. Season 1 shipped relatively smoothly with today's models partly because it's a lightweight, cozy, low-conflict slice-of-life show. Raise the bar to heavy dramatic conflict, action choreography, and strict visual continuity, and current-generation models still fight you every step of the way.

Still, credit where it's due: getting Season 1 across the finish line owes far more to model capability than to me being a genius animator. In the broader commercial market, short dramas are already a brutal low-cost efficiency race. AI makes copying a short-drama template cheap, yet landing a genuine breakout hit still leans heavily on resources, IP, and copyright—and at the end of the day, you still need to be a good writer, screenwriter, and cinematographer.

For me, the goal is much simpler: turning Funding's first six months with us into a little show I genuinely enjoy rewatching. All 16 episodes are archived and rolling out weekly on `@where_isfunding`. And honestly, thank you to the AI overlords—making something like this has never been easier, with basically no downside aside from burning money.

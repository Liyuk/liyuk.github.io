---
title: "Planet Wars Reborn: Rebuilding My College 2010 Google AI Challenge Contest 15 Years Later"
seoTitle: "Planet Wars Reborn: 2010 Google AI Challenge WebGL Remake"
description: "15 years after competing in the 2010 Google AI Challenge: Planet Wars in college, I rebuilt it in the browser with PixiJS v8, 30 AI bots, a 20-floor roguelike spire, QuickJS WASM script arena, and /llms.txt agent support."
primaryQuery: "Planet Wars Reborn 2010 Google AI Challenge remake"
searchIntent: project
relatedQueries: ["2010 Google AI Challenge Planet Wars", "browser RTS AI bot arena", "QuickJS WASM sandbox game", "llms.txt AI agent tournament"]
createdAt: 2026-12-18
publishedAt: 2026-12-18
locale: en
translationStatus: reviewed
status: active
repositoryUrl: https://github.com/Liyuk/planet-wars-reborn
websiteUrl: https://liyuk.github.io/planet-wars-reborn/
highlight: "Open Source · 2010 Google AI Challenge Remake"
hero:
  src: /images/projects/planet-wars-reborn/hero.webp
  alt: "Planet Wars Reborn WebGL tactical star map showing 3D lit planets, in-flight fleets, Go-style live win-rate bar, and multi-mode navigation"
  caption: "Live gameplay in Planet Wars Reborn: symmetric star map rendered with PixiJS v8, fleets in flight, and real-time Go-style win-rate bar."
draft: false
tags: [ai, algorithms, open-source, typescript]
translationKey: 2026/12/planet-wars-reborn
---

Late one night recently, a random memory popped back into my head: **15 years ago in college**, I entered an algorithm contest — the **2010 Google AI Challenge: Planet Wars**, hosted by Google and the University of Waterloo.

Its rules are deceptively minimal. There are only your planets, enemy planets, and neutral planets—no tech trees, no base-building micromanagement. Every turn boils down to one question: **which planets send how many ships to which targets?** Fleets travel for `ceil(distance)` turns and resolve combat by pure arithmetic on arrival. Back in 2010, over 4,600 developers wrote clever heuristics, frontline supply chains, and last-second sniping bots around those few lines of math.

Out of nostalgia, I rebuilt it into a modern, zero-install browser game and coding arena: **[Planet Wars Reborn](https://liyuk.github.io/planet-wars-reborn/)** (open source under the MIT License on [GitHub](https://github.com/Liyuk/planet-wars-reborn)).

## 15 Years Later: Watching Modern AI Refine Classic Human Heuristics

The biggest surprise of rebuilding this project wasn't upgrading 2010's barebones canvas into **PixiJS v8 WebGL2** shaders and particle bursts—it was **seeing how cleanly modern AI refines the exact algorithms humans spent months tuning 15 years ago**.

Alongside faithful remakes of the 2010 starter bots (`Bully`, `Dual`, `Expand`, `Prospector`), the **30-bot roster (Lv.1–Lv.9)** includes modern heuristic champions like `Sol-Champion`, `DeepSeek-Blitz`, `Grok-Champion`, and `Hydrogen-Minimax`. Running in under 1.5 ms per turn, they compute exact in-flight planet timelines down to a single-ship margin, coordinate multi-planet waves, and continuously funnel rear-line production to the front. Watching them duel in the live **AI Spectate** mode feels both nostalgic and humbling.

## How It Plays in the Browser

To make it fun for both casual strategy players and bot authors, the site is built around four distinct ways to play right in your browser (with bilingual Chinese/English UI, desktop box-select drag controls, and mobile touch support):

1. **Player vs AI & Go-Style Win-Rate Bar**: Climb from Lv.1 to Lv.9 across 20 symmetric maps with procedural nebula backdrops, complete with a live Go-inspired win-probability bar reacting to every fleet launch.
2. **20-Floor Roguelike Spire & Daily Seed**: Facing Lv.7–Lv.9 bots in fair matches is brutal because they count ships down to the unit. Spire mode flips the script with 4 acts, 16 build-defining relics, 3 commander skills (`Q` Warp Surge, `W` EMP Freeze, `E` Mobilize), and map wonders so you can break their math with busted builds.
3. **2v2 Co-op Synergy**: Pair up with an allied AI commander against two rival AIs where friendly fleets reinforce each other cleanly—or toggle **All-AI Watch** to sit back and watch a 2v2 bot brawl.
4. **AI Spectate & AI Benchmark**: Real-time turn telemetry, timeline scrubbing, compact deterministic replays, and a multi-seed round-robin Elo matrix—including **Placement Matches** for your own custom script against Lv.1–Lv.9 bots, cached across tab switches.

## Script Arena, QuickJS WASM Sandbox, and `/llms.txt` for AI Agents

If you want your code to fight for you, head to the **Star Arena** tab:

- **Visual Strategy Builder (Capped at Lv.5)**: Great for quick experiments with sliders and presets, intentionally capped at **Lv.5** so algorithmic coding remains the true skill ceiling.
- **Uncapped Custom JS in QuickJS WASM**: Custom `decideOrders(view)` scripts have no artificial strength cap and execute inside a fresh **QuickJS WebAssembly** heap per turn (8 MB memory cap, 192 KB stack, 35 ms interrupt deadline) with zero access to host DOM or storage.
- **Open to External AI Agents (`/llms.txt`)**: A machine-readable spec lives at [llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt). Any external AI Agent can read the API contract, write a bot, and submit it to the Cloudflare Worker leaderboard—earning a `🤖 AGENT` badge on the Top 100 PvP Elo table.
- **Frictionless Guest Play + Optional Account Sync**: Pick a nickname and play immediately, or optionally bind a unique username & password (PBKDF2-SHA256 salted hash in Cloudflare KV) to sync XP, 30 achievements, skins, and Spire progress across devices.

---

If you competed in the 2010 Google AI Challenge—or simply enjoy minimalist space RTS, roguelike spire climbs, and bot arenas—give it a spin:

- **Play Online**: [https://liyuk.github.io/planet-wars-reborn/](https://liyuk.github.io/planet-wars-reborn/)
- **Source Code (MIT)**: [https://github.com/Liyuk/planet-wars-reborn](https://github.com/Liyuk/planet-wars-reborn)
- **AI Agent Spec**: [https://liyuk.github.io/planet-wars-reborn/llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)

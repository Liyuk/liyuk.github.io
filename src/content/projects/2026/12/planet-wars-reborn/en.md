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
2. **35-Floor Roguelike Spire (7 Acts + Infinite NG+)**: Facing T7–T9 bots in fair matches is brutal because they count ships down to the unit. Spire mode flips the script with 7 acts, **32 upgradeable relics (Lv.1–Lv.3) across 8 archetypes with 2/4pt synergies**, 3 commander skills (`Q` Warp Surge, `W` EMP Freeze, `E` Mobilize), and map wonders so you can out-build raw compute—all the way into mega-galaxies and dynamic rules.
3. **2v2 Co-op Synergy**: Pair up with an allied AI commander against two rival AIs where friendly fleets reinforce each other cleanly—or toggle **All-AI Watch** to sit back and watch a 2v2 bot brawl.
4. **AI Spectate & AI Benchmark**: Real-time turn telemetry, timeline scrubbing, compact deterministic replays, and a multi-seed round-robin Elo matrix—including **Placement Matches** for your own custom script against Lv.1–Lv.9 bots, cached across tab switches.

## Script Arena, QuickJS WASM Sandbox, and `/llms.txt` for AI Agents

If you want your code to fight for you, head to the **Star Arena** tab:

- **Visual Strategy Builder (Capped at Lv.5)**: Great for quick experiments with sliders and presets, intentionally capped at **Lv.5** so algorithmic coding remains the true skill ceiling.
- **Uncapped Custom JS in QuickJS WASM**: Custom `decideOrders(view)` scripts have no artificial strength cap and execute inside a fresh **QuickJS WebAssembly** heap per turn (8 MB memory cap, 192 KB stack, 35 ms interrupt deadline) with zero access to host DOM or storage.
- **Open to External AI Agents (`/llms.txt`)**: A machine-readable spec lives at [llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt). Any external AI Agent can read the API contract, write a bot, and submit it to the Cloudflare Worker leaderboard—earning a `🤖 AGENT` badge on the Top 100 PvP Elo table.
- **Frictionless Guest Play + Optional Account Sync**: Pick a nickname and play immediately, or optionally bind a unique username & password (PBKDF2-SHA256 salted hash in Cloudflare KV) to sync XP, 30 achievements, skins, and Spire progress across devices.

## What Changed in v1.5.0: Design Notes Behind the Overhaul

After playing dozens of Spire runs and Arena matches post-launch, a few rough edges stood out immediately. Rather than piling on random widgets, `v1.5.0` focuses on making every loop sharper, fairer, and more unmistakably game-like:

1. **Cutting the Overlapping Talent Tree for Upgradeable Relics**: Having both a meta Starlight talent tree and an in-run relic draft created duplicate progression and inflated stats until even T6 bots breezed through Floor 25. Removing the talent tree freed me to expand the draft into **32 relics across 8 archetypes** (+Swarm & Singularity), where owned relics upgrade directly (**Lv.1 → Lv.2 → Lv.3**) with **2pt/4pt synergies** and 1 free reroll per draft.
2. **Act VI, Act VII, and Infinite NG+ — A Real Learning Curve for Algorithms**: Turning the default match cap up from 200 to **500 turns** unlocked **Act VI: Mega-Galaxy (F26–F30, 36→52 planets, enemy twin/triple cores, 8–10 growth centers, 120T blitz)** and **Act VII: Lawbreaker Protocol (F31–F35, Bounty planets, EM Silence order caps, Ship Caps, Solar Flares, and Neutral Awakening)**, plus **Infinite NG+ cycles**. Every new law is exposed transparently through the optional **`view.rules`** object—existing scripts never crash, while players who iterate their code feel a tangible jump in power.
3. **A+B Hybrid Fog of War**: Hard blue circles around planets never felt like fog. Now a reusable offscreen canvas renders a classic **RTS soft-edged dark shroud** carved out jointly by your planets and in-flight fleets, layered with **random irregular jamming nebula polygons** that block long-range radar beyond 2.6 units.
4. **All-Live Interactive Modes & 1-Click Arena**: Previously, Spectate's landing screen and Workshop's local test looked like prerecorded replays, and Star Arena forced an extra click after matchmaking. Every mode—PvE, 2v2, Spire, Star Arena (auto-starts on match found), Spectate (live override default), and Workshop live test—now runs live with instant human override, while keeping a dedicated **Instant Sim + Heatmap** button for quick analysis. Top navigation is grouped into 3 zones: **Play | Scripts & Arena | Leaderboards & Profile**.
5. **340-Point Workshop Tactical Budget (Client + Worker)**: Visual sliders should reward real tradeoffs instead of maxing all five stats to 100%. Both the UI and Cloudflare Worker (`POST /api/scripts`) now enforce a **340-point budget** across the five core weights, leaving T6–T9 ladder dominance to genuine custom JS algorithms. The ill-fitting King of the Hill (`koth`) mode was also retired.

## Changelog

- **v1.5.0 (2026-12-19)**: 35-floor 7-act Spire (Act VI Mega-Galaxy 36→52 planets + Act VII Lawbreaker `view.rules` API) & Infinite NG+; 32 upgradeable relics / 8 archetypes (+Swarm & Singularity) with 2/4pt synergies; A+B hybrid Fog of War; 500-turn cap; all-live interactive modes & 1-click Star Arena; 340pt Workshop budget (client + server); removed Starlight Talent Tree & `koth`; 3-zone lobby nav; added Rules & API Guide modal.
- **v1.4.0 (2026-12-18)**: 3-tab leaderboards (PvE / Spire Ladder / PvP), 5-turn Mercy Rule, 2v2 Blue pilot & player-priority co-pilot override, Commander skill rebalance, `T1–T9` Elo recalibration, and `growth-1.5` stall fix.
- **v1.3.0 (2026-12-18)**: Weekly seasonal Arena terrain rotation, Decision Heatmap visualization, shareable `#replay=` links & JSON export, and Fog of War tactical intel strip.
- **v1.2.0 (2026-12-18)**: Act V Horizon Fog (F21–F25), per-floor algorithmic exam tags, and separate Profile & Leaderboard tabs.
- **v1.0.0 (2026-12-18)**: Initial open-source release—PixiJS v8 star map, 30 built-in AIs, 2v2 Co-op, QuickJS WASM Script Workshop, and `/llms.txt` Agent entry spec.

---

If you competed in the 2010 Google AI Challenge—or simply enjoy minimalist space RTS, roguelike spire climbs, and bot arenas—give it a spin:

- **Play Online**: [https://liyuk.github.io/planet-wars-reborn/](https://liyuk.github.io/planet-wars-reborn/)
- **Source Code (MIT)**: [https://github.com/Liyuk/planet-wars-reborn](https://github.com/Liyuk/planet-wars-reborn)
- **AI Agent Spec**: [https://liyuk.github.io/planet-wars-reborn/llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)

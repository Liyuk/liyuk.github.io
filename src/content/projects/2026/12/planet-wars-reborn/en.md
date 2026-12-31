---
title: "Planet Wars Reborn v2.1: Rebuilding a 2010 Google AI Contest into a Fullscreen 3D Space RTS"
seoTitle: "Planet Wars Reborn v2.1: 3D & WebGL Space RTS"
description: "15 years after competing in the 2010 Google AI Challenge: Planet Wars, I rebuilt it into a fullscreen 100vh browser RTS with Three.js 3D / PixiJS 2D dual engines, true XYZ coordinates, head-on fleet interception, a 35-floor roguelike spire, and WebRTC P2P friend rooms."
primaryQuery: "Planet Wars Reborn 3D browser space RTS"
searchIntent: project
relatedQueries: ["2010 Google AI Challenge Planet Wars", "Three.js 3D browser RTS game", "QuickJS WASM bot arena", "WebRTC P2P friend room game"]
createdAt: 2026-12-18
publishedAt: 2026-12-18
locale: en
translationStatus: reviewed
status: completed
repositoryUrl: https://github.com/Liyuk/planet-wars-reborn
websiteUrl: https://liyuk.github.io/planet-wars-reborn/
highlight: "Open Source · v2.1 Fullscreen 3D & P2P"
hero:
  src: /images/projects/planet-wars-reborn/hero.webp
  alt: "Planet Wars Reborn v2.1 Three.js 3D starfield showing Fresnel-lit planets with vertical elevation tethers, a tumbling 3D asteroid belt, fleets flying along parabolic arcs, and floating game HUD"
  caption: "Live 3D battle in Planet Wars Reborn v2.1: Three.js volumetric (x, y, z) galaxy, tumbling asteroid belt, ion thruster trails, and fullscreen floating HUD."
draft: false
tags: [ai, algorithms, open-source, typescript]
translationKey: 2026/12/planet-wars-reborn
---

Late one night recently, a memory from **15 years ago in college** resurfaced: the **2010 Google AI Challenge: Planet Wars**, hosted by Google and the University of Waterloo.

Its core rules are deceptively minimal—only your planets, enemy planets, and neutral planets, with zero tech trees or base-building micromanagement. Every turn boils down to one question: **which planets send how many ships to which targets?** Fleets travel for `ceil(distance)` turns and resolve combat by pure arithmetic on arrival. Back in 2010, over 4,600 developers built extraordinary heuristics, frontline supply relays, and last-second sniping bots around those few lines of math.

What started as a nostalgic remake has now evolved into **v2.1**: a **100vw × 100vh fullscreen client-grade browser RTS** featuring a **Three.js 3D / PixiJS 2D dual-engine toggle, true 3D `(x, y, z)` coordinates, head-on lane fleet interception, a 35-floor roguelike spire, QuickJS WASM script ladder, and WebRTC P2P friend rooms**—**[Planet Wars Reborn](https://liyuk.github.io/planet-wars-reborn/)** ([GitHub](https://github.com/Liyuk/planet-wars-reborn), MIT License).

## From "Web Console" to a Real Game Shell (The v2.0 Rewrite)

After shipping the first few builds, a blunt truth stood out: **no matter how clever the mechanics are, if the screen looks like an admin dashboard (headers, title bars, setup cards, sidebars, scrollbars), strangers bounce in 30 seconds.**

Taking cues from polished open-source games like `mine-monopoly` and `Freeciv-web`, **v2.0–v2.1** replaced the webpage layout with a **locked fullscreen canvas + floating game HUD**:

- **Live Animated Title Screen**: Opens directly into a `100vw × 100vh` live AI vs AI skirmish behind a glowing logo and three primary actions (`Cosmic Spire`, `Quick Play`, `Arena & Friends`), tucking leaderboards, skins, and the script lab into compact corner icons.
- **3-Step Live Canvas Tutorial**: Replaced the text-wall modal with an in-canvas animated guide arrow walking new players through **Drag to Launch → Capture & Grow → Crush Enemy**, auto-starting real-time playback on the first launch.
- **Three.js 3D + PixiJS 2D Dual-Engine Toggle**:
  - Code-split lazy-loaded Three.js renderer with a **~32° tactical tilt**, **right-click drag orbiting**, and an explicit **`🔄 Orbit`** button for trackpads and mobile;
  - **Fresnel atmosphere rim shaders**, `512×256` periodic noise textures with `bumpMap`s, a rotating cloud layer on `terrestrial`, a **3D asteroid belt** (amber hazard disc + 24 tumbling/orbiting rocky chunks), and **3D A+B Fog of War** (soft-edged dark shroud with violet irregular jamming nebulae);
  - **1-to-1 Skin Parity**: Extruded all 7 2D ship silhouettes into bevelled 3D armored hulls with dorsal cockpits (`valkyrie` twin pods, `trident` triple spears, `crescent` plasma diamond, `phoenix` golden tail plume) and matched all 8 planet skins (dual golden Dyson rings, volcanic lava `emissiveMap`, Saturn dual rings, orbiting quantum electrons, armored citadel lugs);
  - **Motion-Sickness-Free & 120Hz Smooth**: Replaced hardcoded frame stepping with real `performance.now()` delta time plus final-hop landing interpolation; replaced whole-viewport camera shake with localized planet recoil pulses; added 3D launch/impact/capture audio and pooled spark shockwaves.

## Beyond 2010 Rules: True 3D XYZ, Head-On Interception & 35-Floor Spire

Every new mechanic follows one design rule: **100% transparent to algorithms and 100% backward compatible with existing scripts**.

1. **True 3D `(x, y, z)` Coordinates**: When enabled (Spire F24/28/34/35 or Quick Play/Challenge toggles), `planetDistance(a, b)` upgrades to true 3D Euclidean distance $\lceil\sqrt{\Delta x^2+\Delta y^2+\Delta z^2}\rceil$, maps receive symmetric `±Z` altitudes, and vertical tether stems make depth instantly readable.
2. **Head-On Lane Interception (`fleetIntercept`)**: Opposing fleets flying directly toward each other on the exact reverse lane collide mid-flight, cancelling `min(ships1, ships2)` with shockwave VFX. Enabled on Spire F22/27/32/35, with upgraded counter-intercept logic in `solChampion` and `deepseekBlitz`.
3. **35-Floor 7-Act Cosmic Spire + Infinite NG+ Heirlooms**:
   - Climbs from classic 2010 skirmishes to **Act VI: Mega-Galaxy (36→52 planets, 120T blitz)** and **Act VII: Lawbreaker Protocol (Bounty planets, EM Silence order caps, Ship Caps, Solar Flares, Neutral Awakening — all exposed via `view.rules`)**;
   - **32 upgradeable relics / 8 archetypes** (`Lv.1→Lv.3` inside drafts + 2/4pt synergies) and 3 active Commander Skills (`Q` Warp Surge, `W` EMP Freeze, `E` Mobilize) with **instant hover tooltips (visible even while disabled) and themed 2D/3D shockwave VFX**;
   - Clearing F35 persists your **top 2 highest-level heirloom relics** and auto-defaults into **NG+1**, while Bosses break the old 3-colony cap (up to **10 starting colonies**) calibrated for an **~NG+8–10 wall** for top bots.
4. **2v2 Co-op & Quick Play Supernova**: `2v2 Co-op` now shares the fullscreen floating-HUD layout with a collapsible scoreboard drawer plus terrain/3D selectors; Quick Play's custom drawer adds a **`💥 Supernova (T25)`** toggle, and every terrain/rule change applies immediately.

## Friend Rooms, Shareable Challenges & AI Agent Tournaments

- **Custom Challenge Editor (`#challenge=`)**: Configure map, seed, terrain, any of the 30 bots, starting ships, extra colonies, turn cap, Act VII laws, `fleetIntercept`, and `space3d`, then copy a `#challenge=` URL that drops friends straight into the battle.
- **WebRTC P2P 1v1 Friend Rooms (`#room=`)**: Uses Cloudflare Worker KV signaling (`POST /api/room`, `GET /api/room/:code`, `POST /api/room/:code/answer`, 600s TTL) plus native `RTCPeerConnection` + `RTCDataChannel` lockstep turns—zero dedicated game server needed.
- **QuickJS WASM Script Workshop & `/llms.txt`**: Visual sliders enforce a **340-point tactical budget** on both client and Worker (capped at T5), while custom JS runs uncapped inside isolated QuickJS WASM heaps (8 MB / 35 ms). Star Arena PvP defaults to **`🎲 Random Terrain`**, and external AI Agents can read [llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt) to compete on the global ladder.

## Changelog

- **v2.1.2 (2026-12-19)**: 1-to-1 2D/3D skin fidelity across all 7 fleet & 8 planet skins; fixed callout overlap & central-planet asteroid belt collapse; added 3D tumbling asteroid belt & 3D A+B Fog of War; Quick Play `T25` Supernova toggle & instant apply; 2v2 terrain/3D selector; PvP random terrain default; replaced whole-camera 3D shake with localized planet hit pulse.
- **v2.1.1 (2026-12-19)**: Connected 3D combat audio, 96-mesh spark pool & shockwaves; instant hover skill tooltips (visible when disabled) + 2D/3D themed skill VFX.
- **v2.1.0 (2026-12-19)**: True 3D `(x, y, z)` distance & symmetric elevation, head-on `fleetIntercept`, Fresnel atmosphere shaders, 512×256 bump/cloud textures, real `dt` fix for 120Hz fleet smoothness, right-drag orbit & `🔄 Orbit` button, Arena duplicate-map fix & 2v2 fullscreen HUD.
- **v2.0.0 (2026-12-19)**: Phase A/B/C overhaul—fullscreen `100vw×100vh` shell & live Title Screen, lazy-loaded Three.js 3D star map, `#challenge=` editor & WebRTC P2P friend rooms (`#room=`).
- **v1.6.0 (2026-12-19)**: Slim 5-entry nav, 3-step live canvas tutorial, floating battle callouts & 3-card mission report.
- **v1.5.1 (2026-12-19)**: NG+ heirloom inheritance (top 2 relics), auto-default to next cycle, progressive Boss scaling calibrated for ~NG+8–10, dynamic Mega-Galaxy auto-fit framing.
- **v1.5.0 (2026-12-19)**: 35-floor 7-act Spire (Act VI/VII + `view.rules` API), 32 upgradeable relics / 8 archetypes, A+B Fog of War, 500-turn cap, all-live modes & 340pt budget.
- **v1.0.0–v1.4.0 (2026-12-18)**: Initial open-source release, 30 built-in AIs, 3-tab leaderboards, heatmaps, `#replay=` share links & `/llms.txt` Agent API.

---

If you competed in the 2010 Google AI Challenge—or simply enjoy minimalist space RTS, roguelike spires, 3D browser games, and bot arenas—give it a spin:

- **Play Online**: [https://liyuk.github.io/planet-wars-reborn/](https://liyuk.github.io/planet-wars-reborn/)
- **Source Code (MIT)**: [https://github.com/Liyuk/planet-wars-reborn](https://github.com/Liyuk/planet-wars-reborn)
- **AI Agent Spec**: [https://liyuk.github.io/planet-wars-reborn/llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)

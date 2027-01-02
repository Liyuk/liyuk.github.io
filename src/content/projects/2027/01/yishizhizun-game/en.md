---
title: "Yishizhizun Fan-Made Ink-Wash Browser RPG Prototype"
description: "A two-day fan-made RPG prototype built atop the Yishizhizun interactive atlas: a playable Shaolin vertical slice mixing Taiwu-style combat, grandmaster auto-battle, trading, and best-of-five Doudizhu."
locale: en
translationStatus: reviewed
createdAt: 2027-01-02
publishedAt: 2027-01-02
status: active
repositoryUrl: https://github.com/Liyuk/yishizhizun-world-map
workUrl: https://liyuk.github.io/yishizhizun-world-map/game.html
work:
  penName: Liyuk
  platform: "Web / GitHub Pages (MIT License)"
  status: "Playable online (Volumes 1–5, active polish)"
  cover: /images/projects/yishizhizun-game/cover.webp
draft: false
tags: [game-dev, worldbuilding, narrative, open-source, ai]
translationKey: 2027/01/yishizhizun-game
primaryQuery: "Yishizhizun fan-made browser RPG"
searchIntent: project
relatedQueries:
  - "ink-wash wuxia browser RPG"
  - "zero-build JavaScript RPG"
---

[Play Online Now ↗](https://liyuk.github.io/yishizhizun-world-map/game.html) · [Companion Atlas & Wiki ↗](https://liyuk.github.io/yishizhizun-world-map/) · [GitHub Source ↗](https://github.com/Liyuk/yishizhizun-world-map/tree/feat/web-game)

> **Play directly in your browser:** deployed on GitHub Pages with no download or local server required. Hit the **one-click feedback button** in the top corner (routed via a lightweight Cloudflare Worker to GitHub Issues) anytime something breaks or feels off.

![Yishizhizun ink-wash browser RPG title screen and entry HUD](/images/projects/yishizhizun-game/gameplay-title.webp)

After finishing the [Yishizhizun Interactive World Map & Character Wiki](/en/projects/2027/01/yishizhizun-world-map/), I kept marveling at how well-built the author's original design is — sects, clans, the Samsara space, and pocket-world dungeons practically begging to become a game. Staring at the static map, I spent two days stitching together a shameless mashup prototype.

Because it's a map-first game, a few design anchors stood out immediately: travel and trade from *Mount & Blade*, mix-and-match martial arts from *The Scroll of Taiwu*, calendar pressure from *Persona 5*, and a dash of *Phantom Blade Zero*'s willingness to goof off. A solo project can't match the scale of *Where Winds Meet*, so I focused on the mechanics I actually wanted to test.

Here is where the build actually stands:
- **Implemented and playable online:** **Volumes 1–5 across 10 timed exam arcs** (from Shaolin to Spirit Mountain, complete with checkpoint retries and time-skip interludes) plus the full suite of stitched systems listed below.
- **Explicitly unfinished:** **Volumes 6–8** (late-game power scaling shifts into cosmic, cross-realm chess matches that sit poorly on a grounded RPG map and its stat curve). Going forward, I am stepping back to polish **Volume 1** until the core fun actually clicks.

## Walking Through Shaolin: How It Actually Plays

To be completely upfront: **the stitched-together mechanics run, but the real reason a player *has* to keep playing hasn't materialized yet.** That traces back to how it started — I never really figured out what makes an atlas and a wiki irresistibly playable; the original impulse was just a "Google Maps-style sightseeing tour" through the novel's world. If you simply want to wander around and tag along with the main cast, it holds together fine. Still, it's a scrappy, map-based RPG mashup put together in just two days — figuring out how to make it truly fun is work still ahead.

To keep it from feeling like disconnected menus, the Shaolin chapter runs as one self-contained loop:

- Pick or roll an innate destiny at character creation (such as a saber-talent boost or a fallen-clan heir starting with 60 silver and a 10% shop discount).
- Even at **0 silver and 0 rations**, you cannot get softlocked: repeatable sect chores at the steward's hall earn starting silver, and the monastery kitchen hands out 2 free vegetarian rations every day.
- Accepting the first Samsara decree mounts a tracker on the top HUD while both the world map and Shaolin's interior flag the target with a cinnabar sword pin. Traveling along the real road network peels back ink fog while spending shichen (two-hour Chinese time units), silver, and rations.
- In the Scripture Pavilion you spend time studying manuals; reaching a single unlock milestone (one win, 200 merit, or 30 sect contribution points) lets you invite senior brother Zhenhui into your party and manage his gear.

![Yishizhizun browser RPG live world map and HUD](/images/projects/yishizhizun-game/gameplay-live.webp)

## Combat, Grandmaster Auto-Battle, and Best-of-Five Doudizhu

Combat adapts *The Scroll of Taiwu*'s real-time-with-pause feel. In plain terms: pause anytime to pick which body zone to strike (five zones), adjust weapon range (short, medium, or long), and spend 6 accumulated stance orbs on special techniques. If you'd rather not sweat frame-perfect counters, toggle **Grandmaster Auto-Battle** — basically a built-in trainer mode that chains counters, combos, and healing pills for you.

To verify the three Shaolin builds (saber burst, fist/footwork, Golden Bell tank) weren't pure guesswork, each ran **150 independent simulated matches** using fixed chapter-tier gear and manuals, pitting a "clumsy human AI" (`0.9–1.3s` reaction delay, no frame counters, no pills) against Grandmaster Auto-Battle:

- Same-tier spar (Zhenhui, entry Qi-Gathering realm): clumsy 65%–83% vs. grandmaster 94%–98%.
- Chapter boss (cult spy, peak Qi-Gathering): clumsy 76%–83% vs. grandmaster 97%–99%.
- Higher-tier trial (Zhenming, Aperture-Opening realm): clumsy 26%–33% vs. grandmaster 57%–77%.

*Note: despite being the chapter boss, the cult spy is much squishier than Zhenhui, whose kit is built for defense, which is why burst builds post slightly higher win rates for the clumsy AI against the boss than in the spar. Those 150-match sweeps weren't decorative either — they caught the **fist/footwork build dipping to a 30% Grandmaster win rate in high-tier trials** (well below the 55%–80% target), forcing a real balance adjustment before merging.*

And if a fight still feels impossible — or you want a breather — there is an optional **Doudizhu card mode** inspired by the *Phantom Blade Zero* mod (also playable anytime at roadside taverns): **win a best-of-five Doudizhu match to clear the encounter**.

## What Got Stitched Together (All Implemented & Playable)

Looking back at the live web build, a surprising number of systems are genuinely wired in — **all of these are implemented, even though my honest take is that they still need tuning before every piece feels truly fun**:

- **Core loop and character systems:** two scenarios (free reincarnator vs. Meng Qi's canon route), innate destinies, 7-slot gear and affixes, 4+1 martial arts study and breakthroughs, Samsara decrees and merit exchange, fog-of-war travel with purchasable provincial maps, regional weather/solar terms, tavern Doudizhu, and multi-slot local/optional cloud saves.
- **Sects, professions, and living world:** 15 joinable orthodox/royal/demonic sects (with betrayal rules), three professions (Merchant, Escort, Six-Doors Constable) with dynamic commission boards, cross-city trade and town ownership/dispatch, roaming NPCs with a 3-tier karma bounty ladder, and Six-Doors Heaven/Earth/Human rankings published every 30 in-game days.

## Boundaries and Further Reading

Right now this is strictly a **prototype demo** — a sandbox built with AI-assisted indexing, simulation, and coding to study worldbuilding adaptation, content design, and numerical balance. Turning it into something genuinely fun will still take real polishing, and anyone curious is welcome to poke at it and compare notes.

One hard rule held from commit one: **the game is a read-only superset of the canon atlas and wiki**. Fan-original locations, interiors, and mechanics live strictly in game-only folders labeled `同人原创` and never write back to the atlas or wiki. This is a non-profit, open-source fan learning project; rights to the novel belong to Cuttlefish That Loves Diving and the respective copyright holders, with no novel prose pasted anywhere.

Further reading: [Engine Selection, Reuse, and Decoupling Across Two Zero-Build Browser Games](/en/writing/2027/01/dual-game-zero-build-engine-design/) · [Dissecting a 4.83M-Character Novel Solo](/en/writing/2027/01/solo-novel-worldbuilding-asset-pipeline/).

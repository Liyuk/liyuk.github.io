---
title: "Clan Chronicle: A Generational Family Strategy Sim"
description: "An open-source, ad-free generational family sim without forced pop-ups or paywalls: follow chaotic family storylines, time House Leader handoffs, and grow town businesses across six eras."
locale: en
translationStatus: reviewed
createdAt: 2027-01-02
publishedAt: 2027-01-02
status: active
repositoryUrl: https://github.com/Liyuk/clan-chronicle
workUrl: https://liyuk.github.io/clan-chronicle/
work:
  penName: Liyuk
  platform: "Web / GitHub Pages (MIT License)"
  status: "v0.1 playable online (active iteration)"
  cover: /images/projects/clan-chronicle/cover.webp
draft: false
tags: [game-dev, open-source, systems-design]
translationKey: 2027/01/clan-chronicle
primaryQuery: "Clan Chronicle generational family simulation game"
searchIntent: project
relatedQueries:
  - "browser family sim no install"
  - "generational strategy browser game"
---

[Play Online Now ↗](https://liyuk.github.io/clan-chronicle/) · [GitHub Source & Issues ↗](https://github.com/Liyuk/clan-chronicle)

> **Play directly in your browser:** the game is deployed on GitHub Pages — zero install, zero ads, no paywalls. Spot a bug or balance quirk? Open a GitHub Issue.

![Clan Chronicle six-era hub and main interface](/images/projects/clan-chronicle/board-ui.webp)

What keeps me hooked on generational family sims is the chaotic storytelling — raising a house full of kids, watching who dates, marries, and starts a family, plus sudden drama like out-of-wedlock children. When random events collide, every run turns into its own absurd soap opera.

What usually ruins commercial games in the genre is a familiar set of annoyances: **constant top-ups and forced ads** that break the flow, hidden check odds where one bad roll wipes out a huge chunk of reputation, and sudden late-game difficulty cliffs tuned to nudge spending or ad views.

*Clan Chronicle* is an independent original: MIT-licensed, with zero ads, no pay-to-win walls, and rules laid out in the open.

## What a Run Actually Feels Like

Picture a typical year in Book 1 (*Tang Chang'an*): it's **Year 7**, four people are squeezing into a two-bed lane courtyard, and cash is just barely enough to open a West Market flatbread stall. At the same time, the ward announces that a five-year ward exam ranking the top three in Charm is due in two years — right as your eldest enters the September window for prefectural exam prep. Do you keep funding their education and hold off on extra beds, or pull them out early to help pay the bills?

The board uses a warm tabletop layout with member cards and annual event cards showing odds right beside each option. Core play revolves around five mechanics:

![Clan Chronicle tabletop family board and annual decision view](/images/projects/clan-chronicle/event-card.webp)

- **Clear odds before you click:** choices that trigger checks show approximate win chances and stakes up front. An unlucky roll costs reputation or cash and leaves core businesses intact.
- **Matchmaking, kids, and family traits:** spouse candidates display career tracks, personality traits, and compatibility — some bring a dowry, others bring debt. Children inherit parts of their parents' strengths and looks and occasionally pick up unexpected quirks.
- **Early House Leader warnings:** aging or sick members are flagged ahead of time so you can plan succession before leadership changes hands unexpectedly; the outgoing leader can pass along a temporary mentoring boost.
- **Careers and passive town income:** wages alone fall short as households grow, so opening local shops (flatbread stalls in Tang Chang'an, bakeries in Windmill Town), workshops, academies, and banks shifts income toward steady passive cash flow.
- **Five-year exams and legacy upgrades:** town-wide exams hit every five years, cleared through stats, saved items, or swapping in the best-fit leader. Even failed runs award legacy points toward permanent upgrades.

As for the "chaotic soap opera" side, here is what an event card with transparent odds looks like:

> **Secret Rendezvous:** a married family member receives an enthusiastic advance —
> - **Meet in secret:** `Mood +12 · 20% chance of exposure · 55% chance of an illegitimate child`
> - **Turn them down:** nothing happens, with no upside or fallout

If a child is born from it, the family tree explicitly tags them as illegitimate (`私生·{parent}`), which can later trigger a spouse event to "forgive and take the child in (-5% reputation)." Even wilder: under the merit-based succession rule, the highest-stat adult illegitimate child can still inherit leadership of the house.

## Six Eras

The content framework already spans **6 eras and 18 stages** — Tang Chang'an, Victorian Steam, Republican Shanghai, Windmill Town, Silicon Valley, and Interstellar Colony. Each era changes the pacing as well as the currency: Tang Chang'an rewards scholarship and reputation, Republican Shanghai swings through boom-bust cycles, and Silicon Valley pairs high salaries with a steep cost of living.

## Current v0.1 Scope and Saves

To be upfront: **this is an early v0.1 public release.** The core loop, all six eras' baseline stages, genetics/marriage, town businesses, and five-year exams all run today; event density in later eras and balance tuning are still evolving.

Progress auto-saves locally in the browser. You also get 3 manual slots, JSON import/export, and optional experimental cloud sync keyed only by a random cloud ID, with zero personal information collected.

If you're jumping in, start with Book 1 (*Tang Chang'an*) and send feedback via GitHub Issues. For the exact formulas and replay mechanics, see [Designing Clan Chronicle's Numbers and Loops](/en/writing/2027/01/clan-chronicle-numerical-design/); for how it shares concepts with — and decouples its engine from — the *Yishizhizun* RPG, see [Engine Selection, Reuse, and Decoupling Across Two Zero-Build Browser Games](/en/writing/2027/01/dual-game-zero-build-engine-design/).

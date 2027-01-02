---
title: "Two Zero-Build Browser Games: Engine Choice, Reuse, and Decoupling"
seoTitle: "Zero-Build Web Game Engines: Reuse Ledger & Decoupling"
description: "Two very different browser games ended up with two thin engine/ layers; what actually carried over wasn't a big shared library, but ~350 lines of utilities, layering habits, and headless tests."
locale: en
translationStatus: reviewed
createdAt: 2027-01-02
publishedAt: 2027-01-02
type: case-study
draft: false
tags: [game-dev, architecture, engineering, systems-design, frontend]
translationKey: 2027/01/dual-game-zero-build-engine-design
primaryQuery: "zero-build browser game engine architecture"
searchIntent: compare
relatedQueries:
  - "JavaScript game engine decoupling reuse"
  - "Native ESM JSDoc game dev"
  - "seeded PRNG Monte Carlo game balance"
---

Building a wuxia RPG and then immediately building an unrelated generational family simulation was, honestly, me being lazy: I wanted to see whether my layered architecture could support a totally different genre. After researching heavier options like Godot and Phaser and talking through the trade-offs with AI, I made the call myself: **since rendering wasn't the bottleneck, stay lightweight.**

Counting lines across both repositories surprised even me. **[Yishizhizun Ink-Wash Browser RPG](/en/projects/2027/01/yishizhizun-game/)** has roughly 20,000 lines of early game scripts, yet its extracted `engine/` totals **3,389 lines**. **[Clan Chronicle](/en/projects/2027/01/clan-chronicle/)** spans 8,904 lines across `game/` and `web/`, and its `engine/` — reshaped around the same layering rather than copied whole — is only **1,412 lines**.

Even to me, that looked suspiciously thin for an "engine." Yet the gameplay modes I wanted are simple, with no heavy rendering computation: the real work is task orchestration, randomness systems, strategy logic, and numerical simulation. Rendering, layout, input, animation, and audio are already handled by the browser (DOM, CSS, SVG, Leaflet/PixiJS, and Web Audio).

## 1. Stack Choice: Why Skip Heavy Engines

The default browser-game instincts are Vite + React + TypeScript or jumping straight to Godot / Phaser. Against the actual constraints:

1. **Zero-build Native ESM + JSDoc `@ts-check` (chosen):** the game is served directly by `python3 -m http.server` with **zero bundling and zero framework runtime** (maps, FX, and audio pull in lightweight local browser libraries where needed). `jsconfig.json` enables `ES2022`, `checkJs`, and `strict: true`, running `tsc --noEmit` only in dev and CI alongside a ~60-line `node_builtins.d.ts` so we don't even need `@types/node`.
2. **Vite + React / TypeScript:** nicer ergonomics for complex forms, at the cost of a transpilation seam between browser and Node and extra toolchain friction on small edits.
3. **Godot 4 / Phaser 3:** ideal for heavy rendering, physics, or skeletal animation — overkill for task orchestration, randomness, strategy rules, and numerical simulation, where binary scenes and specialized DSLs also make text layout, AI review, and PR diffs heavier.

The clincher was **same-source headless execution**: importing the exact `.js` files running in the browser straight into Node with zero transpilation. If `web/` ever outgrows manual DOM updates, only `web/` migrates to Vite + React/TS; `engine/`, `game/`, and `data/` remain consumable via generated `.d.ts` files.

## 2. From Feature-Piling to a Four-Layer Model

In *Yishizhizun*, I never started out designing an engine — I just piled features on: 29 IIFE scripts loaded in a hardcoded order inside `game.html`, each attaching to `window.Game*`. Around 19,900 lines and 640+ cross-module `window.Game*` references later, the mess bit back:

- `services.js` swelled to 2,455 lines, mashing town services, 15 Shaolin buildings, generic handlers for 28 interiors, and main-story progression across Volumes 3–8. Editing one innkeeper line risked breaking story flags.
- `state.js` called weather, trade, talents, and missions, which called `state.js` right back — circular dependencies with load order frozen in HTML.
- Sixteen files called `Math.random()` directly, making automated regression testing impossible.

Splitting that up produced a **four-layer model with explicit encapsulation boundaries** (Layer 1 sits at the bottom, with dependencies flowing upward; Node CI acts as a bottom quality gate, not a runtime layer):

![Four-layer model and encapsulation boundaries for the zero-build browser game stack](/images/writing/dual-game-zero-build-engine-design/engine-layers.svg)

From bottom to top:

- **Layer 1 — Pure JSON Data (`data/`):** careers, traits, events, chapters, and world overrides live as pure JSON, backed by `tsc --noEmit`, boundary checks, and Node unit tests as the quality gate.
- **Layer 2 — Thin Domain-Agnostic Utilities (`engine/`):** event drawing, seeded randomness, lifecycle hooks, error-isolated pub/sub, save-schema migration helpers, and headless entry points — exposing plain JS functions and JSDoc contracts only.
- **Layer 3 — Domain Rules & Content Packs (`game/` or `content/`):** what makes one project a wuxia RPG and the other a family sim, independently encapsulated.
- **Layer 4 — Browser & UI (`web/`):** layout, Leaflet/PixiJS FX, Howler audio, `localStorage`, and optional cloud sync. This is the only layer allowed to touch the DOM or browser APIs.

Rather than halting work for a risky rewrite, I landed `engine/` alongside `web/game/` as a sidecar layer and migrated one module at a time, leaving `window.Game*` as thin adapters so every commit stayed playable.

## 3. The Reuse Ledger: Did Game Two Actually Hold Up?

To answer the opening question directly: **yes, it held up — just not in the way I imagined.**

*Clan Chronicle* avoided the early coupling mess and reached headless Monte Carlo testing quickly. Yet if you count code copied verbatim with zero edits, **literal reuse was tiny** — just **~350 lines** across three files:

- **Seeded PRNG (`rng.js`, ~140 lines):** Mulberry32 + FNV-1a string hashing, valuable mainly for `fork(salt)` (isolating sub-streams so one extra roll doesn't butterfly-effect a run) and `getState() / setState()` (exact replay on reload).
- **Error-isolated SignalBus (`signal_bus.js`, ~150 lines):** snapshots listeners before `emit()` and wraps each handler in `try/catch` so one UI bug doesn't kill the simulation loop.
- **Zero-dependency Node types (`node_builtins.d.ts`, ~60 lines):** keeps strict `tsc --noEmit` green without `@types/node`.

The core of `rng.js` worth copying is really just these dozen lines:

```js
export function createRng(seed) {
  let state = normalizeSeed(seed);
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function fork(salt) {
    return createRng((state ^ Math.imul(normalizeSeed(salt), 0x9e3779b1)) >>> 0);
  }
  return { next, fork, getState: () => state, setState: (s) => { state = s >>> 0; } };
}
```

Rewriting those 350 lines takes half an hour. **What actually carried over was the layering habit and headless testability.**

Every other similarly named module had to be reshaped because **the two genres rest on different abstractions**:

| Module | *Yishizhizun* Abstraction | *Clan Chronicle* Adaptation | Why They Couldn't Share |
| :--- | :--- | :--- | :--- |
| `plugin_host.js` | `onDayPass / onTravel / onBattleStart` RPG hooks | `onYearStart / onMarriage / onBirth / onCrisis` (9 family hooks) | Completely different lifecycles (audit also caught a duplicate `"onTimeSkip"` bug, fixed with `Set` dedup) |
| `save/schema.js` | Hardcoded `karma / bounty / sect / town.buildings` fields | Extracted `createSchemaMigrator` factory starting at `schemaVersion: 1` | Migration skeleton transfers; domain containers must stay outside |
| `event_deck.js` | Region/weather/sect/realm `TravelContext` | Declarative predicates + generic `step` (kept cooldown & chain priority) | Trigger abstractions don't match |
| `headless/` | 1,091-line MCP RPG session driver | 80-line `sim_runner.js` (single replay + Monte Carlo) | Different jobs; game two also added a 287-line scenario registry |

`world_sim.js`, `quest_engine.js`, `dispatch.js`, and Leaflet stayed out of *Clan Chronicle*. On the other side, *Yishizhizun* skipped `inkjs` and `rot.js`, borrowing ink's JSON shape for a tiny custom interpreter instead.

Headless simulation genuinely paid off by catching real bugs:
- In *Yishizhizun*, **150-match sweeps per Shaolin build** flagged that the fist/footwork build's Grandmaster win rate in high-tier trials had dipped to **30%** (well below the 55%–80% target), forcing a real balance pass before merging.
- In *Clan Chronicle*, batch Monte Carlo runs let me check median wealth, extinction rates, and edge cases of the overcrowding penalty, ruling out silent bankruptcy spirals.

The deterministic loop driving that runner (from `engine/headless/sim_runner.js`) is under twenty lines:

```js
export function runSingleSim(adapter, options) {
  const maxSteps = Math.max(1, Math.floor(Number(options.maxSteps) || 80));
  const game = adapter.createGame(options.seed);
  let steps = 0, completed = false;
  while (steps < maxSteps) {
    if (adapter.isDone(game)) { completed = true; break; }
    adapter.step(game, { step: steps, seed: options.seed });
    steps += 1;
    if (adapter.isDone(game)) { completed = true; break; }
  }
  return { seed: options.seed, steps, completed, summary: adapter.summarize(game) };
}
```

As long as a game obeys three contracts — **seeded RNG, pure-JSON state snapshots, and a zero-DOM `step()` function** — the exact same source runs interactively in the browser and headless across hundreds of simulated runs per second in Node.

So let's skip the grand labels: **this barely even counts as a "kernel."** It is just a thin utility layer plus clear encapsulation boundaries.

## 4. Reality: Two Separate Structures, Adapted and Guarded by Tests

It's tempting to script a grand finale where `engine/` splits out into a standalone open-source monorepo. In practice, **these are simply two game projects maintaining two tailored `engine/` layers.**

Forcing a shared repo adds sync overhead without much payoff. Right now, syncing is honestly **manual diffing and porting** whenever a real bug gets fixed in a helper like `rng.js` or `schema.js`. Long term, the sustainable workflow is **migrate and adapt**, leaning heavily on **unit test coverage, boundary checks (`check_boundaries.mjs`), and headless regression tests**.

The core guardrails in `check_boundaries.mjs` are just a few explicit arrays:

```js
const GAME_ONLY_MARKERS = ["同人原创", "游戏专属", "游戏原创", "gameOnly", "game_only", "game-only"];
const ENGINE_FORBIDDEN_IMPORTS = [
  /(?:from\s*|import\s*\(\s*|require\s*\(\s*)["'][^"']*(?:\.\.\/)+(?:content|data|web)\//,
  /["']\/?(?:content|data|web)\/[^"']*["']/,
];
const ID_PREFIXES = [/\bpoi_[a-z0-9_]+/g, /\bchar_\d+/g, /\bfac_[a-z0-9_]+/g];
```

### The WET vs. DRY Break-Even Point in the AI Era

Classic engineering folklore pairs the *Rule of Three* with Dan Abramov's *The Wet Codebase* — premature shared packages often cost more than modest duplication. With coding agents, that break-even shifts even further: rewriting 350 lines used to take half an hour; today an agent following clean contracts reshapes it in ten seconds.

**What is truly worth reusing is clean boundaries plus zero-dependency headless regression tests, more than a shared package.** Code can stay WET per genre while layering discipline and automated simulation guardrails stay DRY.

## 5. Honest Costs of This Setup

Beyond the usual browser-game caveats, this setup has four specific frictions:

1. **Drift between two `engine/` copies:** without a shared package, helper signatures and bug fixes gradually diverge.
2. **Wordier JSDoc generics:** typing pub/sub and declarative predicates takes extra `@typedef` scaffolding compared to native `.ts`.
3. **JSON-only state:** `JSON.parse(JSON.stringify(value))` drops `Map`, `Set`, and `Date`, demanding constant discipline.
4. **Boundary rules need upkeep:** new domain terms or ID prefixes require updating the check list.

On top of that, client-side JS stays open to tampering, public feedback/cloud-save endpoints must guard against malformed request bodies and spam, and plain DOM redraws hit a performance ceiling.

Still, game two shipped cleanly — not because of a grand shared engine, but because clear boundaries and runnable regression tests held up. For solo experiments, getting it running cleanly is plenty.

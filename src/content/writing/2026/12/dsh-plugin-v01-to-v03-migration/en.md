---
title: "From DSH 0.1 to 0.3: Real Pitfalls of a Breaking Plugin Migration"
seoTitle: "DSH 0.1 to 0.3 Plugin Migration Guide"
description: "Five real breaking pitfalls from migrating @liyuk/dsh-quota-router from DSH 0.1.0-rc.8 to 0.3.0-rc.2: schemastery .volatile() and SettingsForms 503s, React 19 and ui-slots dynamic bundles, Cordis 4.2 remote.llm injection, Plugins-page flex collapse, and AgentLoop/skill lifecycle changes."
locale: en
translationStatus: reviewed
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
draft: false
type: case-study
tags: [technology, agent-systems, developer-productivity]
translationKey: 2026/12/dsh-plugin-v01-to-v03-migration
primaryQuery: "DSH plugin 0.3.0 migration guide"
searchIntent: howto
relatedQueries:
  - "DeepSeek Harness React 19 plugin upgrade"
  - "dsh-settings volatile 503 error"
  - "DSH ui-slots client dynamic bundle migration"
  - "DSH AgentLoop 0.3 plugin adaptation"
takeaways:
  - "The breaking changes from DSH 0.1 to 0.3 live in host runtime contracts (schemastery .volatile() filtering, explicit remote.llm injection, and Plugins-page flex layout), which green TypeScript builds and mocked unit tests miss."
  - "SettingsForms.describe() only projects fields marked .volatile(), returning 503 when they are absent, and rawConfig arrives wrapped in reactive cells that must be unwrapped before reading."
  - "Unit tests protect policy logic and state machines, but release readiness requires end-to-end verification in a live DSH host and real browser across standalone Settings, the Plugins drawer, and both light and dark themes."
---

> This is a field record of migrating `@liyuk/dsh-quota-router` from DSH `0.1.0-rc.8` to `0.3.0-rc.2`, not an official DSH upgrade manual. For plugin architecture, host/client boundaries, and earlier stability lessons, see [From “It Runs” to Maintainable: Architecture and Stability Lessons from Building DSH Plugins](/en/writing/2026/08/dsh-plugin-architecture-stability/); for the plugin’s design and features, see [Quota Router v2](/en/projects/2026/12/quota-router-v2/).

When I started moving [Quota Router v2](/en/projects/2026/12/quota-router-v2/) from DSH `0.1.0-rc.8` to `0.3.0-rc.2` in December 2026, I expected to bump a few dependency versions and fix a handful of type errors. `pnpm test` passed and TypeScript compiled without a single warning. Then I loaded the plugin into a real DSH web instance: the settings endpoint immediately returned `503`, the configuration panel inside the Plugins page collapsed into a `72px` strip, and the plugin could not even read the model catalog.

The reason is straightforward: moving from `0.1` to `0.3` was not a minor bump. DSH overhauled config projection, the frontend runtime, Cordis dependency injection, session package boundaries, and the `AgentLoop` lifecycle all at once. Worse, mocked `Settings`, `ctx`, and `AgentLoop` objects in unit tests stay silent about every one of these changes. They only surface when the plugin runs inside a real host process and a real browser.

Below are the five breaking issues in the order I ran into them, along with their fixes and a `0.1 → 0.3` migration checklist.

---

## 1. `.volatile()` Reactive Cells and the `SettingsForms.describe()` 503 Trap

The first failure hit as soon as the browser requested `/_dsh/quota-router/settings`: it came back with `503`.

In `0.1.0-rc.8`, defining fields on the `Config` schema was enough for the settings service to expose and render a form. In `0.3.0-rc.2`, `SettingsForms.describe()` inside `@deepseek-ai/dsh-settings` changed its projection rule: **it only projects top-level `Config` fields marked with `.volatile()`**. If none of a plugin’s top-level `Config` fields carry `.volatile()`, `describe()` skips the plugin altogether, assumes it has no describable form schema, and requests to `/_dsh/quota-router/settings` fail with `503`.

At first I thought adding `.volatile()` to every top-level field would settle it. The `503` did go away, but the plugin crashed on startup inside `apply(ctx, rawConfig)` with a validation error that made no sense at first glance:

```text
transientFailureThreshold must be a positive integer
```

The culprit is how `@deepseek-ai/schemastery` and Cordis handle `.volatile()` at runtime. Once a top-level `Config` field is marked `.volatile()`, Cordis no longer passes a raw primitive like `{ transientFailureThreshold: 3 }` into `apply(ctx, rawConfig)`. Instead, it passes a reactive cell object carrying `Symbol(cosmokit.volatile.write)` and a `.get()` method. Any code that runs `Number.isInteger()` or range checks directly against `rawConfig.transientFailureThreshold` is inspecting the cell wrapper, not the number, so validation fails immediately.

Both sides have to change together:

1. Mark all top-level `Config` fields with `.volatile()` so `SettingsForms.describe()` can project the form;
2. Add an `unwrapVolatile()` step at the entry of `resolveConfig(rawConfig)` to unwrap reactive cells back into plain values before validation or routing logic touches them.

The unwrapper itself is small—it just checks for a `.get()` method paired with `Symbol.for('cosmokit.volatile.write')`:

```ts
const VOLATILE_WRITE = Symbol.for('cosmokit.volatile.write');

function unwrapVolatileValue(value: unknown): unknown {
  if (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as { get?: unknown }).get === 'function' &&
    (VOLATILE_WRITE in value || Object.keys(value).length === 0)
  ) {
    return (value as { get: () => unknown }).get();
  }
  return value;
}

export function unwrapVolatileConfig<T extends Record<string, unknown>>(
  raw: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(raw)) {
    out[key] = unwrapVolatileValue(val);
  }
  return out;
}
```

One easy detail to miss: if your unit tests pass a plain object or `vi.fn()` stub into `resolveConfig()`, they will stay green and never catch a missing unwrap. Add at least one test that passes `{ get: () => 3 }`, and still verify `/_dsh/quota-router/settings` against a live DSH process.

---

## 2. React 18 → React 19, Dynamic Client Bundles, and Explicit `remote.llm` Injection

Upgrading the frontend and client runtime triggered four chained breakages.

### 1. React 19.3 removed the global `JSX` namespace

DSH 0.3’s Web and Desktop shells moved to React 19.3. Once `@types/react` jumped to 19, every component typed as `(): JSX.Element` failed to compile because the global `JSX` namespace is gone.

The fix is mechanical—add an explicit type import in every `.tsx` file that references `JSX.Element`:

```ts
import type { JSX } from 'react';
```

### 2. `@deepseek-ai/dsh-client-ui-slots` became a dynamic bundle

In 0.1, client code could import slot helpers from the `@deepseek-ai/dsh-client-ui-slots` root entry. In 0.3, `@deepseek-ai/dsh-client-ui-slots` is marked as an `immediately: true` dynamic package, and importing the root path from client code breaks bundling or runtime loading.

Client imports need to switch to the `/client` subpath:

```ts
import { ... } from '@deepseek-ai/dsh-client-ui-slots/client';
```

### 3. The `@deepseek-ai/dsh-client-runtime` version mismatch

When updating `package.json`, the natural instinct is to set every `@deepseek-ai/dsh-*` dependency to `0.3.0-rc.2`. On npm, however, the matching release of `@deepseek-ai/dsh-client-runtime` is **`0.1.1-rc.2`**—there is no `0.3.0-rc.2` tag for that package.

As noted in my earlier [architecture and stability post](/en/writing/2026/08/dsh-plugin-architecture-stability/), DSH’s sub-packages do not move in lockstep. Checking `npm view <pkg> versions --json` before editing `package.json` saves a lot of wasted install errors.

### 4. Cordis 4.2 requires explicit `'remote.llm'` in `inject`

Quota Router’s Web settings page reads DSH’s native model catalog for autocomplete and candidate validation. Previously, client code could read `ctx.remote.llm` directly. Under Cordis 4.2, opening the page throws:

```text
cannot get property "remote.llm" without inject
```

Cordis 4.2 enforces strict dependency declarations even for sub-properties under `remote`. Unless `'remote.llm'` is explicitly listed in the client plugin’s `inject` array, runtime access is blocked:

```ts
export const inject = ['remote.llm', /* other dependencies */] as const;
```

---

## 3. Plugins-Page Container Collapse and `light-dark()` Theme Adaptation

Once the logic worked, I opened **Plugins → Quota Router → Settings** in the browser and saw a vertical strip only `72px` wide, with every form control crushed inside it. Opening the same page from the standalone Settings entry rendered at full width.

Inspecting the DOM showed why: starting in DSH `v0.2.2-rc.3+`, plugin settings are also mounted inside the **Plugins page’s component configuration view**. While the standalone Settings page gives its body full width, the Plugins-page configuration wrapper is a **flex container**. A plugin’s `<main>` element that relies on normal block flow without explicit flex sizing gets shrunk down to its minimum content width—`72px`.

Adding explicit flex growth and minimum-width rules to the settings `<main>` container fixes it:

```css
.qr-settings-main {
  width: 100%;
  min-width: 0;
  flex: 1 1 auto;
}
```

Both `min-width: 0` and `flex: 1 1 auto` matter: without `flex: 1 1 auto`, the container will not expand to fill the row; without `min-width: 0`, long model IDs or file paths will blow out the parent flex container.

Dark mode surfaced a second visual trap. Many 0.1 plugins hardcoded `#ffffff` card backgrounds or pale-pink danger buttons (such as reset/clear actions). In DSH 0.3’s full light/dark theme switching, those hardcoded values turn into glaring white rectangles and pastel buttons in dark mode.

Instead of wiring up a custom `data-theme` listener or duplicating two sets of variables, lean on the host’s semantic CSS variables and use standard CSS `light-dark()` wherever a custom accent is needed:

```css
.qr-card {
  background: var(--dsh-surface-1, light-dark(#ffffff, #181a1f));
  border: 1px solid var(--dsh-border, light-dark(#e5e7eb, #2c313c));
}

.qr-danger-btn {
  background: light-dark(#fee2e2, rgba(239, 68, 68, 0.16));
  color: light-dark(#b91c1c, #fca5a5);
}
```

That tracks DSH’s theme switch automatically without leaving bright patches behind in dark mode.

---

## 4. Host and `AgentLoop` Lifecycle Changes

Beyond the client and settings UI, several host-side APIs changed shape in 0.3:

1. **Agent creation entry point**: `loop.create(...)` from 0.1 is replaced by `ctx.agents.create(...)`.
2. **Session package split**: session capabilities were split into `@deepseek-ai/dsh-session-store`, `@deepseek-ai/dsh-session-data`, and `@deepseek-ai/dsh-session-projection`. Any plugin subscribing to or projecting session state needs updated imports and `peerDependencies`.
3. **Strict model consistency in `agent/request`**: routing plugins need to watch this closely. In 0.3, `agent/request` strictly validates consistency between the model identifier in the request payload and the session’s currently selected model. Switching models can no longer mutate a single field in isolation; it has to go through `agent.model.select()` together with the single-argument `installModelSelection(agent.ctx)` signature (the older two-argument signature is gone).
4. **Optional registration for bundled skills**: Quota Router v2 ships a `configure-quota-router` setup skill, but a plugin cannot assume `@deepseek-ai/dsh-skill` is installed in every environment (such as headless runners). In 0.3, the clean pattern is marking `@deepseek-ai/dsh-skill` as `optional: true` in `peerDependenciesMeta` and registering the bundled skill through the optional `BUNDLED_SKILL_RANK` service on the host. Environments with skill support pick up the guided setup automatically; headless environments still boot cleanly without crashing on a missing peer dependency.

---

## 5. A 0.1 → 0.3 Migration Checklist for Plugin Authors

If you are moving a DSH 0.1 plugin to 0.3, checking these ten items upfront avoids most of the “compiles cleanly, breaks at runtime” traps:

| Check item | Common 0.1 pattern | 0.3 requirement / fix | Typical failure symptom |
| --- | --- | --- | --- |
| Top-level `Config` fields | Plain `Schema.number()` / `Schema.string()` | Add `.volatile()` to top-level fields | `/_dsh/<plugin>/settings` returns `503` |
| `apply(ctx, rawConfig)` | Read and validate `rawConfig` directly | Run `unwrapVolatileConfig()` at entry | Startup type validation error (receives cell object) |
| React types and JSX | Global `JSX.Element` | Upgrade to React 19.3, add `import type { JSX } from 'react'` | TypeScript error: cannot find namespace `JSX` |
| UI Slots import path | `@deepseek-ai/dsh-client-ui-slots` | Switch to `@deepseek-ai/dsh-client-ui-slots/client` | Dynamic bundle load or slot registration fails |
| `dsh-client-runtime` version | Pin to `0.3.0-rc.2` | Match actual npm version `0.1.1-rc.2` | `pnpm install` fails to resolve version |
| `ctx.remote.llm` access | Direct property read | Add `'remote.llm'` to client `inject` | `cannot get property "remote.llm" without inject` |
| Settings `<main>` layout | Default block width | `width: 100%; min-width: 0; flex: 1 1 auto;` | Plugins-page config panel collapses to `72px` |
| Dark mode colors | Hardcoded light hex values | Host CSS variables + `light-dark(...)` | Glaring white cards or pastel buttons in dark mode |
| Agent creation & selection | `loop.create` / two-arg signature | `ctx.agents.create`, `agent.model.select()`, `installModelSelection(agent.ctx)` | Model consistency check fails at runtime |
| Bundled skill registration | Hard peer dependency or manual mount | Mark `@deepseek-ai/dsh-skill` `optional: true` + `BUNDLED_SKILL_RANK` | Plugin fails to start in headless / no-skill environments |

---

## Why Real Browser and Live Host Verification Is Non-Negotiable

The biggest takeaway from this migration is not any single API change—it is how little **mocked unit tests can tell you about real DSH host behavior**.

During the `@liyuk/dsh-quota-router` migration, every unit test covering routing policy, peak schedules, budget guards, and failure classification turned green right after the type fixes. Even the tests with mocked `Settings` passed. Yet in a live environment:

- a mocked `Settings` service does not simulate `SettingsForms.describe()` filtering out non-`.volatile()` fields, so it never catches a `503`;
- a mocked `rawConfig` does not wrap values in `Symbol(cosmokit.volatile.write)` reactive cells, so it never catches a missing unwrap;
- jsdom component tests do not have the Plugins page’s outer flex wrapper, so they never catch a `72px` layout collapse or broken dark-mode contrast.

Unit tests lock down pure policy logic and state machines. The last mile—proving the plugin actually survives installation—still requires booting a real DSH host and clicking through the standalone Settings page, the Plugins component config view, and both light and dark themes in a real browser. Skip that step, and breaking changes only show up when someone else installs your package.

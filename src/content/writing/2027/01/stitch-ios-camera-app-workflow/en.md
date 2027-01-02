---
title: "Stitch + Coding Agents: UI Exploration and Version Alignment for an iOS Camera App"
seoTitle: "Stitch & Coding Agent Workflow for an iOS Camera App"
description: "How I pair Google Stitch's 2D canvas with coding agents on a native iOS camera app: lock DESIGN.md first, keep killed concepts visible, align mockup/spec/code versions, then hand off native SwiftUI build work."
locale: en
translationStatus: reviewed
createdAt: 2027-01-02
publishedAt: 2027-01-02
type: case-study
draft: false
tags: [ios, design-system, workflow, ai, coding-agent, human-ai-collaboration]
translationKey: 2027/01/stitch-ios-camera-app-workflow
primaryQuery: "Google Stitch iOS SwiftUI workflow"
searchIntent: howto
relatedQueries:
  - "Stitch DESIGN.md SwiftUI tokens"
  - "AI design tool with coding agents"
  - "solo iOS app UI workflow"
---

I have been building a native SwiftUI + Metal film-simulation camera app. Because it is still in progress, I am deliberately skipping feature rosters, camera lineups, recipes, and release plans here to focus on one transferable workflow question: **when one builder works with coding agents on a visually demanding iOS app, how do you stop the UI from drifting into a collage?**

Simple utility screens can be built quickly straight in Xcode. On a camera app built around darkroom restraint, spacing rhythm, and surface hierarchy, prompting SwiftUI directly breaks down around screen six: the agent invents slightly different grays, radii, and font weights inside every sheet, and tweaking a viewfinder layout means refactoring several view hierarchies at once.

Switching to **Google Stitch** anchored the work to one rule: **settle product design and interaction exploration on the 2D canvas first, keep versions aligned there, then hand off native implementation to coding agents via Stitch MCP.**

![Three-sources-of-truth closed-loop UI workflow diagram for Stitch and coding agents](/images/writing/stitch-ios-camera-app-workflow/stitch-workflow-loop.svg)

## Shortest Path (If You Want to Copy This Loop)

1. Write `DESIGN.md` (surface tiers, spacing, radii, motion curves) and port it 1:1 into a SwiftUI `Theme` enum.
2. Explore directions in parallel on the Stitch canvas; keep rejected ideas parked in place prefixed with `[废案]`.
3. Group screens by functional row, pin short notes next to tricky interactions, and stamp explicit version tags in titles and text snapshots.
4. Ask coding agents via Stitch MCP to build specific versioned nodes — letting Stitch handle design/visuals while you own Metal, gestures, and safe areas.
5. Upload simulator/device screenshots right back beside the mockup; make any follow-up change on the canvas first, then update code.

## 1. Lock `DESIGN.md` First, Port 1:1 Into `Theme`

AI UI drifts mostly because prompts stay vague ("dark, restrained, warm gold accent"). A model's sense of "restrained" shifts daily.

Before drawing screen one, I pinned concrete rules in `DESIGN.md`:

```markdown
- background: #151311
- surface: #211F1D / surfaceHigh: #2C2927
- accent: #FFBA56
- spacing: 4pt base (xs: 4, sm: 8, md: 12, lg: 16, xl: 24)
- radius: sm: 4, card: 6, sheet: 18
```

Inside Xcode, that maps 1:1 into a single SwiftUI `Theme` enum:

```swift
public enum CameraTheme {
    public static let background = Color(hex: 0x151311)
    public static let surface = Color(hex: 0x211F1D)
    public static let surfaceHigh = Color(hex: 0x2C2927)
    public static let accent = Color(hex: 0xFFBA56)
    public enum Spacing {
        public static let xs: CGFloat = 4
        public static let sm: CGFloat = 8
        public static let md: CGFloat = 12
        public static let lg: CGFloat = 16
        public static let xl: CGFloat = 24
    }
    public enum Radius {
        public static let sm: CGFloat = 4
        public static let card: CGFloat = 6
        public static let sheet: CGFloat = 18
    }
}
```

No view gets to introduce magic numbers. Any fresh agent session simply hears "use theme tokens strictly," cutting off most visual drift at the source.

## 2. Design Exploration: 40 Nodes and Keeping Killed Concepts Visible

The canvas grew to nearly 40 nodes spanning the viewfinder, drawers, tactile body skins, darkroom album, account/subscription sheets, a debug console, and icon explorations. Fine-grained visual adjustments feel snappy on the canvas, while `DESIGN.md` keeps standards uniform across screens.

![Anonymized Stitch 2D canvas layout showing functional rows, InteractionFlowMap, and [Killed] corner](/images/writing/stitch-ios-camera-app-workflow/stitch-canvas-layout.svg)

One counterintuitive habit paid off most: **when I killed a direction, I didn't delete it — I prefixed it with `[废案]` (killed concept) and parked it in a corner.**

For example, the canvas still holds **`[废案] One-Hand Street Dial Mode`**, with a one-line note on why I cut it: it clashed with the current viewfinder ergonomics and triggered mis-taps on narrow screens. Over dozens of sessions, both humans and agents suffer from amnesiac rework — happily re-proposing dead ends from two days earlier. Visible tombstones show fresh sessions instantly which roads are closed.

## 3. One Real Agent Handoff — and Stopping Version Drift

When I reworked the camera drawer earlier by prompting SwiftUI directly in chat, it took 3–4 rounds just to stop the radii and button hierarchy from drifting. On the canvas workflow, a single round looked like this:

1. Lock the target node on the canvas and pin a short note beside it stating interaction boundaries (e.g., "tapping a card switches preview state only without dismissing the drawer; swiping down keeps the last selected option").
2. Open a fresh coding-agent session pointing to that exact node (anchored inside the row-grouped `InteractionFlowMap` pointer board so parent/child sheet ownership stays clear) and have it implement strictly against `Theme`. A minimal handoff prompt looks like:

```text
Treat the v2 "Viewfinder Drawer" node on the Stitch canvas as authoritative; read its structure and pinned notes via MCP.
Require: bind all colors, spacing, and radii to CameraTheme — no hardcoded hex or pt literals.
Do not touch: safe-area handling or the MTKView preview pipeline; do not translate CSS absolute positioning literally.
```

3. Drop the resulting simulator screenshot right beside the mockup. One glance caught `Spacing.sm` (`8pt`) used in place of `Spacing.md` (`12pt`), and the title weight bumped from `.medium` to `.semibold`. I corrected the token binding once, and the loop closed in two rounds.

The trickiest failure mode is **drift between the agent's chat log and the Stitch canvas**. After several rounds, agents easily confuse older and newer layouts.

Three rules keep them aligned: **all edits start in Stitch → node titles and matching text snapshots carry explicit versions (e.g., `v2` / date suffix) → every new session opens with "treat `vN` on the canvas as authoritative."** Keeping mockups, requirements, and code version-aligned matters more than any single tool.

One level deeper, it helps to stay explicit about **who owns the truth between the spec and the mockup**. I still write a clear requirements doc first, translate it into the canvas, and stuff enough context into the mockup so fresh agents can tell what is finalized. For complex interactive flows, a mockup cannot hold every branch, so **the requirements doc stays primary** and the mockup updates to match it; for simpler flows, the mockup can double as the prototype spec. Letting coding agents reverse-edit the mockup after code changes sounded neat, but in practice **context rarely transfers cleanly** — sequential one-way edits (or periodic manual two-way sync) break far less often.

## 4. Clear Split: Stitch Handles Design, You Build the Rest

Stitch outputs HTML/CSS, and its role is clear — design and visual convergence:

- **Ports 1:1:** palette tiers, typographic scale, 4pt spacing, corner radii, drawer/card layout, and standard views like empty, subscription, and debug screens.
- **Built natively:** the zero-copy `AVFoundation` + `CVMetalTextureCache` + `MTKView` preview pipeline, safe-area and Dynamic Island layout, synchronized haptics and shutter audio, gesture disambiguation, and device frame-rate/thermal budgets.

When handing native code to an agent, I state that split explicitly so it never breaks safe areas or adds wasteful redraws trying to pixel-match HTML. Four concrete HTML/CSS → SwiftUI translation rules keep the port clean:

| Stitch HTML/CSS | SwiftUI Native Constraint | Why Not Copy Literally |
| :--- | :--- | :--- |
| `position: absolute` | `.overlay` + `safeAreaInset` | Avoids Dynamic Island and device safe-area collisions |
| Fixed `px` spacing | `CameraTheme.Spacing.*` | Prevents magic numbers and cross-screen drift |
| `box-shadow` elevation | Flat `surface` / `surfaceHigh` tiers | Shadows muddy darkroom UIs; luminance steps stay crisp |
| Fixed `flex` dimensions | `HStack` / `VStack` + Dynamic Type | Preserves accessibility scaling on narrow screens |

## 5. Three Sources of Truth and Negative Memory

Zooming out, the workflow reduces to a transferable collaboration model:

- **Stitch canvas = design intent & negative memory:** acting like ADRs (Architecture Decision Records) for stateless agents, `[废案]` tombstones and pinned notes persist *what was already rejected*.
- **`Theme` / code = runtime constraints:** following the W3C Design Tokens model, Stitch HTML/CSS serves as an intermediate representation — **design-to-code is constraint compilation, not pixel tracing**.
- **Simulator screenshot = verification evidence:** pinned back beside the mockup so every fix lands on a concrete token.

## 6. Versus Prompting SwiftUI Directly or Using Figma

- **Versus direct SwiftUI prompting:** settling product design, interactions, and experimental versions on the canvas first — and handing only engineering architecture and implementation to coding agents — is far cheaper than refactoring three SwiftUI view hierarchies.
- **Versus Figma:** larger teams that need deep variant libraries and multi-seat review governance are still better served by Figma; Stitch remains the lighter option. For **one person iterating tightly with coding agents**, Stitch MCP cuts out endless screenshot shuffling and manual redlining.
- **Versus no-mockup prompting and scope boundaries (App/Web vs. games):** skipping mockups and prompting AI straight to code can look impressive on the first screen or two, then quickly collapses into cookie-cutter sameness. Breaking out of that takes either very strong personal judgment spelled out in rich prose, or a baseline mockup built in a tool with product-design scaffolding like Stitch that agents can repeatedly calibrate against. That said, **this workflow is for Web and mobile apps — not games.** Even on apps, code fidelity drifts and needs manual tightening; for game UI, Stitch produces poor results. Game interfaces still need image-generation models, with assets split into fine, isolated pieces so they stay controllable.

## Wrapping Up

Running this workflow also surfaces real limits — something a friend and I both noticed when comparing notes: **AI-generated layouts and creative details still demand patient human review and calibration.** Human eyes catch subtle shifts in proportion, breathing room, and tactile feel, and can tell "looks close enough" apart from "feels genuinely right." Stripping away that unmistakable "AI look" is still hard for models to do on their own — they reliably carry you to **60 out of 100**, and the remaining 40 still come down to human taste, restraint, and iteration.

Even so, once the loop clicks into place, it is hard not to marvel at how capable current models have become. No canvas delivers real shutter feel, and component variant tooling is still lightweight, yet treating the canvas as externalized memory buys **controllable constraints** (design system, killed concepts, version history, and code on one track) and lets **one builder cover the upstream-to-downstream pipeline of a small team**. When the barrier to building almost anything drops this low, the real differentiator shifts back to **discovering real needs, understanding them deeply, and wiring everything together into something people actually want to use**.

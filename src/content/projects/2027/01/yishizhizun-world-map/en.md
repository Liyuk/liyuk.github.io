---
title: "Interactive World Map & Character Wiki for Yishizhizun"
description: "A spoiler-gated interactive world map and character wiki for fellow readers of Yishizhizun, built as a zero-build static site on GitHub Pages."
locale: en
translationStatus: reviewed
createdAt: 2027-01-02
publishedAt: 2027-01-02
status: active
repositoryUrl: https://github.com/Liyuk/yishizhizun-world-map
hero:
  src: /images/projects/yishizhizun-world-map/hero.webp
  alt: "Song-style blue-green landscape map of the Yishizhizun Real World flanked by circular previews of pocket worlds."
  caption: "Overview of the Real World scroll and linked pocket worlds; the live atlas serves the full map as a 256px WebP tile pyramid."
draft: false
tags: [frontend, static-site, worldbuilding, open-source, ai]
translationKey: 2027/01/yishizhizun-world-map
primaryQuery: "Yishizhizun interactive world map wiki"
searchIntent: project
relatedQueries:
  - "novel worldbuilding map Leaflet"
  - "WebP tile pyramid static site"
  - "interactive fantasy atlas GitHub Pages"
---

[Explore the World Map ↗](https://liyuk.github.io/yishizhizun-world-map/) · [Character Wiki & Relationship Graph ↗](https://liyuk.github.io/yishizhizun-world-map/wiki.html) · [GitHub Repository ↗](https://github.com/Liyuk/yishizhizun-world-map)

When you read a novel of 4.838 million characters and 1,314 chapters, the usual snag isn't failing to understand a scene — it's losing track of *where* a scene actually takes place.

While re-reading *Yishizhizun* (*The Sage Who Transcended Samsara*), I kept noticing how rich the worldbuilding is and started mapping it as I went. A search turned up only scattered forum threads and unclear maps, so I built an open-source atlas myself.

Flat text wikis create two concrete headaches: they give no spatial layout (reading 500 words still leaves you unsure whether two sects are a road trip or an ocean apart), and they are minefields of spoilers (a lookup for a minor Volume-2 character often opens with that character's death in Volume 6).

## How a Reader Moves Through the Site

Open the home page and you land on a Song-style blue-green landscape scroll of the Real World (the novel's primary plane), flanked by the Nine Heavens, the Nine Serenities, and the Multiverse Star Sea. The flow is simple:

1. **Pan and load on demand:** tiles stream in as you drag or zoom, so you never wait for a massive PNG. Clicking any city, sect, or ruin opens a side panel with its faction, first-appearance volume, linked characters, and a newly written synopsis.
2. **Slide the 8-volume spoiler bar:** still on Volume 2? Drag the top bar to Volume 2, and later landmarks, cross-plane routes, search hits, and timeline events hide automatically.
3. **Zoom into interiors and pocket worlds:** the 28 cities and sects with clear interior descriptions (250 buildings total) each get a full-bleed 4:3 Song-style map, and 18 pocket worlds appear across the Multiverse Star Sea as clickable scrolls.
4. **Jump into the wiki and relationship graph:** switch to `wiki.html` for 515 noise-filtered character dossiers (signature techniques, artifacts, summaries, and per-volume notes), a draggable force-directed relationship graph, and a reverse-engineered outline. URL hashes link both ways — click a character on the map to open their dossier, or click a place in a dossier to fly straight back to that landmark.

![Interactive Real World atlas UI and 8-volume spoiler slider for Yishizhizun](/images/projects/yishizhizun-world-map/map-ui.webp)

![Character Wiki dossiers and force-directed relationship graph UI](/images/projects/yishizhizun-world-map/wiki-graph.webp)

## Keeping the Canon Data Clean (Short Version)

Before drawing a single map, the toughest hurdle was filtering out hallucinations — models pulling in zero-occurrence places like `Mount Shaoshi`, misspelled names, generic labels, and weapons. Getting to 38 regions, 228 landmarks, and 515 clean dossiers took three hard rules: **using a local 1,314-chapter frequency and first-appearance index as ground truth (removing anything with zero occurrences)**, **maintaining targeted alias, blacklist, and split tables**, and **running multi-round cross-audits with manual spot-checks**.

For the full failure catalog, topology gate, and asset pipeline breakdown, see [Dissecting a 4.83M-Character Novel Solo](/en/writing/2027/01/solo-novel-worldbuilding-asset-pipeline/).

## Architecture and Four Key Trade-Offs

The site pairs heavy local preprocessing with a zero-build static frontend:

```mermaid
flowchart LR
  A["Local Novel Index"] --> B["Canon JSON & Graph Validator"]
  B --> C["Zero-build Static Web & WebP Tiles"]
  C --> D["build_dist.py Lean Pages"]
```

Four choices defined the build:

- **Zero-build native HTML/CSS/JS + Leaflet `L.CRS.Simple` (over React/Vite):** the real workload is panning, zooming, toggling layers, hash routing, and opening side panels. Skipping a bundler lets `python3 -m http.server` serve the app instantly and keeps GitHub Actions deployment lightweight.
- **256px WebP tile pyramid (over a single 40 MB PNG):** shipping a 6144×3456 map as one giant PNG stalls first paint and stutters on zoom. Slicing it into 256px WebP tiles shrinks the full Real World tile tree to 3.9 MB, with a low-res base image underneath to prevent white flashes.
- **Dirty-flag Canvas rendering (over a continuous 60fps physics loop):** simulating 500+ character nodes continuously made fans spin and filters stutter. Recomputing visible sets and redrawing only on drag, filter, or resize restored smooth interaction.
- **Reference-trimming `build_dist.py` (over deploying the whole repo):** working folders inside `assets/` (including raw renders and superseded art passes, excluding `data/novel/`) ranged from 441 to 734 MB across iterations. A pure Python standard-library script walks runtime references, copies only active assets into `dist/`, and rewrites `../assets/` to `./assets/` for GitHub Pages subpath hosting.

Two visual and data fixes also mattered. Dense hand-painted roofs swallowed the bare building icons, so I upgraded all 28 interiors to woodblock-style circular pins that toggle between full labels and compact 14px dots, expanding on hover, selection, or zoom. Separately, the spatial graph (38 regions, 228 POIs, 297 routes across imperial roads, mountain trails, waterways, sea routes, and dimensional portals) runs automated connectivity checks that catch isolated hubs and sea-route endpoints that sit inland.

## Current Status and Boundaries

The site is live on GitHub Pages and available to browse anytime:

- [World Map ↗](https://liyuk.github.io/yishizhizun-world-map/) · [Character Wiki & Relationship Graph ↗](https://liyuk.github.io/yishizhizun-world-map/wiki.html)

**Copyright:** this is a **non-profit fan reference site** built for fellow readers to explore worldbuilding visualization, interactive cartography, and frontend engineering. Copyright for *Yishizhizun* belongs to **Cuttlefish That Loves Diving** (*爱潜水的乌贼*) and the respective rights holders.

Three engineering boundaries have been locked in from day one: **zero original novel text** (metadata and newly written synopses only, no pasted prose); **a read-only canon layer** (fan-original game expansions live in isolated game-only folders and never write back to the canon layer); and **a static, database-free main site** (no accounts or database — the one narrow exception is the feedback button routing through a tiny Cloudflare Worker to open GitHub Issues, with a prefilled Issue link fallback).

Further reading: [Dissecting a 4.83M-Character Novel Solo](/en/writing/2027/01/solo-novel-worldbuilding-asset-pipeline/) covers the indexing and multi-model art pipeline; [Yishizhizun Ink-Wash Browser RPG](/en/projects/2027/01/yishizhizun-game/) covers the game prototype built on top of this atlas.

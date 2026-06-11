# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Interactive operational map that recreates major battles of the Korean War (1950–1953)
at individual-unit resolution. It visualizes territory control, cumulative casualties,
and time-stepped unit movements as an animated, keyframe-based replay. All UI copy is in
Korean. Aesthetic target: a 1950s military operations briefing document (parchment + dark ink).

## Running

This is a static site, but it **must be served over HTTP** — the battle data is loaded at
runtime with `fetch('data/<id>.json')`, which fails under the `file://` protocol.

```bash
py -m http.server 8080          # Windows Python launcher (per README)
python3 -m http.server 8080     # any Python 3
npx http-server . -p 8080 -c-1  # Node
```

Then open http://localhost:8080. There is no build step, no package manager, and no test
runner — editing `index.html` or the JSON files and reloading the browser is the full
dev loop. `.gitignore` references `test_report.html` and `.server-pid` but no test
tooling is checked in.

## Architecture

Everything in the app proper lives in **`index.html`** (~1500 lines): `<style>` block,
then a single `<script>` block after the Leaflet CDN tag. Battle content is fully
**data-driven** from `data/*.json` — the HTML/JS is a generic renderer; adding or editing
a battle should almost never require touching `index.html`.

### Data model (`data/`)

- **`battles_index.json`** — the menu of battles. Each entry (`id`, `name_ko`, `name_en`,
  `period`, `location.center`, `zoom`, `summary`, `result`, `casualties`) drives the battle
  selector. The `id` must match a sibling `<id>.json` file.
- **`<battle>.json`** (e.g. `incheon_landing.json`) — one file per battle. Key sections:
  - `map` — `center`, per-device `zoom`, and `bounds`.
  - `sides` — keyed by side code (`UN`, `NK`, `CN`, …) with `color` + `label`.
  - `units[]` — order of battle: `id`, `name`, `side`, `type`, `echelon`, `commander`,
    `strength`, `equipment`, `note`.
  - `keyframes[]` — the timeline. Each frame has a `datetime`, narrative fields
    (`label`, `phase`, `description`, `key_events`, `tactical_note`, `weather`),
    `casualties_to_date`, `units_on_map[]` (which units render and where), optional
    `frontline` / `territory` polygons, and `highlight_positions`.
  - `result` — `outcome`, `summary`, `casualties` per side, `strategic_impact`.

When editing a battle, keep `units[].id` consistent with the ids referenced in each
keyframe's `units_on_map`, and keep side codes consistent between `sides`, `units`, and
`casualties`.

### Rendering pipeline (the parts that span multiple functions)

- `enterBattle(id)` fetches `data/<id>.json` (cache-busted with `?t=Date.now()`), then
  calls `initMap`, `buildUnits`, `buildTL` (timeline) and renders the first keyframe.
- `renderKF(idx)` is the core per-frame renderer: it places unit markers, draws
  frontline/territory polygons, updates the big date display, and triggers the casualty
  counters (`animateCount`) and the quick-read panel (`updateQuickRead`).
- `applySpread()` auto-disperses overlapping unit markers so stacked units stay legible.
- Casualty math is centralized in `sideLossValue` / `groupLoss` / `friendlyLoss` /
  `enemyLoss`, keyed off `FRIENDLY_KEYS` / `ENEMY_KEYS`; `casLabel` maps side codes to
  Korean display labels.
- Playback (`togglePlay` / `startPlay` / `stopPlay`) steps through keyframes at the
  selected speed (×0.5 / ×1 / ×2 / ×5). Keyboard shortcuts: ← → step frames, space
  play/pause, esc closes overlays.
- `isCompact()` (matchMedia `max-width: 900px`) switches to the mobile/tablet layout and
  the per-device zoom level.

### External dependencies (all via CDN, no local copies)

Leaflet 1.9.4 (map + tile layers — satellite/terrain/topo/dark), flag-icons 7.2.3
(per-country flags via `flagEl`), and Google Fonts (Noto Serif KR, Pretendard,
JetBrains Mono). The app is otherwise vanilla JS with no framework.

## Conventions

- Coordinate accuracy is intentionally approximate: terrain markers are tagged as
  `지도 확인 지점` / `고도 보정 지점` / `개략 작전 구역`, and unit/frontline positions are
  operational approximations for readability, not survey-grade GPS. Don't "correct" them
  to precise coordinates without checking the historical intent.
- License: MIT.

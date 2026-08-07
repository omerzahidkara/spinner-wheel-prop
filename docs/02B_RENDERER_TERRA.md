# Agent B — Canvas Wheel Renderer (Terra)

Branch: `agent/b-renderer`

## Existing baseline

Bootstrap exists on `origin/main`.

Do NOT depend on Agents A, C, D, or E.

Use only shared contracts/constants.

## Goal

Render the physical wheel accurately using Canvas 2D.

## Owned files

```text
src/render/wheelRenderer.ts
src/render/colorPalette.ts
src/render/imageFit.ts
src/styles/wheel.css
tests/colorPalette.test.ts
```

## Geometry

- 100% = full circle.
- one percentage point = 3.6 degrees.
- no normalization.
- PASS is exact remaining percentage and is white.
- 0% item is not drawn.

Respect bootstrap pointer-angle convention.

## 1–4 item mode

For user item count <= 4:
- inner 80% radial area = PNG if present.
- missing PNG = readable name fallback.
- outer 20% radial band = black.
- white derived list number in black band.
- medium/thick sector separator.
- thin inner/number-band separator.
- PASS stays fully white and unnumbered.

## 5–30 item mode

- PNGs hidden on wheel.
- deterministic, well-separated auto colors.
- black outer 20% number band.
- white list number.
- PASS white and unnumbered.

Recommended color method:
- HSL
- golden-angle hue progression.

## Images

- cover-like fit.
- preserve aspect ratio.
- clip to sector.
- never decode per animation frame.
- no bleed into neighbors.

## Performance

- devicePixelRatio-aware canvas.
- smooth redraw with 30 entries.
- no DOM rebuild inside animation frame.

## Important boundary

Renderer does NOT:
- select winner,
- use RNG,
- persist data,
- own UI editing.

## Finish

Suggested commit:

```text
feat: add canvas wheel renderer
```

Push only `agent/b-renderer`.

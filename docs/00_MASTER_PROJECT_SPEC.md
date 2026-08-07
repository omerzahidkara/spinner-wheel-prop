# Custom Wheel — Master Project Specification

## 1. Project Purpose

Custom Wheel is a small, fully client-side web application intended to be published on GitHub Pages.

The user creates up to 30 wheel entries. Each entry owns a direct percentage of the wheel. The total assigned percentage may be less than 100%. Any unassigned percentage automatically becomes a white `PASS` sector. When the wheel stops on that sector, the result is `PASS`.

The application is intentionally lightweight, responsive, visually playful, and independent from any backend.

---

## 2. Technology Stack

### Required
- HTML5
- CSS3
- TypeScript
- Vite
- Canvas 2D
- IndexedDB
- Web Crypto API (`crypto.getRandomValues`)
- GitHub Pages

### Explicitly not required
- React
- Vue
- Angular
- Unity WebGL
- C#
- Python backend
- Node.js server
- External database

Node.js is used only as the local development/build tool through Vite.

---

## 3. Product Scope

### V1 must support
- Maximum 30 user entries.
- Entry name is mandatory.
- Optional PNG image per entry.
- Direct integer percentage assignment.
- Total assigned percentage can never exceed 100%.
- Remaining percentage becomes a white `PASS` wheel sector.
- Every entry can be edited and deleted.
- Percentage can be changed from both:
  - slider
  - numeric input
- Slider displays a passive maximum-capacity marker.
- Wheel visually reflects exact percentage sizes.
- Different rendering rules for 1–4 entries and 5–30 entries.
- Secure browser random selection.
- Animated wheel spin.
- Result overlay.
- Confetti for normal wins.
- Local persistence.
- Desktop and mobile support.
- GitHub Pages deployment.

### Explicitly out of V1
- User accounts.
- Cloud sync.
- Multiple online users.
- Social sharing backend.
- Public wheel URLs.
- Multiplayer.
- Server-side RNG.
- Drag-and-drop reordering.
- Multiple saved wheel presets.
- Image crop editor.
- Sound system.

These can be future backlog items.

---

## 4. Core Percentage Model

Every entry contains an integer percentage from 0 to 100.

Assumption for V1:
- `0%` is allowed.
- An entry at `0%` remains in the list but is not rendered as a wheel sector and cannot be selected.
- This rule can later be changed to minimum `1%` without changing the general architecture.

Let:

- `assignedTotal = sum(item.percentage)`
- `passPercentage = 100 - assignedTotal`

Invariant:

```text
0 <= assignedTotal <= 100
0 <= passPercentage <= 100
```

### Existing item maximum

While editing an existing item:

```text
maxAllowed = item.percentage + passPercentage
```

Example:

```text
A = 25
B = 25
C = 25
PASS = 25
```

When editing A:

```text
maxAllowed = 25 + 25 = 50
```

A can rise as high as 50 without first reducing another item.

### New item maximum

For a new item:

```text
maxAllowed = passPercentage
```

If `PASS = 25`, the new item can receive at most 25%.

If `PASS = 0`, the new item can still be created at 0%, but the UI must explain that another item needs to be reduced before positive percentage can be assigned.

---

## 5. Percentage Slider UX

The slider always represents a conceptual 0–100 scale.

It contains:

1. Current percentage thumb.
2. Current numeric percentage.
3. Thin passive maximum marker.
4. Disabled/unreachable track after the maximum marker.

Example:

```text
0% ─────────●────────│──────────────── 100%
            20       35
             ^        ^
          current   current maximum
```

Rules:
- Thumb cannot move beyond `maxAllowed`.
- Numeric input is clamped to `0...maxAllowed`.
- When another item's percentage changes, the marker recalculates immediately.
- For a new item, marker is equal to current PASS percentage.
- The marker is informational and must remain visually distinct from the thumb.

---

## 6. PASS Sector

If total assigned percentage is below 100, the exact remainder is rendered as a wheel sector.

### PASS visual
- Fill: pure or near-pure white.
- No image.
- No list number.
- Thin/medium black borders consistent with normal sector borders.
- It should look intentionally empty.
- `PASS` does not need to be written inside the wheel in V1.

### PASS result
When selected:
- Result overlay displays `PASS`.
- Use a short playful scale/bounce animation.
- Do not run normal winner confetti by default.
- User can dismiss and spin again.

At 100% assigned:
- PASS sector does not exist.

---

## 7. Entry Data Model

Canonical shared contract:

```ts
export interface WheelItem {
  id: string;
  name: string;
  percentage: number;
  imageKey?: string;
  createdAt: number;
}
```

Derived display index:
- Entries are shown in insertion order.
- Visible list/wheel numbers are `1...N`.
- If an entry is deleted, remaining entries are renumbered visually.
- No manual reorder in V1.

Application state:

```ts
export interface WheelState {
  items: WheelItem[];
  isSpinning: boolean;
  selectedResult: WheelResult | null;
}
```

Result:

```ts
export type WheelResult =
  | { type: "item"; itemId: string }
  | { type: "pass" };
```

---

## 8. Entry Creation / Editing

### Add button
Main panel contains an `Add` button.

### Entry modal
Fields:
- Name — required text input.
- Percentage — slider.
- Percentage — numeric input.
- PNG image — optional file input.
- Save.
- Cancel.

### Name rules
- Required after trimming whitespace.
- Suggested maximum: 60 characters.
- UI should gracefully truncate long names in compact list views.
- Full name remains stored.

### Image rules
- PNG only in V1.
- Validate MIME/type when possible.
- Reasonable size guard: 5 MB suggested.
- Image stays local in the browser.
- Store image Blob in IndexedDB.
- Render using object URLs or decoded images.
- Revoke temporary object URLs when no longer needed.

### Edit
Editing an entry opens the same modal with current values.

### Delete
Delete requires a lightweight confirmation because deleting immediately changes wheel probability.

Deleting an item:
- removes its percentage from assigned total,
- therefore increases PASS automatically.

---

## 9. Wheel Visual Rules

The wheel always occupies 100% of the circle.

One percent equals:

```text
3.6 degrees
```

Sector size is therefore exactly:

```text
sectorAngle = percentage * 3.6 degrees
```

No normalization among entries is performed.

---

## 10. Rendering Rules: 1–4 Entries

When number of entries in the list is 1–4:

Each non-zero wheel sector uses:
- inner/main 80% radial area: PNG if available.
- outer 20% radial band: black.
- white entry number centered inside outer band.

If PNG is missing:
- use a neutral fallback main area,
- render the entry name in that area,
- still render the numbered black outer band.

Image:
- clipped to the entry sector.
- use cover-like fitting.
- should remain centered.
- never bleed into neighboring sectors.

Borders:
- neighboring entry boundaries: medium/thick black line.
- boundary between inner content area and outer number band: thin black line.

PASS:
- white sector.
- no numbered band.
- remains clearly separated by normal sector borders.

---

## 11. Rendering Rules: 5–30 Entries

When entry count is greater than 4:

PNG images are not displayed on the wheel.

Each non-zero entry sector:
- inner/main 80% radial area: auto-generated color.
- outer 20% radial band: black.
- white list number centered in the black band.

Borders:
- neighboring sector boundaries: medium/thick black.
- inner color / outer number-band boundary: thin black.

### Automatic colors

Colors should be deterministic and visually separated.

Recommended V1 algorithm:
- HSL color generation.
- Golden-angle hue progression.

Concept:

```text
hue = (baseHue + index * 137.508) mod 360
```

Keep saturation and lightness in readable ranges.

Goals:
- Adjacent entries should rarely look too similar.
- Colors should be stable during the session.
- Do not regenerate colors every frame or spin.

PASS remains white.

---

## 12. Pointer

A fixed pointer/arrow sits outside or slightly overlaps the wheel.

Requirements:
- Pointer never rotates.
- Wheel rotates under it.
- Pointer must be visually obvious.
- Final selected sector must be calculated from the same target angle used by the animation.

Choose one canonical pointer position for V1, preferably top/12-o'clock, and keep all angle math consistent with it.

---

## 13. Random Selection

Do not use time-based randomness.

Use Web Crypto API:

```ts
crypto.getRandomValues(...)
```

Generate a uniform random value corresponding to a full 360-degree circle.

The exact physical wheel geometry defines probability.

Example:
- 30% sector = 30% selection probability.
- 15% sector = 15% selection probability.
- 25% PASS = 25% PASS probability.

### Important invariant

The winner must be determined before animation.

Correct flow:

```text
secure random target
→ determine winning sector
→ calculate final rotation
→ animate wheel to target
→ show result
```

Do not:
- derive winner from animation frame timing,
- use `Date.now()` as randomness,
- choose a weighted item separately from wheel geometry.

---

## 14. Spin Animation

Suggested behavior:
- Disable Spin while spinning.
- Randomly vary number of full visual rotations, e.g. 5–8.
- Suggested total duration: roughly 4.5–6.5 seconds.
- Use smooth deceleration.
- `requestAnimationFrame`.
- Animation should end exactly at predetermined target rotation.

The number of extra visual turns may be randomized independently because it does not affect the result.

Respect reduced-motion preference:
- shorten or simplify animation when `prefers-reduced-motion` is enabled.

---

## 15. Winner Result

When normal item wins:

If PNG exists:
- display PNG large in center overlay.
- animate from smaller scale to final size.
- optionally show item name below image.

If PNG does not exist:
- display item name prominently.

Confetti:
- emit from both left and right edges.
- lightweight Canvas implementation.
- no heavyweight external dependency required.
- animation should self-clean after completion.

Result overlay:
- blocks accidental extra spin while active.
- includes close / spin-again action.

---

## 16. Persistence

V1 persists one current wheel locally.

Use IndexedDB for:
- wheel items,
- PNG blobs.

Optional localStorage can be used for tiny UI flags, but wheel data should have one canonical repository abstraction.

On startup:
1. open DB,
2. load items,
3. restore images,
4. render wheel/list.

No network upload.

Storage failures must not crash the app:
- display non-blocking error,
- keep current in-memory state usable.

---

## 17. Responsive Layout

Desktop:
- wheel area and control/list panel can sit side-by-side.

Mobile:
- wheel first.
- controls/list below.
- modal fits viewport.
- touch slider and buttons have comfortable hit targets.

Minimum design target:
- 360 CSS px viewport width.

Wheel:
- responsive square.
- maintain aspect ratio.
- use devicePixelRatio-aware Canvas sizing for sharp rendering.

---

## 18. Accessibility

Required:
- semantic buttons.
- visible focus styles.
- modal focus handling.
- Escape closes modal where safe.
- image upload has text label.
- slider has associated label/value.
- numeric input has label.
- Spin button state communicated when disabled.
- color must not be the sole identifier; list number remains visible.
- respect `prefers-reduced-motion`.

---

## 19. Suggested Source Layout

```text
custom-wheel/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ public/
├─ src/
│  ├─ main.ts
│  ├─ contracts/
│  │  ├─ types.ts
│  │  ├─ constants.ts
│  │  └─ events.ts
│  ├─ domain/
│  │  ├─ wheelMath.ts
│  │  └─ wheelState.ts
│  ├─ random/
│  │  ├─ secureRandom.ts
│  │  └─ spinPlanner.ts
│  ├─ render/
│  │  ├─ wheelRenderer.ts
│  │  ├─ colorPalette.ts
│  │  ├─ imageFit.ts
│  │  └─ confetti.ts
│  ├─ storage/
│  │  ├─ db.ts
│  │  └─ wheelRepository.ts
│  ├─ ui/
│  │  ├─ appShell.ts
│  │  ├─ itemEditor.ts
│  │  ├─ itemList.ts
│  │  ├─ percentageControl.ts
│  │  └─ resultOverlay.ts
│  └─ styles/
│     ├─ base.css
│     ├─ layout.css
│     ├─ wheel.css
│     ├─ editor.css
│     └─ result.css
└─ tests/
```

---

## 20. Shared Module Contracts

Parallel agents must communicate through contracts, not by editing each other's files.

### Domain API

```ts
calculateAssignedTotal(items): number
calculatePassPercentage(items): number
calculateExistingItemMax(itemId, items): number
calculateNewItemMax(items): number
validatePercentageChange(itemId, nextValue, items): ValidationResult
```

### Random API

```ts
secureRandomUnit(): number
createSpinPlan(items, currentRotation): SpinPlan
```

### Renderer API

```ts
renderWheel(canvas, items, rotation, imageResolver): void
```

### Storage API

```ts
loadWheel(): Promise<PersistedWheel>
saveItem(item, imageBlob?): Promise<void>
deleteItem(itemId): Promise<void>
loadImage(imageKey): Promise<Blob | undefined>
```

### UI APIs

Each UI module accepts callbacks rather than directly importing unrelated feature modules wherever practical.

---

## 21. Definition of Done

V1 is complete when:

- `npm run build` succeeds.
- App loads from a GitHub Pages subpath.
- 30 items can be created.
- Total percentage cannot exceed 100.
- PASS is exactly the remaining percentage.
- Percentage visual angles match assigned values.
- Slider hard stop and passive marker work.
- 1–4 item visual mode works.
- 5–30 item visual mode works.
- PNG selection/display works.
- Secure random spin works.
- PASS can genuinely be selected.
- Winner overlay works.
- Confetti works for normal winners.
- Refresh preserves data and PNGs.
- Mobile layout works.
- Keyboard operation is reasonable.
- No uncaught console errors in normal use.

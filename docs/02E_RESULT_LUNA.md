# Agent E — Result Overlay + Confetti (Luna recommended)

Branch: `agent/e-result`

## Existing baseline

Bootstrap exists on `origin/main`.

Do NOT depend on other feature agents.

Receive result data through shared contracts/public function parameters.

## Goal

Implement presentation after a spin result is supplied.

## Owned files

```text
src/ui/resultOverlay.ts
src/render/confetti.ts
src/styles/result.css
```

## Normal item result

If PNG is provided:
- display large centered PNG
- smooth scale-in
- item name may appear beneath

If no PNG:
- prominently display item name

Normal item win:
- lightweight confetti from left/right edges
- bounded particles
- automatic cleanup

## PASS

- large `PASS`
- short playful scale/bounce
- no standard winner confetti by default
- no fake image

## Interaction

- overlay blocks accidental background interaction
- close / spin-again callback
- Escape support
- focus management

## Reduced motion

Respect `prefers-reduced-motion`:
- suppress/simplify confetti
- shorten transitions

## Important boundary

Do not:
- determine winner
- use RNG
- rotate wheel
- modify percentages
- access IndexedDB directly

## Finish

Suggested commit:

```text
feat: add spin result presentation
```

Push only `agent/e-result`.

# Agent A — Domain + Secure Random (Terra)

Branch: `agent/a-domain-random`

## Existing baseline

Bootstrap is complete on `origin/main`.

Available:
- Vite + TypeScript
- shared contracts/constants
- folder structure
- no other feature agent code

Do NOT assume Renderer, Editor, Storage, or Result code exists.

## Goal

Own all non-visual wheel rules plus secure winner/spin planning.

## Owned files

```text
src/domain/wheelMath.ts
src/domain/wheelState.ts
src/random/secureRandom.ts
src/random/spinPlanner.ts
tests/wheelMath.test.ts
tests/wheelState.test.ts
tests/secureRandom.test.ts
tests/spinPlanner.test.ts
```

## Domain rules

Implement:
- direct integer percentages
- total never above 100
- PASS = 100 - assigned total
- PASS is derived, never stored as item
- max 30 user items
- 0% item allowed
- name required after trim
- deletion returns percentage to PASS
- display numbering follows insertion order

Existing-item maximum:

```text
current item % + current PASS %
```

New-item maximum:

```text
current PASS %
```

No normalization.

## Secure random

Use `crypto.getRandomValues`.

Winner must be selected before animation.

Map a secure uniform coordinate over the full wheel:
- item sectors occupy exact assigned percentages
- remainder selects PASS
- 0% item is never selected

Use half-open intervals consistently.

## Spin plan

Return enough data for integration/renderer to animate to the preselected target.

The result must not depend on:
- FPS
- Date.now
- animation duration
- final frame timing

Extra visual turns may vary without changing result.

## Tests

Cover:
- PASS 100
- PASS 0
- mixed percentages
- boundaries
- 0% item
- 30 item limit
- 31st reject
- deletion
- existing/new max
- secure random range
- deterministic injected random mapping

## Finish

Suggested commit:

```text
feat: add wheel domain and secure spin engine
```

Push only `agent/a-domain-random`.

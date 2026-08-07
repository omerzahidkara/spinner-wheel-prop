# Task 01 — Bootstrap Agent (Terra)

## Branch / execution

This task runs FIRST and ALONE.

Target branch: `main`.

This is the only coding agent allowed to establish and push the baseline before the swarm starts.

## Read

- `AGENTS.md`
- `docs/00_MASTER_PROJECT_SPEC.md`

## Goal

Create the common baseline that all five parallel feature agents can branch from.

## Implement

- Vite + TypeScript application scaffold.
- HTML application root.
- package scripts.
- TypeScript configuration.
- Vite configuration suitable for GitHub Pages repository hosting.
- canonical shared types.
- shared constants.
- shared events/contracts only where needed.
- empty/stable mount points for:
  - wheel canvas
  - pointer
  - Spin
  - item list
  - Add
  - modal
  - result overlay
  - status/error
- CSS file scaffolding.
- lightweight test setup if useful.

Suggested structure:

```text
src/
  contracts/
  domain/
  random/
  render/
  storage/
  ui/
  styles/
tests/
```

Do not implement feature logic owned by Agents A–E.

## Canonical contracts

At minimum provide stable representations for:
- `WheelItem`
- `WheelState`
- `WheelResult`
- `SpinPlan`
- `ValidationResult`
- `PersistedWheel`

Important shared constants:
- max items 30
- max wheel percentage 100
- outer number band ratio 20%
- PNG size limit
- pointer angle convention
- animation bounds

## Validation

Run:
- dependency install if required
- tests if configured
- `npm run build`

## Git finish

Commit baseline to `main`.

Suggested commit:

```text
chore: bootstrap spinner wheel swarm baseline
```

Push `main` to origin.

The five feature agents must not start until this push succeeds.

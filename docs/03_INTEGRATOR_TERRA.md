# Task 03 — Integrator Agent (Terra)

## Execution

Run only after feature Agents A–E have finished and pushed their branches.

This agent is allowed to integrate, repair small contract mismatches, run end-to-end QA, configure GitHub Pages deployment, and push the finished `main`.

## Read

- `AGENTS.md`
- `docs/00_MASTER_PROJECT_SPEC.md`
- this task

## Expected remote branches

Exactly:

```text
origin/agent/a-domain-random
origin/agent/b-renderer
origin/agent/c-editor-shell
origin/agent/d-storage
origin/agent/e-result
```

## Step 1 — Inspect before merging

Run:

```bash
git fetch --all --prune
git status
git branch -a
git log --all --oneline --decorate --graph
```

Verify all five feature branches exist.

If one is missing, do not pretend its feature exists. Stop integration with a clear report rather than silently recreating an entire missing agent task.

## Step 2 — Integration branch

Start from latest main:

```bash
git switch main
git pull --ff-only origin main
git switch -c integration/swarm-v1
```

Merge in this order:

```text
A — domain/random
D — storage
B — renderer
C — editor/shell
E — result
```

Use normal merges so provenance remains visible.

Resolve conflicts by preserving master-spec behavior and module ownership.

## Step 3 — Application wiring

Own final orchestration in `src/main.ts`.

Connect:

```text
startup
→ load IndexedDB
→ in-memory state
→ list/summary render
→ Canvas render

Add/Edit/Delete
→ domain validation
→ state mutation
→ persistence
→ rerender

Spin
→ secure SpinPlan
→ lock geometry-changing controls
→ requestAnimationFrame wheel rotation
→ exact final target
→ resolve winner image
→ result overlay
→ unlock safe controls
```

Do not allow edits while wheel geometry is spinning.

## Step 4 — Image cache

Use a small in-memory decoded-image cache.

Do not decode PNG every animation frame.
Clean up object URLs/resources on replacement/delete.

## Step 5 — Full QA

Required:
- empty wheel = 100% white PASS and can spin
- 75% assigned = 25% PASS
- 100% assigned = no PASS
- delete creates PASS
- new item max = PASS
- existing max = own % + PASS
- 1–4 item image/name mode
- 5–30 color mode
- 30 items
- 31st blocked
- 0% item
- secure spin pointer/sector agreement
- repeated spin lock
- persistence refresh
- PNG replacement/delete
- mobile 360px
- keyboard/modal
- reduced motion
- no normal console errors
- `npm run build`
- all configured tests

## Step 6 — GitHub Pages

Configure a GitHub Actions workflow to:
- install dependencies
- build Vite app
- publish `dist` through GitHub Pages

Ensure repository-subpath asset handling works.

Do not add a backend.

## Step 7 — Finish and push

Commit integration fixes and deployment configuration on `integration/swarm-v1`.

After all tests/build pass:

```bash
git switch main
git merge --no-ff integration/swarm-v1
git push origin main
```

Do NOT force-push.

Also push `integration/swarm-v1` if useful for audit history.

## Final report

Report:
- five feature branches found
- merge conflicts and how resolved
- integration fixes
- build/test results
- Pages workflow added
- final main commit hash
- any manual GitHub Settings step still required

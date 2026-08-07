# AGENTS.md — Spinner Wheel Pro Swarm Rules

These rules apply to every coding agent in this repository.

## Product authority

Read `docs/00_MASTER_PROJECT_SPEC.md` before implementing feature behavior.

Do not reinterpret product rules unless the specification is internally impossible. If something is ambiguous, choose the smallest implementation consistent with the spec and record the assumption.

## Git rules

Never force-push.

Never push directly to `main` except:
- Bootstrap Agent, because it is the only agent running in Phase 1.
- Integrator Agent, and only after full integration tests pass.

Parallel feature agents MUST use exactly these remote branches:

- Agent A: `agent/a-domain-random`
- Agent B: `agent/b-renderer`
- Agent C: `agent/c-editor-shell`
- Agent D: `agent/d-storage`
- Agent E: `agent/e-result`

At the start of a feature task:

```bash
git fetch origin
git switch -c <your-branch> origin/main
```

If the branch already exists locally/remotely, update it safely rather than creating a second branch with a different name.

At the end:

```bash
git status
git add <owned files>
git commit -m "<task commit message>"
git push -u origin <your-branch>
```

The working tree must be clean after commit.

## Parallel isolation

Feature agents A–E start from the same Bootstrap baseline.

They do NOT depend on one another.

Do not wait for another feature agent.
Do not merge another feature branch.
Do not edit another feature agent's owned files.

If an unavoidable shared-contract change is required:
1. make the smallest possible change,
2. call it out clearly in the final report,
3. do not refactor unrelated shared code.

## Shared baseline

After bootstrap, all feature agents may rely on:
- Vite + TypeScript project.
- `src/contracts/*`
- root application mounting points.
- shared constants.
- build/test scripts.
- base folder structure.

They must NOT assume another parallel feature exists.

## Tests

Every agent must:
- run task-relevant tests,
- run `npm run build`,
- report failures truthfully,
- leave no knowingly broken TypeScript imports.

## Scope discipline

Do not "clean up the whole repository".
Do not redesign other agents' modules.
Do not add React/Vue/Angular/Tailwind unless the master spec is changed explicitly.
Do not add a backend.

## Final report

End with:
- branch name,
- commit hash,
- files changed,
- tests/build commands and results,
- integration notes,
- any shared-contract changes.

Do not ask the user to manually copy code into another branch.

# Copy/Paste Codex Prompts

## Bootstrap — Terra

```text
You are the Bootstrap Agent for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/01_BOOTSTRAP_TERRA.md completely before editing.

Execute Task 01 exactly. Establish the shared Vite + TypeScript baseline and canonical contracts, but do not implement feature-agent work early.

Run the required tests/build. Commit the completed baseline on main and push main to origin. Never force-push.

At the end report branch, commit hash, changed files, commands/results, and any assumptions.
```

## Agent A — Terra

```text
You are Agent A for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/02A_DOMAIN_RANDOM_TERRA.md completely before editing.

Fetch origin and work only on branch agent/a-domain-random based on the latest origin/main bootstrap baseline.

Implement only the domain percentage/state rules and secure random/spin-planning task. Do not wait for or merge any other feature agent. Do not implement their modules.

Run relevant tests and npm run build. Commit your work and push only agent/a-domain-random. Never push main and never force-push.

Finish with branch name, commit hash, files changed, test/build results, and integration notes.
```

## Agent B — Terra

```text
You are Agent B for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/02B_RENDERER_TERRA.md completely before editing.

Fetch origin and work only on branch agent/b-renderer based on the latest origin/main bootstrap baseline.

Implement only the Canvas wheel renderer, palette, image fitting, and owned wheel CSS. Do not wait for or merge any other feature agent.

Run relevant tests and npm run build. Commit and push only agent/b-renderer. Never push main and never force-push.

Finish with branch name, commit hash, files changed, test/build results, and integration notes.
```

## Agent C — Terra

```text
You are Agent C for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/02C_EDITOR_SHELL_TERRA.md completely before editing.

Fetch origin and work only on branch agent/c-editor-shell based on the latest origin/main bootstrap baseline.

Implement only the responsive app shell, item editor/list, percentage controls, and owned CSS. Use callbacks/adapters for feature logic that belongs to parallel agents. Do not wait for or merge them.

Run relevant tests and npm run build. Commit and push only agent/c-editor-shell. Never push main and never force-push.

Finish with branch name, commit hash, files changed, test/build results, and integration notes.
```

## Agent D — Luna

```text
You are Agent D for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/02D_STORAGE_LUNA.md completely before editing.

Fetch origin and work only on branch agent/d-storage based on the latest origin/main bootstrap baseline.

Implement only IndexedDB persistence and its tests. Do not wait for or merge other feature agents. Do not store PASS as an item.

Run relevant tests and npm run build. Commit and push only agent/d-storage. Never push main and never force-push.

Finish with branch name, commit hash, files changed, test/build results, and integration notes.
```

## Agent E — Luna

```text
You are Agent E for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/02E_RESULT_LUNA.md completely before editing.

Fetch origin and work only on branch agent/e-result based on the latest origin/main bootstrap baseline.

Implement only the result overlay, PASS presentation, reduced-motion behavior, and lightweight confetti. Do not determine winners and do not wait for or merge other feature agents.

Run relevant tests and npm run build. Commit and push only agent/e-result. Never push main and never force-push.

Finish with branch name, commit hash, files changed, test/build results, and integration notes.
```

## Integrator — Terra

```text
You are the final Integrator Agent for spinner-wheel-prop.

Read AGENTS.md, docs/00_MASTER_PROJECT_SPEC.md, and docs/03_INTEGRATOR_TERRA.md completely before editing.

All five feature agents should now be finished. Fetch all remotes and verify these branches exist:
agent/a-domain-random
agent/b-renderer
agent/c-editor-shell
agent/d-storage
agent/e-result

Create the integration branch from the latest main, merge all five feature branches, resolve conflicts according to the master specification and ownership rules, wire the complete app, run full tests/build/QA, and configure GitHub Pages deployment.

Do not silently recreate an entirely missing feature branch. If a required branch is absent, stop with a clear report.

When integration is clean and all required checks pass, merge integration/swarm-v1 into main and push main. Never force-push.

Finish with merge/conflict summary, integration fixes, test/build results, Pages status, and final main commit hash.
```

# Swarm Operator Guide — Exact Runbook

## Target

Seven total Codex tasks:

1. Bootstrap — Terra
2. Agent A Domain + Random — Terra
3. Agent B Canvas Renderer — Terra
4. Agent C Editor + Shell — Terra
5. Agent D Storage — Luna
6. Agent E Result + Confetti — Luna recommended
7. Integrator — Terra

Only A–E run in parallel.

---

## Phase 0 — Repository preparation

Repository:
`spinner-wheel-prop`

Before agents:
1. Clone/open the GitHub repository locally.
2. Put this pack into the repository:
   - `AGENTS.md` at repository root.
   - all other `.md` files inside `docs/`.
3. If the repository has no commit yet, Bootstrap may make the first commit.

Do not start feature agents against an empty/uncommitted repository snapshot.

---

## Phase 1 — Bootstrap

Open one Codex task using GPT-5.6 Terra.

Use the Bootstrap prompt from `PROMPTS.md`.

Bootstrap must:
- build the baseline
- commit on main
- push main

Wait only for this phase to complete.

---

## Phase 2 — Five-agent parallel swarm

After Bootstrap main push succeeds, open five Codex threads/worktrees.

Start all five without waiting between them:

```text
A  agent/a-domain-random   Terra
B  agent/b-renderer        Terra
C  agent/c-editor-shell    Terra
D  agent/d-storage         Luna
E  agent/e-result          Luna recommended
```

Each agent:
- fetches latest origin/main
- branches from the same baseline
- changes only owned files
- tests/builds
- commits
- pushes only its own branch

They do not merge each other.
They do not push main.
They do not need to communicate directly.

Because each remote branch is different, simultaneous pushes are safe.

---

## Phase 3 — Integrator

When all five feature threads are visibly finished, start one Terra Integrator task.

You do NOT need to manually merge the feature branches.

Integrator:
1. fetches all remote branches
2. verifies five required branches
3. creates `integration/swarm-v1`
4. merges all five
5. resolves conflicts
6. wires `main.ts`
7. runs full QA/build/tests
8. adds GitHub Pages workflow
9. merges integration to main
10. pushes main

This is the only feature-combining agent.

---

## Phase 4 — GitHub Pages

After Integrator pushes:

On GitHub:
1. open repository Settings
2. open Pages
3. select GitHub Actions as the deployment source if it is not already selected
4. check Actions workflow result
5. open deployed site
6. perform manual checks from `04_MANUAL_DESIGN_AND_USER_TASKS.md`

---

## What you personally do

Your management loop is only:

```text
1. Start Bootstrap.
2. After it finishes, start A+B+C+D+E at the same time.
3. After all five finish, start Integrator.
4. Enable/check Pages and test the site.
```

You do not give A "your turn", then B "your turn".
The whole middle phase is concurrent.

---

## If one feature agent fails

Do not cancel the others.

Let A–E finish independently.

Then either:
- retry only the failed branch agent, or
- if the branch exists but tests failed, ask that same agent to fix its branch.

Do not start Integrator until all five required remote branches contain completed commits.

---

## If two agents modify the same shared file

This should be rare.

Do not panic or manually copy files around.

Integrator resolves it using:
1. master spec
2. `AGENTS.md`
3. feature ownership
4. smallest compatibility change

---

## Why pushes do not conflict

These are different Git refs:

```text
refs/heads/agent/a-domain-random
refs/heads/agent/b-renderer
refs/heads/agent/c-editor-shell
refs/heads/agent/d-storage
refs/heads/agent/e-result
```

They can be pushed concurrently.

Conflict is only possible when their content is later merged into one branch.

That merge is deliberately centralized in the Integrator task.

---

## Recommended model assignment

Quality-first but still quota-conscious:

```text
Bootstrap   Terra
A           Terra
B           Terra
C           Terra
D           Luna
E           Luna
Integrator  Terra
```

If you want a slightly stronger visual-result pass, E may also use Terra.

Do not use Sol for this experiment unless a Terra task repeatedly fails.

---

## Quota experiment

Record before starting:
- current Codex credit/usage state

Record after:
- Bootstrap
- all five parallel tasks
- Integrator

This gives a useful real measurement of:
- scaffold cost
- parallel feature cost
- integration cost

Do not infer total cost merely from number of agents; current Codex charging is token-based and depends on model and context size.

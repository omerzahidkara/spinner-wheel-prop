# Agent C — Editor UI + App Shell (Terra)

Branch: `agent/c-editor-shell`

## Existing baseline

Bootstrap exists on `origin/main`.

Do NOT assume Agents A, B, D, or E exist.

Build against callbacks/adapters and shared contracts.

## Goal

Own the main page layout plus item creation/editing controls.

## Owned files

```text
src/ui/appShell.ts
src/ui/itemEditor.ts
src/ui/itemList.ts
src/ui/percentageControl.ts
src/styles/base.css
src/styles/layout.css
src/styles/editor.css
```

## App shell

Desktop:
- wheel area
- fixed pointer host
- Spin control
- item/control panel
- summary
- modal root
- result root
- status/error area

Mobile order:
1. wheel
2. Spin
3. assigned/PASS summary
4. Add
5. item list

Must work at 360px width without horizontal overflow.

## Editor

Modal:
- required name
- percentage slider
- numeric percentage
- optional PNG input
- Save
- Cancel

List row:
- derived number
- name
- percentage
- thumbnail if available
- Edit
- Delete

30 items:
- Add disabled with explanation.

## Slider

Conceptual track is always 0–100.

Show:
- current thumb
- current value
- thin passive maximum marker
- visually unreachable region after max

UI receives authoritative max from callback/domain adapter.

Do not independently duplicate percentage business rules.

Numeric input and slider remain synchronized.

## PNG UI

- accept PNG
- preview
- replace/remove
- validate obvious type/size problems
- return Blob/File through callback
- do not persist directly

## Accessibility

- dialog semantics
- focus management
- Escape close
- keyboard usable
- focus-visible styles
- reduced-motion hooks
- comfortable mobile hit targets

## Important boundary

Do not implement:
- wheel geometry
- random
- IndexedDB
- winner overlay/confetti
- authoritative percentage math

## Finish

Suggested commit:

```text
feat: add responsive wheel editor shell
```

Push only `agent/c-editor-shell`.

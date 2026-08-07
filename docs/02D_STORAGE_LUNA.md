# Agent D — IndexedDB Persistence (Luna)

Branch: `agent/d-storage`

## Existing baseline

Bootstrap exists on `origin/main`.

Do NOT depend on any other feature branch.

## Goal

Persist the single current wheel and PNG blobs locally.

## Owned files

```text
src/storage/db.ts
src/storage/wheelRepository.ts
tests/wheelRepository.test.ts
```

## Requirements

Use IndexedDB.

Persist:
- user wheel items
- optional PNG Blob
- insertion metadata needed by shared type

Do NOT persist PASS as an item.

Suggested stores:
- `items`
- `images`
- optional `meta`

Repository API should provide integration-friendly operations for:
- load wheel
- save item
- delete item
- load image
- clear wheel if useful

## Image lifecycle

- stable image key
- replacing image removes stale Blob
- deleting item removes its Blob
- do not use Base64 localStorage for PNGs

## Failure behavior

Storage errors:
- return/reject clearly
- do not crash the page
- allow integration layer to keep session in memory and show an error

## Versioning

Use explicit IndexedDB schema version.

Keep V1 migration logic minimal but not impossible to extend.

## Tests/manual verification

Verify:
- item persists after refresh
- PNG persists
- image replacement cleanup
- deletion cleanup
- 0% item persists
- insertion order remains correct
- PASS is recalculated elsewhere, not stored

## Finish

Suggested commit:

```text
feat: add indexeddb wheel persistence
```

Push only `agent/d-storage`.

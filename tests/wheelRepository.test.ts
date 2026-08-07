import type { WheelItem } from "../src/contracts/types";
import { clearWheel, closeWheelDatabase, deleteItem, loadImage, loadWheel, saveItem } from "../src/storage/wheelRepository";

/** Browser-run verification cases; the bootstrap's test command is TypeScript typecheck. */
export async function runWheelRepositoryTests(): Promise<void> {
  await clearWheel();
  const firstItem: WheelItem = { id: "first", name: "First", percentage: 0, createdAt: 1 };
  const secondItem: WheelItem = { id: "second", name: "Second", percentage: 25, createdAt: 2 };
  const firstImage = new Blob(["first-image"], { type: "image/png" });
  const replacementImage = new Blob(["replacement-image"], { type: "image/png" });

  await saveItem(firstItem, firstImage);
  await saveItem(secondItem);
  let loaded = await loadWheel();
  assert(loaded.items.length === 2, "two user items should load");
  assert(loaded.items[0]?.id === firstItem.id, "insertion order should be stable");
  assert(loaded.items[0]?.percentage === 0, "0% items should persist");
  assert(loaded.items.every((item) => item.name !== "PASS"), "PASS must not be stored as an item");

  const imageKey = loaded.items[0]?.imageKey;
  assert(imageKey !== undefined, "saving an image should persist an image key");
  assert((await loadImage(imageKey))?.size === firstImage.size, "the PNG blob should load");

  await saveItem({ ...firstItem, imageKey: "image:replacement" }, replacementImage);
  assert((await loadImage("image:first")) === undefined, "replacing an image should remove the stale blob");
  assert((await loadImage("image:replacement"))?.size === replacementImage.size, "the replacement blob should load");

  await deleteItem(firstItem.id);
  loaded = await loadWheel();
  assert(loaded.items.length === 1 && loaded.items[0]?.id === secondItem.id, "deletion should remove only the selected item");
  assert((await loadImage("image:replacement")) === undefined, "deletion should remove the item's image blob");

  await clearWheel();
  closeWheelDatabase();
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

import type { PersistedWheel, WheelItem } from "../contracts/types";
import {
  closeWheelDatabase,
  IMAGE_STORE_NAME,
  ITEM_ORDER_KEY,
  ITEM_STORE_NAME,
  META_STORE_NAME,
  openWheelDatabase,
} from "./db";

interface ImageRecord {
  key: string;
  blob: Blob;
}

interface ItemOrderRecord {
  key: string;
  itemIds: string[];
}

type StoredWheelItem = WheelItem;

const stableImageKey = (itemId: string): string => `image:${itemId}`;

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted."));
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed."));
  });
}

function assertPersistableItem(item: WheelItem): void {
  if (!item || typeof item !== "object") {
    throw new TypeError("A wheel item is required.");
  }
  if (typeof item.id !== "string" || item.id.trim().length === 0) {
    throw new TypeError("A wheel item must have a non-empty id.");
  }
  if (typeof item.name !== "string" || item.name.trim().length === 0) {
    throw new TypeError("A wheel item must have a non-empty name.");
  }
  if (!Number.isInteger(item.percentage) || item.percentage < 0 || item.percentage > 100) {
    throw new TypeError("A wheel item percentage must be an integer from 0 to 100.");
  }
  if (!Number.isFinite(item.createdAt)) {
    throw new TypeError("A wheel item must have a finite createdAt timestamp.");
  }
}

function isImageBlob(value: Blob | undefined): value is Blob {
  return value !== undefined && typeof value === "object" && typeof value.size === "number";
}

function getOrderedItems(items: StoredWheelItem[], orderRecord: ItemOrderRecord | undefined): WheelItem[] {
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const orderedItems: WheelItem[] = [];
  const orderedIds = Array.isArray(orderRecord?.itemIds) ? orderRecord.itemIds : [];

  for (const itemId of orderedIds) {
    const item = itemsById.get(itemId);
    if (item) {
      orderedItems.push(item);
      itemsById.delete(itemId);
    }
  }

  const remainingItems = [...itemsById.values()];
  remainingItems.sort((left, right) => {
    const createdAtDifference = left.createdAt - right.createdAt;
    return createdAtDifference || left.id.localeCompare(right.id);
  });

  return [...orderedItems, ...remainingItems];
}

function readOrder(transaction: IDBTransaction): IDBRequest<ItemOrderRecord | undefined> {
  return transaction.objectStore(META_STORE_NAME).get(ITEM_ORDER_KEY) as IDBRequest<ItemOrderRecord | undefined>;
}

function writeOrder(store: IDBObjectStore, itemIds: string[]): void {
  const record: ItemOrderRecord = { key: ITEM_ORDER_KEY, itemIds };
  store.put(record);
}

/** Loads the one current wheel. PASS is derived by the domain and is never returned here. */
export async function loadWheel(): Promise<PersistedWheel> {
  const database = await openWheelDatabase();
  const transaction = database.transaction([ITEM_STORE_NAME, META_STORE_NAME], "readonly");
  const itemsRequest = transaction.objectStore(ITEM_STORE_NAME).getAll() as IDBRequest<StoredWheelItem[]>;
  const orderRequest = readOrder(transaction);
  const completion = transactionComplete(transaction);
  const [items, orderRecord] = await Promise.all([requestResult(itemsRequest), requestResult(orderRequest)]);
  await completion;

  return { items: getOrderedItems(items, orderRecord) };
}

/** Saves or replaces an item and, when supplied, its PNG blob. */
export async function saveItem(item: WheelItem, imageBlob?: Blob): Promise<void> {
  assertPersistableItem(item);
  if (imageBlob !== undefined && !isImageBlob(imageBlob)) {
    throw new TypeError("The optional image must be a Blob.");
  }

  const database = await openWheelDatabase();
  const transaction = database.transaction([ITEM_STORE_NAME, IMAGE_STORE_NAME, META_STORE_NAME], "readwrite");
  const itemStore = transaction.objectStore(ITEM_STORE_NAME);
  const imageStore = transaction.objectStore(IMAGE_STORE_NAME);
  const metaStore = transaction.objectStore(META_STORE_NAME);
  const existingRequest = itemStore.get(item.id) as IDBRequest<StoredWheelItem | undefined>;
  const orderRequest = readOrder(transaction);

  const writesFinished = new Promise<void>((resolve, reject) => {
    let existingItem: StoredWheelItem | undefined;
    let existingReady = false;
    let orderRecord: ItemOrderRecord | undefined;
    let orderReady = false;
    let writesStarted = false;

    const fail = (error: unknown): void => {
      if (!writesStarted) {
        reject(error);
      }
    };

    const startWrites = (): void => {
      if (!existingReady || !orderReady || writesStarted) {
        return;
      }
      writesStarted = true;

      const imageKey = imageBlob ? item.imageKey ?? stableImageKey(item.id) : item.imageKey;
      const nextItem: StoredWheelItem = { ...item };

      if (imageBlob) {
        nextItem.imageKey = imageKey;
      } else if (existingItem && existingItem.imageKey === imageKey) {
        nextItem.imageKey = existingItem.imageKey;
      } else {
        delete nextItem.imageKey;
      }

      if (existingItem?.imageKey && existingItem.imageKey !== nextItem.imageKey) {
        imageStore.delete(existingItem.imageKey);
      }
      if (imageBlob && nextItem.imageKey) {
        imageStore.put({ key: nextItem.imageKey, blob: imageBlob } satisfies ImageRecord);
      }

      itemStore.put(nextItem);
      const itemIds = Array.isArray(orderRecord?.itemIds) ? [...orderRecord.itemIds] : [];
      if (!itemIds.includes(nextItem.id)) {
        itemIds.push(nextItem.id);
      }
      writeOrder(metaStore, itemIds);
      resolve();
    };

    existingRequest.onsuccess = () => {
      existingItem = existingRequest.result;
      existingReady = true;
      startWrites();
    };
    existingRequest.onerror = () => fail(existingRequest.error ?? new Error("Unable to read the existing wheel item."));
    orderRequest.onsuccess = () => {
      orderRecord = orderRequest.result;
      orderReady = true;
      startWrites();
    };
    orderRequest.onerror = () => fail(orderRequest.error ?? new Error("Unable to read wheel item order."));
  });

  await Promise.all([writesFinished, transactionComplete(transaction)]);
}

/** Deletes an item and any image blob owned by it. */
export async function deleteItem(itemId: string): Promise<void> {
  if (typeof itemId !== "string" || itemId.trim().length === 0) {
    throw new TypeError("A non-empty item id is required.");
  }

  const database = await openWheelDatabase();
  const transaction = database.transaction([ITEM_STORE_NAME, IMAGE_STORE_NAME, META_STORE_NAME], "readwrite");
  const itemStore = transaction.objectStore(ITEM_STORE_NAME);
  const imageStore = transaction.objectStore(IMAGE_STORE_NAME);
  const metaStore = transaction.objectStore(META_STORE_NAME);
  const existingRequest = itemStore.get(itemId) as IDBRequest<StoredWheelItem | undefined>;
  const orderRequest = readOrder(transaction);

  const writesFinished = new Promise<void>((resolve, reject) => {
    let existingItem: StoredWheelItem | undefined;
    let existingReady = false;
    let orderRecord: ItemOrderRecord | undefined;
    let orderReady = false;
    let writesStarted = false;

    const fail = (error: unknown): void => {
      if (!writesStarted) {
        reject(error);
      }
    };

    const startWrites = (): void => {
      if (!existingReady || !orderReady || writesStarted) {
        return;
      }
      writesStarted = true;
      itemStore.delete(itemId);
      imageStore.delete(stableImageKey(itemId));
      if (existingItem?.imageKey) {
        imageStore.delete(existingItem.imageKey);
      }

      const itemIds = (orderRecord?.itemIds ?? []).filter((storedItemId) => storedItemId !== itemId);
      writeOrder(metaStore, itemIds);
      resolve();
    };

    existingRequest.onsuccess = () => {
      existingItem = existingRequest.result;
      existingReady = true;
      startWrites();
    };
    existingRequest.onerror = () => fail(existingRequest.error ?? new Error("Unable to read the wheel item to delete."));
    orderRequest.onsuccess = () => {
      orderRecord = orderRequest.result;
      orderReady = true;
      startWrites();
    };
    orderRequest.onerror = () => fail(orderRequest.error ?? new Error("Unable to read wheel item order."));
  });

  await Promise.all([writesFinished, transactionComplete(transaction)]);
}

/** Returns a stored image blob, or undefined when the key is not present. */
export async function loadImage(imageKey: string): Promise<Blob | undefined> {
  if (typeof imageKey !== "string" || imageKey.trim().length === 0) {
    throw new TypeError("A non-empty image key is required.");
  }

  const database = await openWheelDatabase();
  const transaction = database.transaction(IMAGE_STORE_NAME, "readonly");
  const request = transaction.objectStore(IMAGE_STORE_NAME).get(imageKey) as IDBRequest<ImageRecord | undefined>;
  const completion = transactionComplete(transaction);
  const imageRecord = await requestResult(request);
  await completion;
  return imageRecord?.blob;
}

/** Clears the current wheel and all locally stored images. */
export async function clearWheel(): Promise<void> {
  const database = await openWheelDatabase();
  const transaction = database.transaction([ITEM_STORE_NAME, IMAGE_STORE_NAME, META_STORE_NAME], "readwrite");
  transaction.objectStore(ITEM_STORE_NAME).clear();
  transaction.objectStore(IMAGE_STORE_NAME).clear();
  writeOrder(transaction.objectStore(META_STORE_NAME), []);
  await transactionComplete(transaction);
}

export { closeWheelDatabase };

export const wheelRepository = { loadWheel, saveItem, deleteItem, loadImage, clearWheel };
export default wheelRepository;

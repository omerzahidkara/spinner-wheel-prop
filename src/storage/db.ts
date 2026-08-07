const DATABASE_NAME = "spinner-wheel-prop";
const DATABASE_VERSION = 1;

export const WHEEL_DB_NAME = DATABASE_NAME;
export const WHEEL_DB_VERSION = DATABASE_VERSION;
export const ITEM_STORE_NAME = "items";
export const IMAGE_STORE_NAME = "images";
export const META_STORE_NAME = "meta";
export const ITEM_ORDER_KEY = "item-order";

let databasePromise: Promise<IDBDatabase> | undefined;

/** Opens the one application database and creates the V1 stores when needed. */
export function openWheelDatabase(): Promise<IDBDatabase> {
  if (databasePromise) {
    return databasePromise;
  }

  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available in this browser."));
  }

  databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(ITEM_STORE_NAME)) {
        const items = database.createObjectStore(ITEM_STORE_NAME, { keyPath: "id" });
        items.createIndex("createdAt", "createdAt", { unique: false });
      }

      if (!database.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        database.createObjectStore(IMAGE_STORE_NAME, { keyPath: "key" });
      }

      if (!database.objectStoreNames.contains(META_STORE_NAME)) {
        database.createObjectStore(META_STORE_NAME, { keyPath: "key" });
      }
    };

    request.onblocked = () => {
      reject(new Error("IndexedDB is blocked by another open connection."));
    };
    request.onerror = () => {
      reject(request.error ?? new Error("Unable to open IndexedDB."));
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
  }).catch((error: unknown) => {
    databasePromise = undefined;
    throw error;
  });

  return databasePromise;
}

/** Closes the shared connection, primarily for test isolation and teardown. */
export function closeWheelDatabase(): void {
  const currentDatabasePromise = databasePromise;
  databasePromise = undefined;

  if (currentDatabasePromise) {
    void currentDatabasePromise.then((database) => database.close()).catch(() => undefined);
  }
}

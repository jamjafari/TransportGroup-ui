// ✅ پایگاه داده‌ی آفلاین اپ راننده (IndexedDB) با سه صف: نقاط GPS، سوخت‌گیری و بارنامه.
// اگر مرورگر پشتیبانی نکند، عملیات بی‌صدا null/خالی برمی‌گردد. توکن یا متن پیامک این‌جا نگه داشته نمی‌شود.
const DB_NAME = 'batoro-driver';
const DB_VERSION = 3;

export const STORES = {
  gps: { name: 'gps', keyPath: 'clientPointId' },
  fuel: { name: 'fuel', keyPath: 'clientRequestId' },
  waybills: { name: 'waybills', keyPath: 'clientRequestId' },
};

const hasIndexedDb = typeof indexedDB !== 'undefined';
let dbPromise = null;

const openDb = () => {
  if (!hasIndexedDb) return Promise.resolve(null);
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        Object.values(STORES).forEach(({ name, keyPath }) => {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath });
        });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    });
  }
  return dbPromise;
};

export const withStore = async (storeName, mode, action) => {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    let request = null;
    try {
      const transaction = db.transaction(storeName, mode);
      request = action(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request ? request.result : null);
      transaction.onerror = () => resolve(null);
      transaction.onabort = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
};

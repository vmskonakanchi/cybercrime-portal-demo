const DB_NAME = 'cybercrime-portal-demo';
const DB_VERSION = 1;

let dbPromise;

function openDatabase() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('sessions')) {
        db.createObjectStore('sessions', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('evidence')) {
        const evidence = db.createObjectStore('evidence', { keyPath: 'id' });
        evidence.createIndex('sessionId', 'sessionId', { unique: false });
      }
      if (!db.objectStoreNames.contains('complaints')) {
        db.createObjectStore('complaints', { keyPath: 'acknowledgementId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function runTransaction(storeName, mode, work) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const request = work(store);
        tx.oncomplete = () => resolve(request ? request.result : undefined);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('Transaction aborted.'));
      })
  );
}

export function dbPut(storeName, value) {
  return runTransaction(storeName, 'readwrite', (store) => store.put(value));
}

export function dbGet(storeName, key) {
  return runTransaction(storeName, 'readonly', (store) => store.get(key));
}

export function dbGetAll(storeName) {
  return runTransaction(storeName, 'readonly', (store) => store.getAll());
}

export function dbGetByIndex(storeName, indexName, value) {
  return runTransaction(storeName, 'readonly', (store) =>
    store.index(indexName).getAll(value)
  );
}

export function dbDelete(storeName, key) {
  return runTransaction(storeName, 'readwrite', (store) => store.delete(key));
}

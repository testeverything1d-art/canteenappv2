/* ============================================================
   db.js — IndexedDB Database Layer
   This is the FIRST script required for the entire web app.
   ============================================================ */

const DB_NAME = "canteen_app_db";
const DB_VERSION = 1;

let db = null;

/* ------------------------------------------------------------
   Open / Create Database
------------------------------------------------------------ */
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error("Database failed to open");
            reject("Failed to open DB");
        };

        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (e) => {
            db = e.target.result;

            /* -------------------------
               Users Table
               ------------------------- */
            if (!db.objectStoreNames.contains("users")) {
                const store = db.createObjectStore("users", {
                    keyPath: "userId"
                });
                store.createIndex("role", "role", { unique: false });
            }

            /* -------------------------
               Students Table
               ------------------------- */
            if (!db.objectStoreNames.contains("students")) {
                const store = db.createObjectStore("students", {
                    keyPath: "studentId"
                });
                store.createIndex("name", "name", { unique: false });
                store.createIndex("standard", "standard", { unique: false });
            }

            /* -------------------------
               Claims Table
               ------------------------- */
            if (!db.objectStoreNames.contains("claims")) {
                const store = db.createObjectStore("claims", {
                    keyPath: "claimId",
                    autoIncrement: true
                });
                store.createIndex("studentId", "studentId", { unique: false });
                store.createIndex("date", "date", { unique: false });
            }

            /* -------------------------
               Settings Table
               ------------------------- */
            if (!db.objectStoreNames.contains("settings")) {
                db.createObjectStore("settings", {
                    keyPath: "key"
                });
            }
        };
    });
}

/* ------------------------------------------------------------
   Helper: Get object store
------------------------------------------------------------ */
function getStore(storeName, mode = "readonly") {
    return db.transaction([storeName], mode).objectStore(storeName);
}

/* ------------------------------------------------------------
   CRUD — Add Item
------------------------------------------------------------ */
function dbAdd(storeName, data) {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, "readwrite");
        const request = store.add(data);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

/* ------------------------------------------------------------
   CRUD — Put (Add or Update)
------------------------------------------------------------ */
function dbPut(storeName, data) {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, "readwrite");
        const request = store.put(data);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

/* ------------------------------------------------------------
   CRUD — Get One by Key
------------------------------------------------------------ */
function dbGet(storeName, key) {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName);
        const request = store.get(key);

        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
    });
}

/* ------------------------------------------------------------
   CRUD — Get All Items
------------------------------------------------------------ */
function dbGetAll(storeName) {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
    });
}

/* ------------------------------------------------------------
   CRUD — Delete By Key
------------------------------------------------------------ */
function dbDelete(storeName, key) {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, "readwrite");
        const request = store.delete(key);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

/* ------------------------------------------------------------
   Utility — Clear Table
------------------------------------------------------------ */
function dbClear(storeName) {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, "readwrite");
        const request = store.clear();

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

/* ------------------------------------------------------------
   Initialize DB on script load
------------------------------------------------------------ */
openDatabase().then(() => {
    console.log("IndexedDB Ready.");
}).catch((err) => {
    console.error("IndexedDB Error:", err);
});

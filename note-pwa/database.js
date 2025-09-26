const DB_NAME = 'NotePWA-DB';
const DB_VERSION = 1;
const STORE_NAME = 'notes';
let db;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = (event) => {
            console.error('Database error:', event.target.errorCode);
            reject('Database error');
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            console.log('Database opened successfully');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                objectStore.createIndex('title', 'title', { unique: false });
                objectStore.createIndex('content', 'content', { unique: false });
                objectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
            }
        };
    });
}

function getStore() {
    if (!db) {
        throw new Error("Database not initialized. Call initDB first.");
    }
    return db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME);
}

async function saveNote(note) {
    return new Promise((resolve, reject) => {
        const store = getStore();
        note.updatedAt = new Date().getTime(); // Update timestamp on every save
        const request = note.id ? store.put(note) : store.add(note);
        
        request.onsuccess = (event) => resolve(event.target.result);
        request.onerror = (event) => reject('Error saving note:', event.target.errorCode);
    });
}

async function getAllNotes() {
    return new Promise((resolve, reject) => {
        const store = getStore();
        const request = store.getAll();

        request.onsuccess = () => {
            // Sort by most recently updated
            const sortedNotes = request.result.sort((a, b) => b.updatedAt - a.updatedAt);
            resolve(sortedNotes);
        };
        request.onerror = (event) => reject('Error fetching notes:', event.target.errorCode);
    });
}

async function deleteNoteById(id) {
    return new Promise((resolve, reject) => {
        const store = getStore();
        const request = store.delete(id);
        
        request.onsuccess = () => resolve();
        request.onerror = (event) => reject('Error deleting note:', event.target.errorCode);
    });
}
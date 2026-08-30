// IndexedDB Database Setup for Offline-First Ebanja Ledger
const DB_NAME = 'EbanjaLedgerDB';
const DB_VERSION = 1;

const dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Items store (inventory)
        if (!db.objectStoreNames.contains('items')) {
            const itemsStore = db.createObjectStore('items', { keyPath: 'id', autoIncrement: true });
            itemsStore.createIndex('name', 'name', { unique: false });
            itemsStore.createIndex('quantity', 'quantity', { unique: false });
        }

        // Sales store
        if (!db.objectStoreNames.contains('sales')) {
            const salesStore = db.createObjectStore('sales', { keyPath: 'id', autoIncrement: true });
            salesStore.createIndex('date', 'date', { unique: false });
            salesStore.createIndex('itemId', 'itemId', { unique: false });
            salesStore.createIndex('isCredit', 'isCredit', { unique: false });
        }

        // Credits store (outstanding debts)
        if (!db.objectStoreNames.contains('credits')) {
            const creditsStore = db.createObjectStore('credits', { keyPath: 'id', autoIncrement: true });
            creditsStore.createIndex('customerName', 'customerName', { unique: false });
            creditsStore.createIndex('phone', 'phone', { unique: false });
            creditsStore.createIndex('status', 'status', { unique: false });
            creditsStore.createIndex('date', 'date', { unique: false });
        }

        // Customers store
        if (!db.objectStoreNames.contains('customers')) {
            const customersStore = db.createObjectStore('customers', { keyPath: 'id', autoIncrement: true });
            customersStore.createIndex('phone', 'phone', { unique: false });
            customersStore.createIndex('name', 'name', { unique: false });
        }
    };
});

// Database Operations Helper Functions
const db = {
    // Add item to inventory
    addItem: async (item) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('items', 'readwrite');
            const store = tx.objectStore('items');
            const request = store.add(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Get all items
    getAllItems: async () => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('items', 'readonly');
            const store = tx.objectStore('items');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Update item quantity
    updateItem: async (item) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('items', 'readwrite');
            const store = tx.objectStore('items');
            const request = store.put(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Delete item
    deleteItem: async (id) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('items', 'readwrite');
            const store = tx.objectStore('items');
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    // Record a sale
    addSale: async (sale) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('sales', 'readwrite');
            const store = tx.objectStore('sales');
            const request = store.add(sale);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Get all sales
    getAllSales: async () => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('sales', 'readonly');
            const store = tx.objectStore('sales');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Add credit record
    addCredit: async (credit) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('credits', 'readwrite');
            const store = tx.objectStore('credits');
            const request = store.add(credit);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Get all outstanding credits
    getAllCredits: async () => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('credits', 'readonly');
            const store = tx.objectStore('credits');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Update credit status
    updateCredit: async (credit) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('credits', 'readwrite');
            const store = tx.objectStore('credits');
            const request = store.put(credit);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Delete credit record
    deleteCredit: async (id) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('credits', 'readwrite');
            const store = tx.objectStore('credits');
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    // Add customer
    addCustomer: async (customer) => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('customers', 'readwrite');
            const store = tx.objectStore('customers');
            const request = store.add(customer);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    // Get all customers
    getAllCustomers: async () => {
        const database = await dbPromise;
        return new Promise((resolve, reject) => {
            const tx = database.transaction('customers', 'readonly');
            const store = tx.objectStore('customers');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
};

// Sync utility for when connection is restored
const syncUtils = {
    // Check if online
    isOnline: () => navigator.onLine,

    // Queue actions for later sync (for future enhancement)
    pendingSyncActions: [],

    queueAction: async (actionType, data) => {
        if (!syncUtils.isOnline()) {
            syncUtils.pendingSyncActions.push({ type: actionType, data, timestamp: Date.now() });
            console.log('Action queued for sync:', actionType);
            // Store in localStorage for persistence
            const stored = JSON.parse(localStorage.getItem('pendingSync') || '[]');
            stored.push({ type: actionType, data, timestamp: Date.now() });
            localStorage.setItem('pendingSync', JSON.stringify(stored));
        }
    },

    // Process queued actions when back online
    processQueuedActions: async () => {
        const stored = JSON.parse(localStorage.getItem('pendingSync') || '[]');
        for (const action of stored) {
            try {
                // Process based on action type
                console.log('Processing queued action:', action.type);
                // Implementation depends on specific action types
            } catch (error) {
                console.error('Failed to process queued action:', error);
            }
        }
        localStorage.removeItem('pendingSync');
        syncUtils.pendingSyncActions = [];
    }
};

// Listen for online/offline events
window.addEventListener('online', () => {
    console.log('Back online! Processing queued actions...');
    syncUtils.processQueuedActions();
});

window.addEventListener('offline', () => {
    console.log('Going offline. Changes will be queued.');
});

export { db, syncUtils, dbPromise };

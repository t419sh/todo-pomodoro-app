import type {
  AppPreferences,
  Category,
  DatabaseBackup,
  DatabaseSnapshot,
  FocusSession,
  Task,
} from '../types/todo';
import { createSeedData, DEFAULT_PREFERENCES } from './seedData';

const DB_NAME = 'raval_db';
const DB_VERSION = 1;

const STORES = {
  CATEGORIES: 'categories',
  TASKS: 'tasks',
  FOCUS_SESSIONS: 'focusSessions',
  PREFERENCES: 'preferences',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORES.CATEGORIES)) {
        const categoryStore = db.createObjectStore(STORES.CATEGORIES, { keyPath: 'id' });
        categoryStore.createIndex('order', 'order', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.TASKS)) {
        const taskStore = db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
        taskStore.createIndex('categoryId', 'categoryId', { unique: false });
        taskStore.createIndex('status', 'status', { unique: false });
        taskStore.createIndex('dueDate', 'dueDate', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.FOCUS_SESSIONS)) {
        const sessionStore = db.createObjectStore(STORES.FOCUS_SESSIONS, { keyPath: 'id' });
        sessionStore.createIndex('taskId', 'taskId', { unique: false });
        sessionStore.createIndex('categoryId', 'categoryId', { unique: false });
        sessionStore.createIndex('endedAt', 'endedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.PREFERENCES)) {
        db.createObjectStore(STORES.PREFERENCES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
}

function getAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

function putInStore<T>(db: IDBDatabase, storeName: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function deleteFromStore(db: IDBDatabase, storeName: string, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function writeSnapshot(db: IDBDatabase, snapshot: DatabaseSnapshot): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      [STORES.CATEGORIES, STORES.TASKS, STORES.FOCUS_SESSIONS, STORES.PREFERENCES],
      'readwrite',
    );

    const catStore = tx.objectStore(STORES.CATEGORIES);
    const taskStore = tx.objectStore(STORES.TASKS);
    const sessionStore = tx.objectStore(STORES.FOCUS_SESSIONS);
    const prefStore = tx.objectStore(STORES.PREFERENCES);

    catStore.clear();
    taskStore.clear();
    sessionStore.clear();
    prefStore.clear();

    for (const c of snapshot.categories) catStore.put(c);
    for (const t of snapshot.tasks) taskStore.put(t);
    for (const s of snapshot.focusSessions) sessionStore.put(s);
    prefStore.put(snapshot.preferences);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function initAndLoadDb(): Promise<DatabaseSnapshot> {
  const db = await openDatabase();
  const [categories, tasks, focusSessions, prefsList] = await Promise.all([
    getAllFromStore<Category>(db, STORES.CATEGORIES),
    getAllFromStore<Task>(db, STORES.TASKS),
    getAllFromStore<FocusSession>(db, STORES.FOCUS_SESSIONS),
    getAllFromStore<AppPreferences>(db, STORES.PREFERENCES),
  ]);

  const existingPrefs = prefsList.find((p) => p.id === 'user_prefs');

  if (!existingPrefs) {
    const seed = createSeedData();
    await writeSnapshot(db, seed);
    return seed;
  }

  return {
    categories: [...categories].sort((a, b) => a.order - b.order),
    tasks,
    focusSessions,
    preferences: { ...DEFAULT_PREFERENCES, ...existingPrefs },
  };
}

export async function saveCategory(category: Category): Promise<void> {
  const db = await openDatabase();
  await putInStore(db, STORES.CATEGORIES, category);
}

export async function removeCategoryAndUnassignTasks(categoryId: string): Promise<void> {
  const db = await openDatabase();
  const tasks = await getAllFromStore<Task>(db, STORES.TASKS);

  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORES.CATEGORIES, STORES.TASKS], 'readwrite');
    tx.objectStore(STORES.CATEGORIES).delete(categoryId);
    const taskStore = tx.objectStore(STORES.TASKS);
    const now = Date.now();
    for (const task of tasks) {
      if (task.categoryId === categoryId) {
        taskStore.put({ ...task, categoryId: null, updatedAt: now });
      }
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveTask(task: Task): Promise<void> {
  const db = await openDatabase();
  await putInStore(db, STORES.TASKS, task);
}

export async function removeTask(taskId: string): Promise<void> {
  const db = await openDatabase();
  await deleteFromStore(db, STORES.TASKS, taskId);
}

export async function saveFocusSession(session: FocusSession): Promise<void> {
  const db = await openDatabase();
  await putInStore(db, STORES.FOCUS_SESSIONS, session);
}

export async function savePreferences(preferences: AppPreferences): Promise<void> {
  const db = await openDatabase();
  await putInStore(db, STORES.PREFERENCES, preferences);
}

export async function exportDatabaseBackup(): Promise<DatabaseBackup> {
  const snapshot = await initAndLoadDb();
  return {
    schemaVersion: DB_VERSION,
    exportedAt: Date.now(),
    ...snapshot,
  };
}

export async function importDatabaseBackup(raw: unknown): Promise<DatabaseSnapshot> {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid backup payload');
  }
  const candidate = raw as Partial<DatabaseBackup>;
  if (
    !Array.isArray(candidate.categories) ||
    !Array.isArray(candidate.tasks) ||
    !Array.isArray(candidate.focusSessions)
  ) {
    throw new Error('Backup missing required data collections');
  }

  const snapshot: DatabaseSnapshot = {
    categories: candidate.categories,
    tasks: candidate.tasks,
    focusSessions: candidate.focusSessions,
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(candidate.preferences ?? {}),
      id: 'user_prefs',
      seeded: true,
    },
  };

  const db = await openDatabase();
  await writeSnapshot(db, snapshot);
  return snapshot;
}

export async function resetToEmptyWorkspace(currentPrefs: AppPreferences): Promise<DatabaseSnapshot> {
  const emptySnapshot: DatabaseSnapshot = {
    categories: [],
    tasks: [],
    focusSessions: [],
    preferences: { ...currentPrefs, id: 'user_prefs', seeded: true },
  };
  const db = await openDatabase();
  await writeSnapshot(db, emptySnapshot);
  return emptySnapshot;
}

export async function reseedSampleWorkspace(currentPrefs: AppPreferences): Promise<DatabaseSnapshot> {
  const seed = createSeedData();
  const snapshot: DatabaseSnapshot = {
    ...seed,
    preferences: { ...currentPrefs, id: 'user_prefs', seeded: true },
  };
  const db = await openDatabase();
  await writeSnapshot(db, snapshot);
  return snapshot;
}

import type { AppData } from '../../types';
import { EMPTY_DATA } from '../../data/defaults';

/**
 * 本地持久化。
 *
 * 主数据放 IndexedDB（容量大、可存结构化对象，未来句子变多也不会撑爆 5MB 的
 * LocalStorage），简单设置放 LocalStorage（同步读取，首屏不闪烁）。
 * 整个应用状态以一个版本化快照的形式写入，保证「添加单词 + 标记场景 + 写历史」
 * 这类多表操作不会出现半写状态。
 *
 * 浏览器不支持 IndexedDB（例如部分隐私模式）时自动降级到 LocalStorage，
 * 保证核心链路依然可用。
 */
const DB_NAME = 'my-english-space';
const DB_VERSION = 1;
const STORE = 'kv';
const STATE_KEY = 'app-state';
const FALLBACK_KEY = 'mes.backup.v1';

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDB(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });

  return dbPromise;
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, value: unknown): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function normalize(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Partial<AppData>;
  if (!data.words || typeof data.words !== 'object') return null;
  if (!Array.isArray(data.userSentences)) return null;
  return {
    ...EMPTY_DATA,
    ...data,
    version: 1,
    settings: { ...EMPTY_DATA.settings, ...(data.settings ?? {}) },
    words: data.words,
    userSentences: data.userSentences,
    userScenes: data.userScenes ?? [],
    edits: data.edits ?? {},
    favoriteSentences: data.favoriteSentences ?? [],
    expressions: data.expressions ?? [],
    sentenceStates: data.sentenceStates ?? {},
    reviewLog: data.reviewLog ?? [],
    history: data.history ?? [],
  };
}

export async function loadAppData(): Promise<AppData | null> {
  const fromIdb = await idbGet<unknown>(STATE_KEY);
  const normalized = normalize(fromIdb);
  if (normalized) return normalized;

  // 兼容降级路径：IndexedDB 不可用时读 LocalStorage
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch {
    /* ignore */
  }
  return null;
}

let pending: number | null = null;
let queued: AppData | null = null;

/** 带防抖的保存：连续操作（例如快速标记多个单词）只写一次。 */
export function saveAppData(data: AppData): void {
  queued = data;
  if (pending !== null) window.clearTimeout(pending);
  pending = window.setTimeout(() => {
    pending = null;
    void flushSave();
  }, 250);
}

export async function flushSave(): Promise<void> {
  if (!queued) return;
  const snapshot = queued;
  queued = null;
  const ok = await idbSet(STATE_KEY, snapshot);
  try {
    // 无论 IDB 是否成功都写一份轻量兜底，防止清理浏览器存储后数据全丢
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(snapshot));
  } catch {
    /* 超出配额时忽略，IDB 仍是权威副本 */
  }
  if (!ok && import.meta.env.DEV) {
    console.warn('[storage] IndexedDB 写入失败，已降级到 LocalStorage');
  }
}

export async function clearStoredData(): Promise<void> {
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(STATE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  try {
    localStorage.removeItem(FALLBACK_KEY);
  } catch {
    /* ignore */
  }
}

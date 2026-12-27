import { V1_ENTITIES } from '../utils/backup.js';

export function makeUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function emptyDataset() {
  const data = {};
  for (const entity of V1_ENTITIES) {
    data[entity] = [];
  }
  return data;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota error ignored safely
  }
}

export const SESSION_KEY = 'bench:session';
export const DEMO_MODE_KEY = 'bench:demo-mode';
export const DEMO_DATA_KEY = 'bench:demo-data';

export function dataKey(userId) {
  return `bench:data:${userId}`;
}

export function queueKey(userId) {
  return `bench:queue:${userId}`;
}

export function loadSession() {
  return readJson(SESSION_KEY, null);
}

export function saveSession(session) {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  writeJson(SESSION_KEY, session);
}

export function loadIsDemoMode() {
  return localStorage.getItem(DEMO_MODE_KEY) === 'true';
}

export function saveIsDemoMode(flag) {
  if (flag) {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
  } else {
    localStorage.removeItem(DEMO_MODE_KEY);
  }
}

export function loadDataset(storageKey) {
  const loaded = readJson(storageKey, null);
  if (!loaded || typeof loaded !== 'object') return emptyDataset();
  const normalized = emptyDataset();
  for (const entity of V1_ENTITIES) {
    normalized[entity] = Array.isArray(loaded[entity]) ? loaded[entity] : [];
  }
  return normalized;
}

export function saveDataset(storageKey, dataset) {
  writeJson(storageKey, dataset);
}

export function loadQueue(userId) {
  if (!userId) return [];
  const q = readJson(queueKey(userId), []);
  return Array.isArray(q) ? q : [];
}

export function saveQueue(userId, queue) {
  if (!userId) return;
  writeJson(queueKey(userId), queue);
}

/**
 * Compact duplicate queued ops targeting the same entity:clientId,
 * keeping the latest clientUpdatedAt edit (LWW).
 */
export function compactQueue(queue) {
  const byKey = new Map();
  for (const op of queue) {
    const key = `${op.entity}:${op.clientId}`;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, op);
      continue;
    }
    const prevTime = new Date(prev.clientUpdatedAt || 0).getTime();
    const curTime = new Date(op.clientUpdatedAt || 0).getTime();
    if (curTime > prevTime || (curTime === prevTime && op.action === 'delete')) {
      byKey.set(key, op);
    }
  }
  return Array.from(byKey.values());
}

/**
 * Merge server records with local state while strictly protecting any record
 * that still has a pending queued operation.
 */
export function mergeServerSnapshot(localData, serverData, pendingQueue) {
  const pendingKeys = new Set(pendingQueue.map((op) => `${op.entity}:${op.clientId}`));
  const merged = emptyDataset();

  for (const entity of V1_ENTITIES) {
    const localRows = Array.isArray(localData[entity]) ? localData[entity] : [];
    const serverRows = Array.isArray(serverData[entity]) ? serverData[entity] : [];
    const map = new Map();

    // Start with server canonical records (unless locally pending)
    for (const row of serverRows) {
      const key = `${entity}:${row.clientId}`;
      if (pendingKeys.has(key)) continue;
      map.set(row.clientId, row);
    }

    // Keep any local records that still have pending edits/creates/deletes
    for (const row of localRows) {
      const key = `${entity}:${row.clientId}`;
      if (pendingKeys.has(key)) {
        map.set(row.clientId, row);
      }
    }

    merged[entity] = Array.from(map.values());
  }

  return merged;
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';
import { buildBmsceSem3Seed } from '../data/bmsceSem3.js';
import { buildDemoSeed } from '../data/demoSeed.js';
import { getTodayIST } from '../utils/istDate.js';
import { V1_ENTITIES } from '../utils/backup.js';
import {
  DEMO_DATA_KEY,
  compactQueue,
  dataKey,
  emptyDataset,
  loadDataset,
  loadQueue,
  makeUuid,
  mergeServerSnapshot,
  saveDataset,
  saveQueue,
} from '../sync/storage.js';

const AppDataContext = createContext(null);

const DEFAULT_SETTINGS = {
  clientId: 'default-settings',
  mode: 'exam',
  monthlyBudgetPaise: 500000,
  attendanceEnabled: false,
  attendanceThreshold: 85,
  theme: 'dark',
  activeSemester: 3,
  ieeeWeeklyHourCap: 4,
  lastNightlyResetDate: null,
};

export function AppDataProvider({ children }) {
  const { user, token, isDemoMode, authExpired, markAuthExpired } = useAuth();
  const userId = user?.id || null;

  const [data, setData] = useState(() => emptyDataset());
  const [queue, setQueue] = useState([]);
  const [syncState, setSyncState] = useState('idle'); // idle | syncing | synced | error | paused_auth
  const [lastSyncError, setLastSyncError] = useState(null);
  const [todayIST, setTodayIST] = useState(() => getTodayIST());
  const [hydrated, setHydrated] = useState(false);

  const syncingRef = useRef(false);
  const queueRef = useRef([]);
  const dataRef = useRef(data);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Keep "today" accurate across midnight IST without requiring a manual refresh
  useEffect(() => {
    const interval = setInterval(() => {
      const next = getTodayIST();
      setTodayIST((prev) => (prev === next ? prev : next));
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Load local data & queue whenever auth/mode changes
  useEffect(() => {
    if (isDemoMode) {
      let existing = loadDataset(DEMO_DATA_KEY);
      if (existing.subjects.length === 0 || (existing.dsaProgress || []).length === 0) {
        existing = buildDemoSeed();
        saveDataset(DEMO_DATA_KEY, existing);
      }
      setData(existing);
      setQueue([]);
      setSyncState('idle');
      setLastSyncError(null);
      setHydrated(true);
      return;
    }

    if (!userId) {
      setData(emptyDataset());
      setQueue([]);
      setSyncState('idle');
      setLastSyncError(null);
      setHydrated(false);
      return;
    }

    const localData = loadDataset(dataKey(userId));
    const localQueue = loadQueue(userId);
    setData(localData);
    setQueue(localQueue);
    queueRef.current = localQueue;
    dataRef.current = localData;
    setSyncState(localQueue.length === 0 ? 'synced' : 'idle');
    setHydrated(true);
  }, [isDemoMode, userId]);

  const persistLocal = useCallback(
    (nextData, nextQueue) => {
      setData(nextData);
      dataRef.current = nextData;
      if (isDemoMode) {
        saveDataset(DEMO_DATA_KEY, nextData);
        return;
      }
      if (!userId) return;
      saveDataset(dataKey(userId), nextData);
      if (nextQueue !== undefined) {
        const compacted = compactQueue(nextQueue);
        setQueue(compacted);
        queueRef.current = compacted;
        saveQueue(userId, compacted);
      }
    },
    [isDemoMode, userId]
  );

  const enqueueMutation = useCallback(
    (entity, clientId, action, payload) => {
      const nowIso = new Date().toISOString();
      const prevList = dataRef.current[entity] || [];
      const existingRec = prevList.find((r) => r.clientId === clientId) || null;
      const record = {
        ...(action === 'delete' ? existingRec : null),
        ...payload,
        clientId,
        clientUpdatedAt: nowIso,
        deletedAt: action === 'delete' ? nowIso : null,
      };

      const nextList = existingRec
        ? prevList.map((r) => (r.clientId === clientId ? record : r))
        : [...prevList, record];

      const nextData = {
        ...dataRef.current,
        [entity]: nextList,
      };

      if (isDemoMode) {
        persistLocal(nextData);
        return record;
      }

      const op = {
        opId: makeUuid(),
        entity,
        clientId,
        action,
        clientUpdatedAt: nowIso,
        payload: action === 'delete' ? undefined : record,
      };
      const nextQueue = compactQueue([...queueRef.current, op]);
      persistLocal(nextData, nextQueue);
      return record;
    },
    [isDemoMode, persistLocal]
  );

  const seedSem3ForNewAccount = useCallback(
    (currentData, currentQueue) => {
      const hasSubjects =
        currentData.subjects.length > 0 ||
        currentQueue.some((op) => op.entity === 'subjects');
      if (hasSubjects) return { nextData: currentData, nextQueue: currentQueue };

      const { subjects, subjectUnits } = buildBmsceSem3Seed();
      const seededOps = [];
      for (const s of subjects) {
        seededOps.push({
          opId: makeUuid(),
          entity: 'subjects',
          clientId: s.clientId,
          action: 'upsert',
          clientUpdatedAt: s.clientUpdatedAt,
          payload: s,
        });
      }
      for (const u of subjectUnits) {
        seededOps.push({
          opId: makeUuid(),
          entity: 'subjectUnits',
          clientId: u.clientId,
          action: 'upsert',
          clientUpdatedAt: u.clientUpdatedAt,
          payload: u,
        });
      }

      const subMap = new Map(currentData.subjects.map((s) => [s.clientId, s]));
      for (const s of subjects) if (!subMap.has(s.clientId)) subMap.set(s.clientId, s);
      const unitMap = new Map(currentData.subjectUnits.map((u) => [u.clientId, u]));
      for (const u of subjectUnits) if (!unitMap.has(u.clientId)) unitMap.set(u.clientId, u);

      return {
        nextData: {
          ...currentData,
          subjects: Array.from(subMap.values()),
          subjectUnits: Array.from(unitMap.values()),
        },
        nextQueue: compactQueue([...currentQueue, ...seededOps]),
      };
    },
    []
  );

  /**
   * Push-first sync cycle:
   * 1) Push all queued ops (idempotent by clientId, LWW by clientUpdatedAt).
   * 2) Pull latest server snapshot WITHOUT overwriting any record still in the queue.
   * On 401: preserve queue, pause flushing, trigger re-login prompt.
   */
  const syncNow = useCallback(async () => {
    if (isDemoMode || !userId || !token || authExpired) return;
    if (syncingRef.current) return;
    syncingRef.current = true;
    setSyncState('syncing');
    setLastSyncError(null);

    try {
      // Step 1: PUSH FIRST
      const snapshotQueue = [...queueRef.current];
      if (snapshotQueue.length > 0) {
        const chunks = [];
        for (let i = 0; i < snapshotQueue.length; i += 100) {
          chunks.push(snapshotQueue.slice(i, i + 100));
        }

        for (const chunk of chunks) {
          const pushRes = await apiFetch('/api/sync/push', {
            method: 'POST',
            token,
            body: { ops: chunk },
          });
          const ackedChunk = new Set((pushRes.results || []).map((r) => r.opId));
          const remainingQueue = queueRef.current.filter((op) => !ackedChunk.has(op.opId));
          setQueue(remainingQueue);
          queueRef.current = remainingQueue;
          saveQueue(userId, remainingQueue);
        }
      }

      // Step 2: THEN PULL (never overwrites any record still pending in queueRef.current)
      const pullRes = await apiFetch('/api/sync/pull', {
        method: 'GET',
        token,
      });

      let merged = mergeServerSnapshot(dataRef.current, pullRes.data, queueRef.current);

      // First-time account convenience: seed BMSCE 3rd sem subjects once if account is empty
      const prevQueueLen = queueRef.current.length;
      const seeded = seedSem3ForNewAccount(merged, queueRef.current);
      merged = seeded.nextData;
      const nextQueue = seeded.nextQueue;
      const addedSeedOps = nextQueue.length > prevQueueLen;

      persistLocal(merged, nextQueue);

      if (addedSeedOps && nextQueue.length > 0) {
        // Immediately push newly seeded subjects
        try {
          const seedPush = await apiFetch('/api/sync/push', {
            method: 'POST',
            token,
            body: { ops: nextQueue },
          });
          const acked = new Set((seedPush.results || []).map((r) => r.opId));
          const left = queueRef.current.filter((op) => !acked.has(op.opId));
          setQueue(left);
          queueRef.current = left;
          saveQueue(userId, left);
        } catch {
          // Will retry on next cycle
        }
      }

      setSyncState(queueRef.current.length === 0 ? 'synced' : 'idle');
    } catch (err) {
      if (err.status === 401) {
        // Keep queue intact and prompt re-login
        setSyncState('paused_auth');
        setLastSyncError('Session expired. Pending changes are saved locally.');
        markAuthExpired();
      } else {
        setSyncState('error');
        setLastSyncError(err.message || 'Sync failed. Will retry automatically.');
      }
    } finally {
      syncingRef.current = false;
    }
  }, [authExpired, isDemoMode, markAuthExpired, persistLocal, seedSem3ForNewAccount, token, userId]);

  // Initial sync after login / hydration
  useEffect(() => {
    if (!hydrated || isDemoMode || !userId || !token || authExpired) return;
    syncNow();
  }, [authExpired, hydrated, isDemoMode, syncNow, token, userId]);

  // Debounced auto-push whenever queue updates (not just length changes)
  useEffect(() => {
    if (isDemoMode || !userId || !token || authExpired || queue.length === 0) return;
    const t = setTimeout(() => {
      syncNow();
    }, 900);
    return () => clearTimeout(t);
  }, [authExpired, isDemoMode, queue, syncNow, token, userId]);

  // Focus & online refetch (pushes queue first, then pulls)
  useEffect(() => {
    if (isDemoMode || !userId || !token) return;
    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        syncNow();
      }
    };
    const onOnline = () => syncNow();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      window.removeEventListener('online', onOnline);
    };
  }, [isDemoMode, syncNow, token, userId]);

  // Active (non-deleted) helper accessors
  const settings = useMemo(() => {
    const found = (data.settings || []).find((s) => !s.deletedAt);
    return found ? { ...DEFAULT_SETTINGS, ...found } : DEFAULT_SETTINGS;
  }, [data.settings]);

  const activeData = useMemo(() => {
    const out = {};
    for (const entity of V1_ENTITIES) {
      out[entity] = (data[entity] || []).filter((item) => !item.deletedAt);
    }
    return out;
  }, [data]);

  const upsertRecord = useCallback(
    (entity, payload) => {
      const id = payload.clientId || makeUuid();
      const record = enqueueMutation(entity, id, 'upsert', payload);
      return record;
    },
    [enqueueMutation]
  );

  const deleteRecord = useCallback(
    (entity, clientId) => {
      return enqueueMutation(entity, clientId, 'delete', { clientId });
    },
    [enqueueMutation]
  );

  const updateSettings = useCallback(
    (patch) => {
      return upsertRecord('settings', {
        ...settings,
        ...patch,
        clientId: settings.clientId || 'default-settings',
      });
    },
    [settings, upsertRecord]
  );

  const importBackup = useCallback(
    (backupObj, mode = 'merge') => {
      const nowIso = new Date().toISOString();
      const nextData = emptyDataset();
      const newOps = [];

      if (mode === 'replace') {
        // Only tombstone records NOT present in the backup (prevents equal-timestamp delete winning over upsert!)
        for (const entity of V1_ENTITIES) {
          const incomingIds = new Set(
            (Array.isArray(backupObj.data?.[entity]) ? backupObj.data[entity] : [])
              .map((r) => r?.clientId)
              .filter(Boolean)
          );
          for (const existing of dataRef.current[entity] || []) {
            if (!existing.deletedAt && !incomingIds.has(existing.clientId)) {
              newOps.push({
                opId: makeUuid(),
                entity,
                clientId: existing.clientId,
                action: 'delete',
                clientUpdatedAt: nowIso,
              });
            }
          }
          nextData[entity] = [];
        }
      } else {
        for (const entity of V1_ENTITIES) {
          nextData[entity] = [...(dataRef.current[entity] || [])];
        }
      }

      const upsertIso = new Date(Date.now() + 1).toISOString();
      let importedCount = 0;
      for (const entity of V1_ENTITIES) {
        const rows = backupObj.data?.[entity];
        if (!Array.isArray(rows)) continue;
        const map = new Map(nextData[entity].map((r) => [r.clientId, r]));
        for (const row of rows) {
          if (!row?.clientId) continue;
          const existing = map.get(row.clientId);
          if (mode === 'merge' && existing) {
            const existingTs = Date.parse(existing.clientUpdatedAt || '') || 0;
            const incomingTs = Date.parse(row.clientUpdatedAt || '') || 0;
            if (existingTs >= incomingTs) continue;
          }
          const record = {
            ...row,
            clientUpdatedAt: mode === 'replace' ? upsertIso : (row.clientUpdatedAt || upsertIso),
            deletedAt: mode === 'replace' ? null : (row.deletedAt || null),
          };
          map.set(record.clientId, record);
          newOps.push({
            opId: makeUuid(),
            entity,
            clientId: record.clientId,
            action: record.deletedAt ? 'delete' : 'upsert',
            clientUpdatedAt: record.clientUpdatedAt,
            payload: record,
          });
          importedCount += 1;
        }
        nextData[entity] = Array.from(map.values());
      }

      if (isDemoMode) {
        persistLocal(nextData);
      } else {
        persistLocal(nextData, compactQueue([...queueRef.current, ...newOps]));
      }
      return importedCount;
    },
    [isDemoMode, persistLocal]
  );

  const resetDemoData = useCallback(() => {
    if (!isDemoMode) return;
    const fresh = buildDemoSeed();
    persistLocal(fresh);
  }, [isDemoMode, persistLocal]);

  return (
    <AppDataContext.Provider
      value={{
        hydrated,
        todayIST,
        settings,
        rawData: data,
        data: activeData,
        pendingCount: queue.length,
        syncState,
        lastSyncError,
        syncNow,
        upsertRecord,
        deleteRecord,
        updateSettings,
        importBackup,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  return useContext(AppDataContext);
}

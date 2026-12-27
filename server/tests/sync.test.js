import test from 'node:test';
import assert from 'node:assert/strict';
import { compactQueue, mergeServerSnapshot } from '../../client/src/sync/storage.js';

test('compactQueue keeps latest edit per entity:clientId and prefers delete on tie', () => {
  const q = [
    { opId: '1', entity: 'expenses', clientId: 'e-1', action: 'upsert', clientUpdatedAt: '2027-01-01T10:00:00.000Z', payload: { amountPaise: 5000 } },
    { opId: '2', entity: 'expenses', clientId: 'e-1', action: 'upsert', clientUpdatedAt: '2027-01-01T10:05:00.000Z', payload: { amountPaise: 6500 } },
    { opId: '3', entity: 'expenses', clientId: 'e-2', action: 'upsert', clientUpdatedAt: '2027-01-01T10:00:00.000Z' },
    { opId: '4', entity: 'expenses', clientId: 'e-2', action: 'delete', clientUpdatedAt: '2027-01-01T10:00:00.000Z' },
  ];
  const compacted = compactQueue(q);
  assert.equal(compacted.length, 2);
  const e1 = compacted.find((op) => op.clientId === 'e-1');
  const e2 = compacted.find((op) => op.clientId === 'e-2');
  assert.equal(e1.payload.amountPaise, 6500);
  assert.equal(e2.action, 'delete');
});

test('mergeServerSnapshot never overwrites records with pending local edits and merges separate units', () => {
  const localData = {
    subjects: [],
    subjectUnits: [
      { clientId: 'u-1', status: 'revised', recallNotes: 'Phone offline edit' },
      { clientId: 'u-3', status: 'not_started', recallNotes: '' },
    ],
    deadlines: [],
    deadlineSubtasks: [],
    tasks: [],
    expenses: [],
    owes: [],
    settings: [],
  };

  const serverData = {
    subjects: [],
    subjectUnits: [
      { clientId: 'u-1', status: 'reading', recallNotes: 'Older server copy' },
      { clientId: 'u-3', status: 'active_recall', recallNotes: 'Laptop edit' },
    ],
    deadlines: [],
    deadlineSubtasks: [],
    tasks: [],
    expenses: [],
    owes: [],
    settings: [],
  };

  const pendingQueue = [
    { opId: 'op-1', entity: 'subjectUnits', clientId: 'u-1', action: 'upsert', clientUpdatedAt: '2027-01-01T12:00:00Z' },
  ];

  const merged = mergeServerSnapshot(localData, serverData, pendingQueue);
  const u1 = merged.subjectUnits.find((u) => u.clientId === 'u-1');
  const u3 = merged.subjectUnits.find((u) => u.clientId === 'u-3');

  assert.equal(u1.status, 'revised');
  assert.equal(u1.recallNotes, 'Phone offline edit');
  assert.equal(u3.status, 'active_recall');
  assert.equal(u3.recallNotes, 'Laptop edit');
});

import { getTodayIST } from './istDate.js';

export const V1_ENTITIES = [
  'settings',
  'subjects',
  'subjectUnits',
  'deadlines',
  'deadlineSubtasks',
  'tasks',
  'expenses',
  'owes',
  'dsaProgress',
  'dsaProblemLogs',
  'attendanceLogs',
  'nightlyResets',
];

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function buildJsonBackup(data) {
  const cleanData = {};
  for (const entity of V1_ENTITIES) {
    cleanData[entity] = (data[entity] || []).filter((item) => !item.deletedAt);
  }
  return {
    app: 'bench',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    exportedDateIST: getTodayIST(),
    data: cleanData,
  };
}

export function exportExpensesCsv(expenses) {
  const rows = [['Date (IST)', 'Item', 'Category', 'Payment Mode', 'Amount (INR)', 'Note']];
  for (const exp of expenses) {
    if (exp.deletedAt) continue;
    rows.push([
      exp.spentDate,
      exp.itemName,
      exp.category,
      exp.paymentMode,
      (exp.amountPaise / 100).toFixed(2),
      exp.note || '',
    ]);
  }
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n');
  downloadFile(csv, `bench-expenses-${getTodayIST()}.csv`, 'text/csv;charset=utf-8');
}

export function exportOwesCsv(owes) {
  const rows = [['Date (IST)', 'Person', 'Group', 'Direction', 'Item', 'Amount (INR)', 'Status']];
  for (const owe of owes) {
    if (owe.deletedAt) continue;
    rows.push([
      owe.date,
      owe.personName,
      owe.group,
      owe.direction === 'owed_to_me' ? 'Owed to me' : 'I owe',
      owe.itemName,
      (owe.amountPaise / 100).toFixed(2),
      owe.status,
    ]);
  }
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n');
  downloadFile(csv, `bench-owes-${getTodayIST()}.csv`, 'text/csv;charset=utf-8');
}

export function validateBackupObject(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Backup file must be a JSON object.' };
  }
  if (parsed.schemaVersion !== 1 || !parsed.data || typeof parsed.data !== 'object') {
    return { valid: false, error: 'Unsupported backup format. Expected Bench schemaVersion 1.' };
  }
  const counts = {};
  for (const entity of V1_ENTITIES) {
    const arr = parsed.data[entity];
    if (arr !== undefined && !Array.isArray(arr)) {
      return { valid: false, error: `Invalid backup section: ${entity}.` };
    }
    counts[entity] = Array.isArray(arr) ? arr.length : 0;
  }
  return { valid: true, counts, exportedDateIST: parsed.exportedDateIST || null };
}

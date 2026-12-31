import React, { useRef, useState } from 'react';
import { Download, LogOut, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useAppData } from '../context/AppDataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  buildJsonBackup,
  downloadFile,
  exportExpensesCsv,
  exportOwesCsv,
  validateBackupObject,
} from '../utils/backup.js';
import { paiseToInputString, parseNonNegativeRupeesToPaise } from '../utils/money.js';
import { getTodayIST } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';

export default function SettingsPage() {
  const {
    data,
    settings,
    pendingCount,
    syncState,
    lastSyncError,
    syncNow,
    upsertRecord,
    deleteRecord,
    updateSettings,
    importBackup,
    resetDemoData,
  } = useAppData();
  const { user, isDemoMode, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [budgetDraft, setBudgetDraft] = useState(paiseToInputString(settings.monthlyBudgetPaise));
  const [budgetMsg, setBudgetMsg] = useState('');

  React.useEffect(() => {
    setBudgetDraft(paiseToInputString(settings.monthlyBudgetPaise));
  }, [settings.monthlyBudgetPaise]);

  // Editable subject form
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subSem, setSubSem] = useState(String(settings.activeSemester || 3));
  const [subCredits, setSubCredits] = useState('3');
  const [subKind, setSubKind] = useState('theory');
  const [subErr, setSubErr] = useState('');

  // JSON Import preview state
  const fileRef = useRef(null);
  const [importPreview, setImportPreview] = useState(null);
  const [importMode, setImportMode] = useState('merge');
  const [importMsg, setImportMsg] = useState('');

  // Logout warning modal when pending edits exist
  const [openingTarget, setOpeningTarget] = useState(null);
  const [openP, setOpenP] = useState('0');
  const [openT, setOpenT] = useState('0');

  const openOpeningEditor = (subj) => {
    setOpeningTarget(subj);
    setOpenP(String(subj.openingPresent || 0));
    setOpenT(String(subj.openingTotal || 0));
  };

  const handleSaveOpening = (e) => {
    e.preventDefault();
    if (!openingTarget) return;
    const p = Math.max(0, Math.trunc(Number(openP) || 0));
    const t = Math.max(p, Math.trunc(Number(openT) || 0));
    upsertRecord('subjects', { ...openingTarget, openingPresent: p, openingTotal: t });
    setOpeningTarget(null);
  };
  const [logoutWarnOpen, setLogoutWarnOpen] = useState(false);

  const handleSaveBudget = (e) => {
    e.preventDefault();
    const paise = parseNonNegativeRupeesToPaise(budgetDraft);
    if (paise === null) {
      setBudgetMsg('Enter a valid non-negative amount.');
      return;
    }
    updateSettings({ monthlyBudgetPaise: paise });
    setBudgetMsg('Monthly budget updated.');
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) {
      setSubErr('Enter both a subject code and name.');
      return;
    }
    setSubErr('');
    upsertRecord('subjects', {
      semester: Number(subSem) || 4,
      code: subCode.trim().toUpperCase(),
      name: subName.trim(),
      credits: Number(subCredits) || 0,
      kind: subKind,
      examDate: null,
      examNote: '',
      openingPresent: 0,
      openingTotal: 0,
      isActive: true,
    });
    setSubCode('');
    setSubName('');
  };

  const handleExportJson = () => {
    const backup = buildJsonBackup(data);
    downloadFile(
      JSON.stringify(backup, null, 2),
      `bench-backup-${getTodayIST()}.json`,
      'application/json'
    );
  };

  const handleFilePicked = async (e) => {
    setImportMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const check = validateBackupObject(parsed);
      if (!check.valid) {
        setImportMsg(check.error);
        setImportPreview(null);
        return;
      }
      setImportPreview({ parsed, counts: check.counts, exportedDateIST: check.exportedDateIST });
    } catch {
      setImportMsg('Could not parse JSON file.');
      setImportPreview(null);
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (!importPreview) return;
    const count = importBackup(importPreview.parsed, importMode);
    setImportPreview(null);
    setImportMsg(`Imported ${count} records (${importMode}).`);
  };

  const handleLogoutClick = () => {
    if (!isDemoMode && pendingCount > 0) {
      setLogoutWarnOpen(true);
      return;
    }
    logout();
  };

  return (
    <div className="space-y-8">
      <div className="comic-card-red p-5">
        <Tag tone="red">Peter’s Workbench</Tag>
        <h1 className="mt-1.5 text-2xl font-bold text-ink">Suit Lab & Backups</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Tune your monthly budget, customize semester subjects, and export or restore backups.
        </p>
      </div>

      {/* Account & Sync */}
      <section className="comic-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">Account & sync</h2>
            <p className="mt-0.5 text-sm text-ink-soft">
              {isDemoMode
                ? 'Demo mode (saved on this device only)'
                : `${user?.name || 'Account'} · ${user?.email || ''}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!isDemoMode ? (
              <Button variant="secondary" size="sm" onClick={syncNow}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Sync now
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={resetDemoData}>
                Reset demo data
              </Button>
            )}
            <Button variant="danger" size="sm" onClick={handleLogoutClick}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {isDemoMode ? 'Exit demo' : 'Log out'}
            </Button>
          </div>
        </div>
        {!isDemoMode ? (
          <p className="text-xs text-ink-soft">
            Status: <span className="font-mono text-ink">{syncState}</span> · Unsynced:{' '}
            <span className="font-mono tabular-nums text-ink">{pendingCount}</span>
            {lastSyncError ? ` · ${lastSyncError}` : ''}
          </p>
        ) : null}
      </section>

      {/* Budget & Appearance */}
      <section className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={handleSaveBudget}
          className="comic-card p-5 space-y-3"
        >
          <h2 className="text-base font-semibold text-ink">Monthly budget</h2>
          <Input
            id="cfg-budget"
            label="Allowance per month (₹)"
            type="number"
            inputMode="decimal"
            min="0"
            step="1"
            value={budgetDraft}
            onChange={(e) => {
              setBudgetDraft(e.target.value);
              setBudgetMsg('');
            }}
            className="font-mono tabular-nums"
          />
          {budgetMsg ? <p className="text-xs text-safe">{budgetMsg}</p> : null}
          <Button type="submit" size="sm">
            Save budget
          </Button>
        </form>

        <div className="comic-card p-5 space-y-3">
          <h2 className="text-base font-semibold text-ink">Appearance & attendance</h2>
          <p className="text-sm text-ink-soft">
            Theme: <span className="font-medium capitalize text-ink">{theme}</span> · Attendance:{' '}
            <span className="font-medium text-ink">{settings.attendanceEnabled ? 'Active' : 'Paused'}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={toggleTheme}>
              Switch to {theme === 'dark' ? 'light' : 'dark'} mode
            </Button>
            <Button
              variant={settings.attendanceEnabled ? 'secondary' : 'gold'}
              size="sm"
              onClick={() => updateSettings({ attendanceEnabled: !settings.attendanceEnabled })}
            >
              {settings.attendanceEnabled ? 'Pause attendance' : 'Enable attendance'}
            </Button>
          </div>
        </div>
      </section>

      {/* Export & Import */}
      <section className="comic-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-ink">Export & import backup</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Download a full backup anytime, or restore from a saved file.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportJson}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={() => exportExpensesCsv(data.expenses)}>
            Expenses CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => exportOwesCsv(data.owes)}>
            Owes CSV
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFilePicked}
            className="hidden"
          />
        </div>
        {importMsg ? <p className="text-xs text-accent">{importMsg}</p> : null}
      </section>

      {/* Editable Subjects */}
      <section className="comic-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-ink">Subjects (editable for 4th sem)</h2>
          <p className="mt-1 text-sm text-ink-soft">
            BMSCE 3rd sem subjects are pre-loaded. Add, toggle, or remove subjects anytime when 4th sem starts.
          </p>
        </div>

        <form onSubmit={handleAddSubject} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[130px_1fr_84px_84px_116px_auto] xl:items-end">
          <Input
            id="sub-code"
            label="Code"
            placeholder="26CS4PCOPS"
            value={subCode}
            onChange={(e) => setSubCode(e.target.value)}
            className="font-mono"
          />
          <Input
            id="sub-name"
            label="Subject name"
            placeholder="Operating Systems"
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
          />
          <Input
            id="sub-sem"
            label="Sem"
            type="number"
            inputMode="numeric"
            min="1"
            max="8"
            value={subSem}
            onChange={(e) => setSubSem(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Input
            id="sub-credits"
            label="Credits"
            type="number"
            inputMode="numeric"
            min="0"
            max="12"
            value={subCredits}
            onChange={(e) => setSubCredits(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Select id="sub-kind" label="Type" value={subKind} onChange={(e) => setSubKind(e.target.value)}>
            <option value="theory">Theory</option>
            <option value="ipcc">IPCC</option>
            <option value="lab">Lab</option>
            <option value="aec">AEC</option>
            <option value="ncmc">NCMC</option>
          </Select>
          <Button type="submit" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </form>
        {subErr ? <p role="alert" className="text-xs font-semibold text-risk">{subErr}</p> : null}

        <ul className="divide-y divide-border border-t border-border">
          {data.subjects.map((s) => (
            <li key={s.clientId} className="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className={`min-w-0 flex-1 ${s.isActive === false ? 'opacity-50' : ''}`}>
                <span className="font-mono text-xs text-accent">{s.code}</span>{' '}
                <span className="text-ink break-words">{s.name}</span>{' '}
                <span className="text-xs text-ink-soft">
                  · Sem {s.semester} · {s.credits} cr
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openOpeningEditor(s)}
                  className="min-h-[40px] rounded-lg border border-border bg-surface-muted px-3 font-mono text-xs font-semibold text-ink-soft hover:text-ink tabular-nums"
                  title="Edit opening attendance counts"
                >
                  {s.openingPresent || 0}/{s.openingTotal || 0}
                </button>
                <button
                  type="button"
                  onClick={() => upsertRecord('subjects', { ...s, isActive: s.isActive === false })}
                  className="min-h-[40px] rounded-lg border border-border bg-surface-muted px-3 text-xs font-semibold text-ink-soft hover:text-ink"
                >
                  {s.isActive === false ? 'Restore' : 'Archive'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteRecord('subjects', s.clientId)}
                  aria-label={`Delete subject ${s.code}`}
                  className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk sm:ml-2"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* All modules live notice */}
      <section className="comic-card-gold p-4 text-xs text-ink">
        <p className="font-bold">Suit Loadout · All Systems Online</p>
        <p className="mt-1 text-ink-soft">
          Spider HQ, DSA (Apna College Java + LeetCode + Day 1/3/7/21), 85% Shield & IEEE Claims, Stash & Owes with charts, Exam Vault, Missions, 12-week Heatmap, Focus Timer, and Nightly Reset.
        </p>
      </section>

      {/* JSON Import Preview Modal */}
      <Modal
        open={Boolean(importPreview)}
        onClose={() => setImportPreview(null)}
        title="Confirm JSON import"
      >
        {importPreview ? (
          <div className="space-y-4">
            <p className="text-sm text-ink-soft">
              Backup date: <span className="font-mono text-ink">{importPreview.exportedDateIST || 'Unknown'}</span>
            </p>
            <dl className="grid grid-cols-2 gap-2 rounded-lg bg-surface-muted p-3 text-xs">
              {Object.entries(importPreview.counts).map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="font-mono font-medium tabular-nums text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <Select
              id="import-mode"
              label="Restore mode"
              value={importMode}
              onChange={(e) => setImportMode(e.target.value)}
            >
              <option value="merge">Merge (keep newer edits by latest timestamp)</option>
              <option value="replace">Replace (clear existing V1 records and restore backup)</option>
            </Select>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setImportPreview(null)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmImport}>Restore backup</Button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Safe Logout Warning Modal */}
      <Modal
        open={logoutWarnOpen}
        onClose={() => setLogoutWarnOpen(false)}
        title="Unsynced changes pending"
      >
        <div className="space-y-4">
          <p className="text-sm text-ink">
            You have <strong className="font-mono tabular-nums">{pendingCount}</strong> pending change
            {pendingCount === 1 ? '' : 's'} that haven’t synced yet. Export a backup first if you want a copy before signing out.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setLogoutWarnOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={handleExportJson}>
              Export JSON
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setLogoutWarnOpen(false);
                logout();
              }}
            >
              Log out anyway
            </Button>
          </div>
        </div>
      </Modal>
      <Modal
        open={Boolean(openingTarget)}
        onClose={() => setOpeningTarget(null)}
        title={openingTarget ? `Opening counts: ${openingTarget.code}` : 'Opening counts'}
      >
        <form onSubmit={handleSaveOpening} className="space-y-4">
          <p className="text-xs text-ink-soft">
            Set prior attended and total classes if you start tracking mid-semester (leave at 0/0 to start fresh).
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="cfg-open-present"
              label="Opening present"
              type="number"
              min="0"
              value={openP}
              onChange={(e) => setOpenP(e.target.value)}
              className="font-mono tabular-nums"
            />
            <Input
              id="cfg-open-total"
              label="Opening total"
              type="number"
              min="0"
              value={openT}
              onChange={(e) => setOpenT(e.target.value)}
              className="font-mono tabular-nums"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpeningTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Save counts</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { MoonStar } from 'lucide-react';
import { Button, Modal } from './ui.jsx';
import { useAppData } from '../context/AppDataContext.jsx';
import { addDaysDateOnly, formatShortDate } from '../utils/istDate.js';

export function NightlyResetModal({ open, onClose }) {
  const { data, todayIST, upsertRecord, updateSettings } = useAppData();
  const existing = (data.nightlyResets || []).find((r) => r.date === todayIST);

  const [spentLogged, setSpentLogged] = useState(false);
  const [topThreeSet, setTopThreeSet] = useState(false);
  const [brainDumpNote, setBrainDumpNote] = useState('');

  const wasOpenRef = React.useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setSpentLogged(Boolean(existing?.spentLogged));
      setTopThreeSet(Boolean(existing?.topThreeSet));
      setBrainDumpNote(existing?.brainDumpNote || '');
    }
    wasOpenRef.current = open;
  }, [open, existing]);

  const tomorrow = addDaysDateOnly(todayIST, 1);

  const handleSave = (e) => {
    e.preventDefault();
    upsertRecord('nightlyResets', {
      clientId: existing?.clientId || `reset-${todayIST}`,
      date: todayIST,
      spentLogged,
      topThreeSet,
      brainDumpNote: brainDumpNote.trim(),
      completedAt: new Date().toISOString(),
    });
    updateSettings({ lastNightlyResetDate: todayIST });

    const lines = brainDumpNote
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const prevLines = new Set(
      (existing?.brainDumpNote || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
    );
    for (let i = 0; i < lines.length; i += 1) {
      if (prevLines.has(lines[i])) continue;
      upsertRecord('tasks', {
        title: lines[i],
        list: 'inbox',
        completedAt: null,
        isTopThree: false,
        topThreeDate: null,
        ifThenTrigger: '',
        energy: 'quick',
        priority: 'medium',
        dueDate: tomorrow,
        ieeeTag: null,
      });
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="1-min nightly reset">
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex items-center gap-2 rounded-xl border-2 border-[#EAB308] bg-[#FACC15]/15 p-3 text-xs font-medium text-ink">
          <MoonStar className="h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
          <span>Closing out {formatShortDate(todayIST)} — prep for {formatShortDate(tomorrow)}.</span>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-surface-muted p-3">
          <input
            type="checkbox"
            checked={spentLogged}
            onChange={(e) => setSpentLogged(e.target.checked)}
            className="h-5 w-5 accent-[#E62429]"
          />
          <span className="text-sm font-semibold text-ink">Logged everything I spent today</span>
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-surface-muted p-3">
          <input
            type="checkbox"
            checked={topThreeSet}
            onChange={(e) => setTopThreeSet(e.target.checked)}
            className="h-5 w-5 accent-[#2563EB]"
          />
          <span className="text-sm font-semibold text-ink">Picked tomorrow’s Top 3 priorities</span>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-xs font-semibold text-ink-soft">
            Anything you’re afraid of forgetting? (Saved to Inbox for tomorrow)
          </span>
          <textarea
            rows={3}
            value={brainDumpNote}
            onChange={(e) => setBrainDumpNote(e.target.value)}
            placeholder="Bring COA record, ask friend for notes, IEEE mail…"
            className="w-full rounded-xl border-2 border-border bg-surface-muted px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/65"
          />
        </label>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="gold">
            {existing?.completedAt ? 'Update reset' : 'Save reset (+15 XP)'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

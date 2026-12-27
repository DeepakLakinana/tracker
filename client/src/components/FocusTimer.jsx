import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Button, Modal, Select } from './ui.jsx';
import { useAppData } from '../context/AppDataContext.jsx';

const STORAGE_KEY = 'bench:focus-timer';

const PRESETS = [
  { label: '25m', full: '25m Sprint', minutes: 25 },
  { label: '50m', full: '50m Deep', minutes: 50 },
  { label: '15m', full: '15m Quick', minutes: 15 },
  { label: '5m', full: '5m Break', minutes: 5 },
];

function loadSavedTimer() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.presetMinutes !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function playFinishAlert() {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([180, 90, 180]);
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.48);
  } catch {
    // ignore audio block
  }
}

export function FocusTimerModal({ open, onClose, onTick }) {
  const { data, upsertRecord } = useAppData();
  const initial = useRef(loadSavedTimer());

  const [presetMinutes, setPresetMinutes] = useState(initial.current?.presetMinutes || 25);
  const [running, setRunning] = useState(() => {
    if (!initial.current?.running || !initial.current?.endTime) return false;
    return initial.current.endTime > Date.now();
  });
  const [endTime, setEndTime] = useState(() => {
    if (!initial.current?.running || !initial.current?.endTime) return null;
    return initial.current.endTime > Date.now() ? initial.current.endTime : null;
  });
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (initial.current?.running && initial.current?.endTime) {
      return Math.max(0, Math.ceil((initial.current.endTime - Date.now()) / 1000));
    }
    if (typeof initial.current?.secondsLeft === 'number') {
      return Math.max(0, initial.current.secondsLeft);
    }
    return 25 * 60;
  });
  const [linkedTaskId, setLinkedTaskId] = useState(initial.current?.linkedTaskId || '');
  const [markedDone, setMarkedDone] = useState(false);

  const persist = useCallback((next) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    persist({ presetMinutes, running, endTime, secondsLeft, linkedTaskId });
  }, [presetMinutes, running, endTime, secondsLeft, linkedTaskId, persist]);

  useEffect(() => {
    if (!running || !endTime) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setRunning(false);
        setEndTime(null);
        playFinishAlert();
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [running, endTime]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  useEffect(() => {
    onTick?.({ running, secondsLeft, mm, ss });
  }, [running, secondsLeft, mm, ss, onTick]);

  const toggleRun = () => {
    if (secondsLeft === 0) return;
    if (running) {
      const remaining = endTime ? Math.max(0, Math.ceil((endTime - Date.now()) / 1000)) : secondsLeft;
      setSecondsLeft(remaining);
      setEndTime(null);
      setRunning(false);
    } else {
      setMarkedDone(false);
      setEndTime(Date.now() + secondsLeft * 1000);
      setRunning(true);
    }
  };

  const choosePreset = (mins) => {
    if (running && !window.confirm(`Switch timer to ${mins}m? Your current session will reset.`)) {
      return;
    }
    setRunning(false);
    setEndTime(null);
    setMarkedDone(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const reset = () => {
    setRunning(false);
    setEndTime(null);
    setMarkedDone(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const totalSec = presetMinutes * 60;
  const pct = totalSec > 0 ? Math.round(((totalSec - secondsLeft) / totalSec) * 100) : 0;
  const activeTasks = (data.tasks || []).filter((t) => !t.completedAt).slice(0, 12);
  const linkedTask = linkedTaskId ? (data.tasks || []).find((t) => t.clientId === linkedTaskId) : null;

  const markLinkedDone = () => {
    if (!linkedTask || linkedTask.completedAt) return;
    upsertRecord('tasks', { ...linkedTask, completedAt: new Date().toISOString() });
    setMarkedDone(true);
  };

  return (
    <Modal open={open} onClose={onClose} title="Focus timer">
      <div className="space-y-5">
        <div className="grid grid-cols-4 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.minutes}
              type="button"
              onClick={() => choosePreset(p.minutes)}
              title={p.full}
              className={`min-h-[38px] rounded-xl border-2 text-xs font-bold comic-press ${
                presetMinutes === p.minutes
                  ? 'border-[#0A0A0C] bg-[#E62429] text-white shadow-comic-sm'
                  : 'border-border bg-surface-muted text-ink-soft hover:text-ink'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="comic-card-blue p-6 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-accent">
            <Timer className="h-4 w-4" aria-hidden="true" />
            {secondsLeft === 0 ? 'Round complete!' : running ? 'Locked in' : 'Ready'}
          </div>
          <p className="font-mono text-6xl font-bold tabular-nums tracking-tight text-ink">
            {mm}:{ss}
          </p>
          <div className="h-3 w-full overflow-hidden rounded-full border-2 border-border bg-surface-muted">
            <div
              className="h-full bg-[#E62429] transition-[width]"
              style={{ width: `${pct}%` }}
            />
          </div>
          {secondsLeft === 0 && linkedTask && !linkedTask.completedAt && !markedDone ? (
            <Button variant="gold" size="sm" onClick={markLinkedDone}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Mark “{linkedTask.title.slice(0, 22)}” done
            </Button>
          ) : null}
          {markedDone ? (
            <p className="text-xs font-bold text-safe">Task completed ✓</p>
          ) : null}
        </div>

        <Select
          id="focus-link"
          label="Working on (optional)"
          value={linkedTaskId}
          onChange={(e) => {
            setLinkedTaskId(e.target.value);
            setMarkedDone(false);
          }}
        >
          <option value="">General study / DSA</option>
          {activeTasks.map((t) => (
            <option key={t.clientId} value={t.clientId}>
              {t.title}
            </option>
          ))}
        </Select>

        <div className="flex gap-2">
          <Button
            variant={running ? 'gold' : 'primary'}
            className="flex-1"
            onClick={toggleRun}
            disabled={secondsLeft === 0}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : secondsLeft < totalSec && secondsLeft > 0 ? 'Resume' : 'Start focus'}
          </Button>
          <Button variant="secondary" onClick={reset} aria-label="Reset timer">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Modal>
  );
}

import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Circle, Plus, Trash2 } from 'lucide-react';
import { useAppData } from '../context/AppDataContext.jsx';
import { formatShortDate, getCountdownLabel, getExamCountdownLabel } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';

const UNIT_STATUSES = [
  { id: 'not_started', label: 'Not started', cls: 'text-ink-soft border-border bg-surface-muted' },
  { id: 'reading', label: 'Reading', cls: 'text-warn border-warn/30 bg-warn/10' },
  { id: 'active_recall', label: 'Active recall', cls: 'text-accent border-accent/30 bg-accent/10' },
  { id: 'revised', label: 'Revised', cls: 'text-safe border-safe/30 bg-safe/10' },
];

const DEADLINE_TYPES = ['Assignment', 'Lab Record', 'Quiz', 'AAT', 'CIE', 'SEE', 'Viva', 'IEEE'];

export default function AcademicsPage() {
  const { data, todayIST, upsertRecord, deleteRecord } = useAppData();
  const [section, setSection] = useState('deadlines'); // deadlines | syllabus
  const [openSubjectId, setOpenSubjectId] = useState(null);
  const [expandedUnitId, setExpandedUnitId] = useState(null);

  // Deadline modal
  const [dlModalOpen, setDlModalOpen] = useState(false);
  const [dlTitle, setDlTitle] = useState('');
  const [dlSubjectId, setDlSubjectId] = useState('');
  const [dlType, setDlType] = useState('Assignment');
  const [dlDate, setDlDate] = useState(todayIST);
  const [dlIeeeTag, setDlIeeeTag] = useState('');
  const [dlError, setDlError] = useState('');

  // Subtask drafts per deadline
  const [subtaskDrafts, setSubtaskDrafts] = useState({});
  // Blur-saved note drafts to avoid spamming sync per keystroke
  const [examNoteDrafts, setExamNoteDrafts] = useState({});
  const [recallNoteDrafts, setRecallNoteDrafts] = useState({});

  const subjects = useMemo(
    () =>
      [...data.subjects]
        .filter((s) => s.isActive !== false)
        .sort((a, b) => {
          const aUpcoming = a.examDate && a.examDate >= todayIST;
          const bUpcoming = b.examDate && b.examDate >= todayIST;
          if (aUpcoming && bUpcoming) return a.examDate.localeCompare(b.examDate);
          if (aUpcoming) return -1;
          if (bUpcoming) return 1;
          return (
            (a.kind === 'theory' || a.kind === 'ipcc' ? -1 : 1) -
              (b.kind === 'theory' || b.kind === 'ipcc' ? -1 : 1) ||
            a.code.localeCompare(b.code)
          );
        }),
    [data.subjects, todayIST]
  );

  const upcomingExams = useMemo(
    () =>
      subjects
        .filter((s) => s.examDate && s.examDate >= todayIST)
        .map((s) => ({ subj: s, countdown: getExamCountdownLabel(s.examDate, todayIST) }))
        .sort((a, b) => a.subj.examDate.localeCompare(b.subj.examDate)),
    [subjects, todayIST]
  );

  const unitsBySubject = useMemo(() => {
    const map = new Map();
    for (const u of data.subjectUnits) {
      if (!map.has(u.subjectId)) map.set(u.subjectId, []);
      map.get(u.subjectId).push(u);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.number - b.number);
    }
    return map;
  }, [data.subjectUnits]);

  const subtasksByDeadline = useMemo(() => {
    const map = new Map();
    for (const st of data.deadlineSubtasks) {
      if (!map.has(st.deadlineId)) map.set(st.deadlineId, []);
      map.get(st.deadlineId).push(st);
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.order || 0) - (b.order || 0));
    }
    return map;
  }, [data.deadlineSubtasks]);

  const subjectById = useMemo(
    () => new Map(data.subjects.map((s) => [s.clientId, s])),
    [data.subjects]
  );

  const sortedDeadlines = useMemo(
    () =>
      [...data.deadlines]
        .map((d) => ({ ...d, countdown: getCountdownLabel(d.dueDate, todayIST) }))
        .sort((a, b) => {
          if (a.status === 'done' && b.status !== 'done') return 1;
          if (a.status !== 'done' && b.status === 'done') return -1;
          return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
        }),
    [data.deadlines, todayIST]
  );

  const cycleUnitStatus = (unit) => {
    const order = UNIT_STATUSES.map((s) => s.id);
    const nextIdx = (order.indexOf(unit.status) + 1) % order.length;
    upsertRecord('subjectUnits', {
      ...unit,
      status: order[nextIdx],
      lastReviewedDate: todayIST,
    });
  };

  const resetDeadlineModal = () => {
    setDlModalOpen(false);
    setDlTitle('');
    setDlSubjectId('');
    setDlType('Assignment');
    setDlDate(todayIST);
    setDlIeeeTag('');
    setDlError('');
  };

  const handleSaveDeadline = (e) => {
    e.preventDefault();
    if (!dlTitle.trim()) {
      setDlError('Enter a deadline title.');
      return;
    }
    if (!dlDate) {
      setDlError('Pick a due date.');
      return;
    }
    upsertRecord('deadlines', {
      subjectId: dlSubjectId || null,
      title: dlTitle.trim(),
      type: dlType,
      dueDate: dlDate,
      status: 'pending',
      completedAt: null,
      ieeeTag: dlType === 'IEEE' && dlIeeeTag ? dlIeeeTag : null,
    });
    resetDeadlineModal();
  };

  const handleDeleteDeadline = (deadlineId) => {
    const children = subtasksByDeadline.get(deadlineId) || [];
    for (const st of children) {
      deleteRecord('deadlineSubtasks', st.clientId);
    }
    deleteRecord('deadlines', deadlineId);
  };

  const handleAddSubtask = (e, deadlineId) => {
    e.preventDefault();
    const text = (subtaskDrafts[deadlineId] || '').trim();
    if (!text) return;
    const current = subtasksByDeadline.get(deadlineId) || [];
    upsertRecord('deadlineSubtasks', {
      deadlineId,
      text,
      done: false,
      order: current.length,
    });
    setSubtaskDrafts((prev) => ({ ...prev, [deadlineId]: '' }));
  };

  const activeSubjectId = openSubjectId || null;

  return (
    <div className="space-y-6">
      <div className="comic-card-red p-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Tag tone="red">BMSCE 2025 Scheme</Tag>
          <h1 className="mt-1.5 text-2xl font-bold text-ink">Exam Vault & Deadlines</h1>
          <p className="mt-1 text-sm text-ink-soft">
            3rd Sem theory units, active recall notes, and submission radars.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSection('deadlines')}
            className={`min-h-[38px] rounded-xl border-2 px-4 text-xs font-bold comic-press ${
              section === 'deadlines' ? 'border-[#0A0A0C] bg-[#E62429] text-white shadow-comic-sm' : 'border-border bg-surface-muted text-ink-soft'
            }`}
          >
            Deadlines
          </button>
          <button
            type="button"
            onClick={() => setSection('syllabus')}
            className={`min-h-[38px] rounded-xl border-2 px-4 text-xs font-bold comic-press ${
              section === 'syllabus' ? 'border-[#0A0A0C] bg-[#2563EB] text-white shadow-comic-sm' : 'border-border bg-surface-muted text-ink-soft'
            }`}
          >
            Syllabus ({data.subjectUnits.length})
          </button>
        </div>
      </div>

      {section === 'syllabus' ? (
        <div className="space-y-3">
          {upcomingExams.length > 0 ? (
            <div className="comic-card-gold flex flex-wrap items-center gap-2 px-4 py-2.5 text-xs">
              <span className="font-mono font-bold uppercase text-ink-soft mr-1">Exams:</span>
              {upcomingExams.map(({ subj, countdown }) => (
                <button
                  key={subj.clientId}
                  type="button"
                  onClick={() => setOpenSubjectId(subj.clientId)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 font-mono font-bold text-ink hover:border-accent"
                >
                  <span className="text-accent">{subj.code}</span>
                  <span className={countdown?.tone === 'risk' ? 'text-risk' : countdown?.tone === 'warn' ? 'text-warn' : 'text-ink-soft'}>
                    {countdown?.text}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
          {subjects.length === 0 ? (
            <p className="py-6 text-sm text-ink-soft">No active subjects yet. Add subjects in Settings.</p>
          ) : (
            subjects.map((subj) => {
              const units = unitsBySubject.get(subj.clientId) || [];
              const revisedCount = units.filter((u) => u.status === 'revised').length;
              const isOpen = activeSubjectId === subj.clientId;
              const countdown = subj.examDate ? getExamCountdownLabel(subj.examDate, todayIST) : null;

              return (
                <section
                  key={subj.clientId}
                  className="comic-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenSubjectId(isOpen ? '' : subj.clientId)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-surface-muted/40"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-medium text-accent">
                            {subj.code}
                          </span>
                          <span className="text-xs text-ink-soft">{subj.credits} cr</span>
                          {countdown ? (
                            <span
                              className={`font-mono text-xs tabular-nums ${
                                countdown.tone === 'risk'
                                  ? 'text-risk'
                                  : countdown.tone === 'warn'
                                    ? 'text-warn'
                                    : 'text-ink-soft'
                              }`}
                            >
                              Exam {countdown.text}
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-sm font-semibold text-ink">{subj.name}</p>
                      </div>
                    </div>
                    {units.length > 0 ? (
                      <span className="shrink-0 font-mono text-xs tabular-nums text-ink-soft">
                        {revisedCount}/{units.length} revised
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs text-ink-soft uppercase">
                        {subj.kind}
                      </span>
                    )}
                  </button>

                  {isOpen ? (
                    <div className="border-t border-border px-4 py-4 space-y-4">
                      {/* Exam date slot */}
                      <div className="flex flex-wrap items-end gap-3">
                        <div className="w-48">
                          <Input
                            id={`exam-date-${subj.clientId}`}
                            label="Exam date"
                            type="date"
                            value={subj.examDate || ''}
                            onChange={(e) =>
                              upsertRecord('subjects', {
                                ...subj,
                                examDate: e.target.value || null,
                              })
                            }
                            className="font-mono tabular-nums"
                          />
                        </div>
                        <div className="min-w-[180px] flex-1">
                          <Input
                            id={`exam-note-${subj.clientId}`}
                            label="Exam note / timetable slot"
                            type="text"
                            placeholder="Morning 9:30 AM, focus on derivations…"
                            value={examNoteDrafts[subj.clientId] ?? subj.examNote ?? ''}
                            onChange={(e) =>
                              setExamNoteDrafts((prev) => ({
                                ...prev,
                                [subj.clientId]: e.target.value,
                              }))
                            }
                            onBlur={() => {
                              const draft = examNoteDrafts[subj.clientId];
                              if (draft !== undefined && draft !== (subj.examNote || '')) {
                                upsertRecord('subjects', { ...subj, examNote: draft });
                              }
                              setExamNoteDrafts((prev) => {
                                const next = { ...prev };
                                delete next[subj.clientId];
                                return next;
                              });
                            }}
                          />
                        </div>
                      </div>

                      {units.length > 0 ? (
                        <ul className="divide-y divide-border border-t border-border">
                          {units.map((unit) => {
                            const statusMeta =
                              UNIT_STATUSES.find((s) => s.id === unit.status) || UNIT_STATUSES[0];
                            const notesOpen = expandedUnitId === unit.clientId;
                            return (
                              <li key={unit.clientId} className="py-3 space-y-2.5">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="min-w-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedUnitId(notesOpen ? null : unit.clientId)
                                      }
                                      className="text-left group"
                                    >
                                      <p className="text-sm font-medium text-ink group-hover:text-accent">
                                        Unit {unit.number}: {unit.title}
                                      </p>
                                    </button>
                                    <p className="mt-0.5 text-xs text-ink-soft">
                                      {unit.hours ? `${unit.hours}h · ` : ''}
                                      {unit.lastReviewedDate
                                        ? `Reviewed ${formatShortDate(unit.lastReviewedDate)}`
                                        : 'Not reviewed yet'}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => cycleUnitStatus(unit)}
                                      className={`min-h-[34px] rounded-full border px-3 text-xs font-medium ${statusMeta.cls}`}
                                    >
                                      {statusMeta.label}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedUnitId(notesOpen ? null : unit.clientId)
                                      }
                                      className="min-h-[34px] rounded-lg px-2 text-xs font-medium text-ink-soft hover:bg-surface-muted hover:text-ink"
                                    >
                                      {notesOpen ? 'Hide' : 'Notes'}
                                    </button>
                                  </div>
                                </div>

                                {notesOpen ? (
                                  <div className="space-y-3 rounded-lg bg-surface-muted/60 p-3">
                                    {unit.topicsSummary ? (
                                      <p className="text-xs leading-relaxed text-ink-soft">
                                        {unit.topicsSummary}
                                      </p>
                                    ) : null}
                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                      <span className="text-ink-soft">Confidence:</span>
                                      {[1, 2, 3].map((lvl) => (
                                        <button
                                          key={lvl}
                                          type="button"
                                          onClick={() =>
                                            upsertRecord('subjectUnits', {
                                              ...unit,
                                              confidence: lvl,
                                            })
                                          }
                                          className={`min-h-[30px] rounded-md border px-2.5 font-medium ${
                                            unit.confidence === lvl
                                              ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                              : 'border-border bg-surface text-ink-soft'
                                          }`}
                                        >
                                          {lvl === 1 ? 'Low' : lvl === 2 ? 'Okay' : 'Solid'}
                                        </button>
                                      ))}
                                    </div>
                                    <label className="block space-y-1">
                                      <span className="text-xs font-medium text-ink-soft">
                                        Blank-page active recall notes
                                      </span>
                                      <textarea
                                        rows={3}
                                        value={recallNoteDrafts[unit.clientId] ?? unit.recallNotes ?? ''}
                                        onChange={(e) =>
                                          setRecallNoteDrafts((prev) => ({
                                            ...prev,
                                            [unit.clientId]: e.target.value,
                                          }))
                                        }
                                        onBlur={() => {
                                          const draft = recallNoteDrafts[unit.clientId];
                                          if (draft !== undefined && draft !== (unit.recallNotes || '')) {
                                            upsertRecord('subjectUnits', {
                                              ...unit,
                                              recallNotes: draft,
                                              lastReviewedDate: todayIST,
                                            });
                                          }
                                          setRecallNoteDrafts((prev) => {
                                            const next = { ...prev };
                                            delete next[unit.clientId];
                                            return next;
                                          });
                                        }}
                                        placeholder="Write key formulas, theorems, or diagrams from memory before peeking…"
                                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft/70"
                                      />
                                    </label>
                                  </div>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-xs text-ink-soft">
                          Lab / non-SEE course. Track submissions and vivas in the Deadlines tab.
                        </p>
                      )}
                    </div>
                  ) : null}
                </section>
              );
            })
          )}
        </div>
      ) : (
        /* Deadlines */
        <div className="space-y-5">
          <div className="flex justify-end">
            <Button onClick={() => setDlModalOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add deadline
            </Button>
          </div>

          {sortedDeadlines.length === 0 ? (
            <p className="border-t border-border py-6 text-sm text-ink-soft">
              No deadlines added yet. Add assignments, lab records, AATs, or IEEE dates.
            </p>
          ) : (
            <div className="space-y-3">
              {sortedDeadlines.map((dl) => {
                const subj = dl.subjectId ? subjectById.get(dl.subjectId) : null;
                const subtasks = subtasksByDeadline.get(dl.clientId) || [];
                const isDone = dl.status === 'done';
                const toneClass = isDone
                  ? 'text-safe'
                  : dl.countdown.tone === 'risk'
                    ? 'text-risk'
                    : dl.countdown.tone === 'warn'
                      ? 'text-warn'
                      : 'text-ink-soft';

                return (
                  <article
                    key={dl.clientId}
                    className={`comic-card p-4 space-y-3 ${
                      isDone ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            upsertRecord('deadlines', {
                              ...dl,
                              status: isDone ? 'pending' : 'done',
                              completedAt: isDone ? null : new Date().toISOString(),
                            })
                          }
                          aria-label={isDone ? `Reopen ${dl.title}` : `Mark ${dl.title} done`}
                          className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-soft hover:text-accent"
                        >
                          {isDone ? (
                            <Check className="h-5 w-5 text-safe" />
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <h2 className={`text-sm font-semibold text-ink ${isDone ? 'line-through' : ''}`}>
                            {dl.title}
                          </h2>
                          <p className="mt-0.5 text-xs text-ink-soft">
                            {subj ? (
                              <span className="font-mono text-accent">{subj.code}</span>
                            ) : (
                              dl.type
                            )}
                            {' · '}
                            {dl.type}
                            {dl.ieeeTag ? ` · IEEE ${dl.ieeeTag}` : ''}
                            {' · '}
                            <span className="font-mono tabular-nums">{formatShortDate(dl.dueDate)}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`font-mono text-xs font-medium tabular-nums ${toneClass}`}>
                          {isDone ? 'Done' : dl.countdown.text}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteDeadline(dl.clientId)}
                          aria-label={`Delete ${dl.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Separate synced subtasks */}
                    <div className="border-t border-border pt-3 space-y-2">
                      {subtasks.length > 0 ? (
                        <ul className="space-y-1.5">
                          {subtasks.map((st) => (
                            <li
                              key={st.clientId}
                              className="flex items-center justify-between gap-2 text-sm"
                            >
                              <label className="flex min-w-0 flex-1 items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(st.done)}
                                  onChange={() =>
                                    upsertRecord('deadlineSubtasks', {
                                      ...st,
                                      done: !st.done,
                                    })
                                  }
                                  className="h-4 w-4 rounded accent-[#2563EB]"
                                />
                                <span
                                  className={`truncate text-xs ${
                                    st.done ? 'line-through text-ink-soft' : 'text-ink'
                                  }`}
                                >
                                  {st.text}
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() => deleteRecord('deadlineSubtasks', st.clientId)}
                                aria-label={`Remove subtask ${st.text}`}
                                className="text-ink-soft hover:text-risk px-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <form
                        onSubmit={(e) => handleAddSubtask(e, dl.clientId)}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={subtaskDrafts[dl.clientId] || ''}
                          onChange={(e) =>
                            setSubtaskDrafts((prev) => ({
                              ...prev,
                              [dl.clientId]: e.target.value,
                            }))
                          }
                          placeholder="Add checklist step…"
                          aria-label={`Add subtask for ${dl.title}`}
                          className="min-h-[36px] flex-1 rounded-lg border border-border bg-surface-muted px-2.5 text-xs text-ink placeholder:text-ink-soft/70"
                        />
                        <Button type="submit" variant="secondary" size="sm">
                          Add
                        </Button>
                      </form>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <Modal
            open={dlModalOpen}
            onClose={resetDeadlineModal}
            title="Add deadline"
          >
            <form onSubmit={handleSaveDeadline} className="space-y-4">
              <Input
                id="dl-title"
                label="Title"
                placeholder="DBMS lab record, AAT report…"
                value={dlTitle}
                onChange={(e) => setDlTitle(e.target.value)}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  id="dl-subj"
                  label="Subject (optional)"
                  value={dlSubjectId}
                  onChange={(e) => setDlSubjectId(e.target.value)}
                >
                  <option value="">General / IEEE</option>
                  {subjects.map((s) => (
                    <option key={s.clientId} value={s.clientId}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </Select>
                <Select
                  id="dl-type"
                  label="Type"
                  value={dlType}
                  onChange={(e) => setDlType(e.target.value)}
                >
                  {DEADLINE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  id="dl-date"
                  label="Due date"
                  type="date"
                  value={dlDate}
                  onChange={(e) => setDlDate(e.target.value)}
                  className="font-mono tabular-nums"
                />
                {dlType === 'IEEE' ? (
                  <Select
                    id="dl-ieee"
                    label="IEEE time impact"
                    value={dlIeeeTag}
                    onChange={(e) => setDlIeeeTag(e.target.value)}
                  >
                    <option value="">None</option>
                    <option value="Quick">Quick</option>
                    <option value="Event Crunch">Event Crunch</option>
                  </Select>
                ) : (
                  <div />
                )}
              </div>
              {dlError ? <p className="text-xs text-risk">{dlError}</p> : null}
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={resetDeadlineModal}>
                  Cancel
                </Button>
                <Button type="submit">Save deadline</Button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
}

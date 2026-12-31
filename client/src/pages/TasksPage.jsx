import React, { useMemo, useState } from 'react';
import { Check, Circle, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useAppData } from '../context/AppDataContext.jsx';
import { addDaysDateOnly, formatShortDate } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';

const istDateFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function isoToISTDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : istDateFmt.format(d);
}

export default function TasksPage() {
  const { data, todayIST, upsertRecord, deleteRecord } = useAppData();
  const [view, setView] = useState('today'); // today | inbox | backlog | done
  const [title, setTitle] = useState('');
  const [energy, setEnergy] = useState('quick');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [ifThen, setIfThen] = useState('');
  const [ieeeTag, setIeeeTag] = useState('');
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [showAllOverdue, setShowAllOverdue] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [taskMsg, setTaskMsg] = useState('');
  const [taskErr, setTaskErr] = useState('');

  // Active tasks filter strictly by completedAt === null (Task.list has no 'done')
  const lists = useMemo(() => {
    const today = [];
    const inbox = [];
    const backlog = [];
    const done = [];
    const overdue = [];

    const yesterday = addDaysDateOnly(todayIST, -1);
    const doneCutoff = addDaysDateOnly(todayIST, -2);
    const backlogCutoff = addDaysDateOnly(todayIST, -30);

    for (const t of data.tasks) {
      if (t.completedAt) {
        const doneDate = isoToISTDate(t.completedAt);
        // Hide done tasks older than 2 days from the Done tab (heatmap keeps history)
        if (doneDate && doneDate < doneCutoff) {
          continue;
        }
        done.push(t);
        continue;
      }

      // Overdue only lasts 1 day (yesterday). Older unfinished tasks auto-move to backlog.
      const isYesterdayOverdue = Boolean(t.dueDate && t.dueDate === yesterday);
      const isStaleOverdue = Boolean(t.dueDate && t.dueDate < yesterday);

      if (isYesterdayOverdue) {
        overdue.push(t);
      }

      if (isStaleOverdue || t.list === 'backlog') {
        const refDate = t.dueDate || t.originalDueDate || isoToISTDate(t.clientUpdatedAt);
        // Auto-clear backlog items older than 30 days
        if (refDate && refDate <= backlogCutoff) {
          continue;
        }
        backlog.push(t);
      } else if (t.list === 'today') {
        if (!isYesterdayOverdue) today.push(t);
      } else {
        inbox.push(t);
      }
    }

    done.sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''));
    return { today, inbox, backlog, done, overdue };
  }, [data.tasks, todayIST]);

  const topThreeCount = useMemo(
    () =>
      data.tasks.filter(
        (t) => t.isTopThree && t.topThreeDate === todayIST
      ).length,
    [data.tasks, todayIST]
  );

  const handleAdd = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setTaskErr('Enter a task title first.');
      return;
    }
    const targetList = view === 'done' ? 'today' : view;
    upsertRecord('tasks', {
      title: clean,
      list: targetList,
      completedAt: null,
      isTopThree: false,
      topThreeDate: null,
      ifThenTrigger: ifThen.trim(),
      energy,
      priority,
      dueDate: dueDate || (targetList === 'today' ? todayIST : null),
      ieeeTag: ieeeTag || null,
    });
    setTitle('');
    setIfThen('');
    setDueDate('');
    setIeeeTag('');
    setTaskErr('');
    if (view === 'done') setView('today');
    setTaskMsg(`Added to ${targetList} ✓`);
    setTimeout(() => setTaskMsg(''), 2200);
  };

  const toggleDone = (task) => {
    upsertRecord('tasks', {
      ...task,
      completedAt: task.completedAt ? null : new Date().toISOString(),
    });
  };

  const toggleTopThree = (task) => {
    const alreadyToday = task.isTopThree && task.topThreeDate === todayIST;
    if (!alreadyToday && topThreeCount >= 3) {
      setTaskErr('Top 3 is already full for today — unpin one first.');
      setTimeout(() => setTaskErr(''), 3000);
      return;
    }
    setTaskErr('');
    upsertRecord('tasks', {
      ...task,
      list: alreadyToday ? task.list : 'today',
      isTopThree: !alreadyToday,
      topThreeDate: alreadyToday ? null : todayIST,
    });
  };

  const moveToToday = (task) => {
    upsertRecord('tasks', {
      ...task,
      list: 'today',
      originalDueDate: task.originalDueDate || task.dueDate || null,
      dueDate: todayIST,
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editTask || !editTask.title.trim()) return;
    upsertRecord('tasks', {
      ...editTask,
      title: editTask.title.trim(),
      ifThenTrigger: (editTask.ifThenTrigger || '').trim(),
      dueDate: editTask.dueDate || null,
      ieeeTag: editTask.ieeeTag || null,
    });
    setEditTask(null);
  };

  const visibleTasks = lists[view] || [];

  return (
    <div className="space-y-6">
      <div className="comic-card-red p-5">
        <Tag tone="red">Mission Board</Tag>
        <h1 className="mt-1.5 text-2xl font-bold text-ink">Tasks & Quests</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Pick up to three priorities for today. Yesterday’s Top 3 clear automatically at midnight.
        </p>
      </div>

      {/* Overdue rollover banner */}
      {lists.overdue.length > 0 && view !== 'done' ? (
        <section className="comic-card-gold p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">
              {lists.overdue.length} overdue task{lists.overdue.length === 1 ? '' : 's'}
            </h2>
            <button
              type="button"
              onClick={() => lists.overdue.forEach((t) => moveToToday(t))}
              className="min-h-[36px] px-2 text-xs font-bold text-accent hover:underline"
            >
              Roll all to today
            </button>
          </div>
          <ul className="divide-y divide-border/50">
            {(showAllOverdue ? lists.overdue : lists.overdue.slice(0, 5)).map((t) => (
              <li key={t.clientId} className="flex items-center justify-between gap-2 py-2 text-xs">
                <span className="min-w-0 flex-1 truncate text-ink">{t.title}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-risk tabular-nums">
                    {formatShortDate(t.dueDate)}
                  </span>
                  <button
                    type="button"
                    onClick={() => moveToToday(t)}
                    className="min-h-[36px] rounded-lg px-2 font-bold text-accent hover:bg-surface-muted"
                  >
                    Do today
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {lists.overdue.length > 5 ? (
            <button
              type="button"
              onClick={() => setShowAllOverdue((v) => !v)}
              className="min-h-[36px] px-1 text-xs font-bold text-accent hover:underline"
            >
              {showAllOverdue ? 'Show fewer' : `Show all ${lists.overdue.length} overdue`}
            </button>
          ) : null}
        </section>
      ) : null}

      {/* Add form (quick capture by default, optional details collapsed) */}
      <form onSubmit={handleAdd} className="comic-card p-4 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              id="task-title"
              label="New task"
              placeholder="Finish 2 OOPs questions, submit lab record…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <Button type="submit" className="shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add task
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMoreOptions((v) => !v)}
            className="text-xs font-bold text-accent hover:underline"
          >
            {showMoreOptions ? '− Hide options' : '+ More options (priority, due, if–then)'}
          </button>
          <div className="flex items-center gap-3">
            {taskErr ? (
              <span role="alert" className="text-xs font-bold text-risk">
                {taskErr}
              </span>
            ) : null}
            {taskMsg ? (
              <span role="status" aria-live="polite" className="text-xs font-bold text-safe">
                {taskMsg}
              </span>
            ) : null}
          </div>
        </div>
        {showMoreOptions ? (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="grid gap-3 sm:grid-cols-4">
              <Select id="task-energy" label="Energy" value={energy} onChange={(e) => setEnergy(e.target.value)}>
                <option value="quick">Quick (&lt;15m)</option>
                <option value="deep">Deep work</option>
              </Select>
              <Select id="task-prio" label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
              <Input
                id="task-due"
                label="Due date (optional)"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="font-mono tabular-nums"
              />
              <Select id="task-ieee" label="IEEE tag" value={ieeeTag} onChange={(e) => setIeeeTag(e.target.value)}>
                <option value="">None</option>
                <option value="Quick">Quick</option>
                <option value="Event Crunch">Event Crunch</option>
              </Select>
            </div>
            <Input
              id="task-ifthen"
              label="If–then plan (optional)"
              placeholder="If it is 8:30 PM after dinner, then I will do this for 30 min"
              value={ifThen}
              onChange={(e) => setIfThen(e.target.value)}
            />
          </div>
        ) : null}
      </form>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'today', label: 'Today', count: lists.today.length },
          { id: 'inbox', label: 'Inbox', count: lists.inbox.length },
          { id: 'backlog', label: 'Backlog', count: lists.backlog.length },
          { id: 'done', label: 'Done', count: lists.done.length },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setView(tab.id)}
            className={`min-h-[38px] rounded-xl border-2 px-3.5 text-xs font-bold comic-press ${
              view === tab.id
                ? 'border-[#0A0A0C] bg-[#2563EB] text-white shadow-comic-sm'
                : 'border-border bg-surface text-ink-soft hover:text-ink'
            }`}
          >
            {tab.label} <span className="font-mono tabular-nums">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Task list */}
      {visibleTasks.length === 0 ? (
        <p className="comic-card p-5 text-sm text-ink-soft">
          Nothing in {view}.
        </p>
      ) : (
        <ul className="comic-card divide-y divide-border px-4">
          {visibleTasks.map((task) => {
            const isDone = Boolean(task.completedAt);
            const isTop = task.isTopThree && task.topThreeDate === todayIST && !isDone;
            return (
              <li
                key={task.clientId}
                className={`flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3 ${isDone ? 'opacity-65' : ''}`}
              >
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleDone(task)}
                    aria-label={isDone ? `Restore ${task.title}` : `Complete ${task.title}`}
                    className="-ml-2 -mt-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted hover:text-accent"
                  >
                    {isDone ? <Check className="h-5 w-5 text-safe" /> : <Circle className="h-5 w-5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium break-words text-ink ${isDone ? 'line-through' : ''}`}>
                      {task.title}
                    </p>
                    {task.ifThenTrigger ? (
                      <p className="mt-0.5 text-xs text-ink-soft">{task.ifThenTrigger}</p>
                    ) : null}
                    <p className="mt-1 text-xs text-ink-soft">
                      {task.energy === 'deep' ? 'Deep work' : 'Quick'} · {task.priority}
                      {task.dueDate ? ` · ${formatShortDate(task.dueDate)}` : ''}
                      {task.ieeeTag ? ` · IEEE ${task.ieeeTag}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                  {!isDone ? (
                    <button
                      type="button"
                      onClick={() => toggleTopThree(task)}
                      aria-label={isTop ? 'Remove from today top 3' : 'Pin to today top 3'}
                      title={
                        !isTop && topThreeCount >= 3
                          ? 'Top 3 is full for today'
                          : isTop
                            ? 'Unpin from Top 3'
                            : 'Pin to Top 3'
                      }
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${
                        isTop
                          ? 'text-warn bg-warn/10'
                          : 'text-ink-soft hover:bg-surface-muted hover:text-ink'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isTop ? 'fill-current' : ''}`} />
                    </button>
                  ) : null}
                  {!isDone && task.list !== 'today' ? (
                    <button
                      type="button"
                      onClick={() => moveToToday(task)}
                      className="min-h-[40px] rounded-lg border border-border bg-surface-muted px-3 text-xs font-bold text-accent hover:bg-surface"
                    >
                      Today
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setEditTask({ ...task })}
                    aria-label={`Edit ${task.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-surface-muted hover:text-ink"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRecord('tasks', task.clientId)}
                    aria-label={`Delete ${task.title}`}
                    className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk sm:ml-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={Boolean(editTask)} onClose={() => setEditTask(null)} title="Edit task">
        {editTask ? (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <Input
              id="edit-task-title"
              label="Title"
              value={editTask.title}
              onChange={(e) => setEditTask((p) => ({ ...p, title: e.target.value }))}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                id="edit-task-energy"
                label="Energy"
                value={editTask.energy || 'quick'}
                onChange={(e) => setEditTask((p) => ({ ...p, energy: e.target.value }))}
              >
                <option value="quick">Quick (&lt;15m)</option>
                <option value="deep">Deep work</option>
              </Select>
              <Select
                id="edit-task-prio"
                label="Priority"
                value={editTask.priority || 'medium'}
                onChange={(e) => setEditTask((p) => ({ ...p, priority: e.target.value }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
              <Input
                id="edit-task-due"
                label="Due date"
                type="date"
                value={editTask.dueDate || ''}
                onChange={(e) => setEditTask((p) => ({ ...p, dueDate: e.target.value }))}
                className="font-mono tabular-nums"
              />
              <Select
                id="edit-task-ieee"
                label="IEEE tag"
                value={editTask.ieeeTag || ''}
                onChange={(e) => setEditTask((p) => ({ ...p, ieeeTag: e.target.value }))}
              >
                <option value="">None</option>
                <option value="Quick">Quick</option>
                <option value="Event Crunch">Event Crunch</option>
              </Select>
            </div>
            <Input
              id="edit-task-ifthen"
              label="If–then plan (optional)"
              value={editTask.ifThenTrigger || ''}
              onChange={(e) => setEditTask((p) => ({ ...p, ifThenTrigger: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditTask(null)}>
                Cancel
              </Button>
              <Button type="submit">Save task</Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}

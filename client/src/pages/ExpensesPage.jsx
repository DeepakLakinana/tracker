import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppData } from '../context/AppDataContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { computeBudgetStats, formatPaise, parseRupeesToPaise } from '../utils/money.js';
import { addDaysDateOnly, formatMonthLabel, formatShortDate } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';

const CATEGORIES = ['Food/Mess', 'Travel', 'College/Xerox', 'Outings', 'Misc'];
const BAR_COLORS = ['#E62429', '#2563EB', '#FACC15', '#22C55E', '#60A5FA'];
const OWE_GROUPS = ['IEEE Reimbursement', 'Roommate / Friend', 'Other'];

export default function ExpensesPage() {
  const { data, settings, todayIST, upsertRecord, deleteRecord } = useAppData();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const chartTickColor = isDark ? '#B8AEA9' : '#524B47';
  const chartAxisColor = isDark ? '#5A2327' : '#18181B';
  const chartTooltipStyle = {
    background: isDark ? '#141113' : '#FFFFFF',
    border: isDark ? '2px solid #E62429' : '2px solid #18181B',
    borderRadius: 10,
    color: isDark ? '#F7F7F5' : '#111114',
    fontFamily: 'JetBrains Mono',
    fontSize: 12,
  };
  const [section, setSection] = useState('expenses');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateScope, setDateScope] = useState('today'); // today | 7d | all | custom
  const [customDate, setCustomDate] = useState(todayIST);
  const [oweModalOpen, setOweModalOpen] = useState(false);

  const [amount, setAmount] = useState('');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Food/Mess');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [spentDate, setSpentDate] = useState(todayIST);
  const [expError, setExpError] = useState('');
  const [expSaved, setExpSaved] = useState('');

  const [personName, setPersonName] = useState('');
  const [oweGroup, setOweGroup] = useState('IEEE Reimbursement');
  const [direction, setDirection] = useState('owed_to_me');
  const [oweAmount, setOweAmount] = useState('');
  const [oweItem, setOweItem] = useState('');
  const [oweDate, setOweDate] = useState(todayIST);
  const [oweError, setOweError] = useState('');

  const budget = useMemo(
    () => computeBudgetStats(data.expenses, settings.monthlyBudgetPaise, todayIST),
    [data.expenses, settings.monthlyBudgetPaise, todayIST]
  );

  const allSortedExpenses = useMemo(
    () =>
      data.expenses
        .filter((e) => typeof e.spentDate === 'string')
        .sort(
          (a, b) =>
            b.spentDate.localeCompare(a.spentDate) ||
            (b.clientUpdatedAt || '').localeCompare(a.clientUpdatedAt || '')
        ),
    [data.expenses]
  );

  const monthExpenses = useMemo(
    () => allSortedExpenses.filter((e) => e.spentDate.startsWith(budget.currentMonth)),
    [allSortedExpenses, budget.currentMonth]
  );

  const visibleExpenses = useMemo(() => {
    const sevenDaysAgo = addDaysDateOnly(todayIST, -6);
    const source = dateScope === 'all' ? monthExpenses : allSortedExpenses;
    return source.filter((e) => {
      if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
      if (dateScope === 'today') return e.spentDate === todayIST;
      if (dateScope === '7d') return e.spentDate >= sevenDaysAgo && e.spentDate <= todayIST;
      if (dateScope === 'custom') return e.spentDate === customDate;
      return true;
    });
  }, [allSortedExpenses, categoryFilter, customDate, dateScope, monthExpenses, todayIST]);

  const groupedByDate = useMemo(() => {
    const map = new Map();
    for (const exp of visibleExpenses) {
      if (!map.has(exp.spentDate)) {
        map.set(exp.spentDate, { date: exp.spentDate, totalPaise: 0, items: [] });
      }
      const group = map.get(exp.spentDate);
      group.totalPaise += exp.amountPaise;
      group.items.push(exp);
    }
    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [visibleExpenses]);

  const categoryChartData = useMemo(() => {
    const map = new Map();
    for (const c of CATEGORIES) map.set(c, 0);
    for (const e of monthExpenses) {
      map.set(e.category, (map.get(e.category) || 0) + e.amountPaise);
    }
    return CATEGORIES.map((name, i) => ({
      name: name.replace('/Mess', '').replace('/Xerox', ''),
      fullName: name,
      rupees: Math.round((map.get(name) || 0) / 100),
      totalPaise: map.get(name) || 0,
      color: BAR_COLORS[i % BAR_COLORS.length],
    }));
  }, [monthExpenses]);

  const dailyChartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = addDaysDateOnly(todayIST, -i);
      const totalPaise = data.expenses
        .filter((e) => e.spentDate === date)
        .reduce((s, e) => s + e.amountPaise, 0);
      days.push({
        day: date.slice(8, 10),
        date,
        rupees: Math.round(totalPaise / 100),
        totalPaise,
      });
    }
    return days;
  }, [data.expenses, todayIST]);

  const oweStats = useMemo(() => {
    let owedToMe = 0;
    let iOwe = 0;
    let ieeePending = 0;
    for (const o of data.owes) {
      if (o.status === 'settled') continue;
      if (o.direction === 'owed_to_me') {
        owedToMe += o.amountPaise;
        if (o.group === 'IEEE Reimbursement') ieeePending += o.amountPaise;
      } else {
        iOwe += o.amountPaise;
      }
    }
    return { owedToMe, iOwe, ieeePending };
  }, [data.owes]);

  const sortedOwes = useMemo(
    () =>
      [...data.owes].sort((a, b) => {
        if (a.status === 'settled' && b.status !== 'settled') return 1;
        if (a.status !== 'settled' && b.status === 'settled') return -1;
        return b.date.localeCompare(a.date);
      }),
    [data.owes]
  );

  const handleAddExpense = (e) => {
    e.preventDefault();
    const amountPaise = parseRupeesToPaise(amount);
    if (!amountPaise) {
      setExpError('Enter an amount greater than ₹0.');
      return;
    }
    if (!itemName.trim()) {
      setExpError('Add what you bought.');
      return;
    }
    upsertRecord('expenses', {
      amountPaise,
      category,
      itemName: itemName.trim(),
      paymentMode,
      note: '',
      spentDate,
    });
    const savedForDate = spentDate;
    setAmount('');
    setItemName('');
    setSpentDate(todayIST);
    setExpError('');
    setCategoryFilter('All');
    if (savedForDate !== todayIST && dateScope === 'today') {
      setCustomDate(savedForDate);
      setDateScope('custom');
    }
    setExpSaved(savedForDate !== todayIST ? `Saved (${formatShortDate(savedForDate)}) ✓` : 'Saved ✓');
    setTimeout(() => setExpSaved(''), 2200);
  };

  const handleAddOwe = (e) => {
    e.preventDefault();
    const amountPaise = parseRupeesToPaise(oweAmount);
    if (!amountPaise) {
      setOweError('Enter a valid amount.');
      return;
    }
    if (!personName.trim() || !oweItem.trim()) {
      setOweError('Fill in both name/source and reason.');
      return;
    }
    upsertRecord('owes', {
      personName: personName.trim(),
      group: oweGroup,
      direction,
      amountPaise,
      itemName: oweItem.trim(),
      date: oweDate,
      status: 'pending',
      settledAt: null,
    });
    setPersonName('');
    setOweAmount('');
    setOweItem('');
    setOweDate(todayIST);
    setOweError('');
    setOweModalOpen(false);
  };

  const cycleOweStatus = (owe) => {
    const nextStatus =
      owe.status === 'pending' ? 'reminded' : owe.status === 'reminded' ? 'settled' : 'pending';
    upsertRecord('owes', {
      ...owe,
      status: nextStatus,
      settledAt: nextStatus === 'settled' ? new Date().toISOString() : null,
    });
  };

  const isOverToday = budget.leftTodayPaise < 0;
  const isOverMonth = budget.remainingMonthPaise < 0;
  const spentPct =
    budget.monthlyBudgetPaise === 0
      ? 100
      : Math.min(100, Math.round((budget.totalSpentMonthPaise / budget.monthlyBudgetPaise) * 100));

  return (
    <div className="space-y-6">
      <div className="comic-card-blue p-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Tag tone="blue">{formatMonthLabel(budget.currentMonth)}</Tag>
          <h1 className="mt-1.5 text-2xl font-bold text-ink">Expenses & Who Owes Me</h1>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSection('expenses')}
            className={`min-h-[38px] rounded-xl border-2 px-4 text-xs font-bold comic-press ${
              section === 'expenses'
                ? 'border-[#0A0A0C] bg-[#2563EB] text-white shadow-comic-sm'
                : 'border-border bg-surface-muted text-ink-soft'
            }`}
          >
            Expenses
          </button>
          <button
            type="button"
            onClick={() => setSection('owes')}
            className={`min-h-[38px] rounded-xl border-2 px-4 text-xs font-bold comic-press ${
              section === 'owes'
                ? 'border-[#0A0A0C] bg-[#E62429] text-white shadow-comic-sm'
                : 'border-border bg-surface-muted text-ink-soft'
            }`}
          >
            Who Owes Me
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="comic-card p-3.5 sm:p-4 min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase text-ink-soft">Safe / day</p>
          <p className={`mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums truncate ${budget.safeToSpendPerDayPaise < 0 ? 'text-risk' : 'text-ink'}`}>
            {formatPaise(budget.safeToSpendPerDayPaise)}
          </p>
          <p className="text-xs text-ink-soft">{budget.daysLeftIncludingToday}d left incl. today</p>
        </div>
        <div className={isOverToday ? 'comic-card-red p-3.5 sm:p-4 min-w-0' : 'comic-card p-3.5 sm:p-4 min-w-0'}>
          <p className="font-mono text-[10px] font-bold uppercase text-ink-soft">
            {isOverToday ? 'Over today' : 'Left today'}
          </p>
          <p className={`mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums truncate ${isOverToday ? 'text-risk' : 'text-safe'}`}>
            {isOverToday ? formatPaise(Math.abs(budget.leftTodayPaise)) : formatPaise(budget.leftTodayPaise)}
          </p>
          <p className="text-xs text-ink-soft tabular-nums truncate">Spent {formatPaise(budget.spentTodayPaise)}</p>
        </div>
        <div className="comic-card p-3.5 sm:p-4 min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase text-ink-soft">Month spent</p>
          <p className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums truncate text-ink">
            {formatPaise(budget.totalSpentMonthPaise)}
          </p>
          <p className="text-xs text-ink-soft tabular-nums truncate">of {formatPaise(budget.monthlyBudgetPaise)}</p>
        </div>
        <div className="comic-card-gold p-3.5 sm:p-4 min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase text-ink-soft">IEEE Pending</p>
          <p className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums truncate text-warn">
            {formatPaise(oweStats.ieeePending)}
          </p>
          <p className="text-xs text-ink-soft tabular-nums truncate">Total owed {formatPaise(oweStats.owedToMe)}</p>
        </div>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#0A0A0C] bg-surface-muted">
        <div
          className={`h-full transition-[width] ${isOverMonth ? 'bg-[#E62429]' : 'bg-[#2563EB]'}`}
          style={{ width: `${spentPct}%` }}
        />
      </div>

      {section === 'expenses' ? (
        <div className="space-y-5">
          {/* Interactive Recharts Row */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="comic-card p-4 space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink">
                Spend by Category (₹)
              </h2>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <XAxis dataKey="name" interval={0} tick={{ fill: chartTickColor, fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: chartAxisColor }} tickLine={false} />
                    <YAxis width={46} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v)} tick={{ fill: chartTickColor, fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: isDark ? 'rgba(230,36,41,0.12)' : 'rgba(230,36,41,0.08)' }}
                      contentStyle={chartTooltipStyle}
                      itemStyle={{ color: isDark ? '#F7F7F5' : '#111114', fontWeight: 700 }}
                      labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || _label}
                      formatter={(val) => [`₹${val}`, 'Spent']}
                    />
                    <Bar dataKey="rupees" maxBarSize={48} radius={[6, 6, 0, 0]} stroke="#0A0A0C" strokeWidth={2}>
                      {categoryChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="comic-card p-4 space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink">
                Last 7 Days Spend (₹)
              </h2>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <XAxis dataKey="day" tick={{ fill: chartTickColor, fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: chartAxisColor }} tickLine={false} />
                    <YAxis width={46} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v)} tick={{ fill: chartTickColor, fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: isDark ? 'rgba(230,36,41,0.12)' : 'rgba(230,36,41,0.08)' }}
                      contentStyle={chartTooltipStyle}
                      itemStyle={{ color: isDark ? '#F7F7F5' : '#111114', fontWeight: 700 }}
                      labelFormatter={(_label, payload) => {
                        const d = payload?.[0]?.payload?.date;
                        return d ? formatShortDate(d) : _label;
                      }}
                      formatter={(val) => [`₹${val}`, 'Spent']}
                    />
                    <Bar dataKey="rupees" maxBarSize={48} fill="#E62429" radius={[6, 6, 0, 0]} stroke="#0A0A0C" strokeWidth={2} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1fr_1.35fr] xl:items-start">
            {/* Left: Quick log expense */}
            <form onSubmit={handleAddExpense} className="comic-card p-4 space-y-3 xl:sticky xl:top-24">
              <h2 className="text-sm font-bold text-ink">Quick log expense</h2>
              <div className="grid gap-3 grid-cols-[110px_1fr]">
                <Input id="exp-amount" label="Amount (₹)" type="number" inputMode="decimal" step="0.01" min="0.01" placeholder="60" value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono tabular-nums" />
                <Input id="exp-item" label="Item bought" placeholder="Masala dosa, tea…" value={itemName} onChange={(e) => setItemName(e.target.value)} />
              </div>
              <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                <Select id="exp-cat" label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
                <Select id="exp-mode" label="Mode" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                </Select>
              </div>
              <Input id="exp-date" label="Date" type="date" value={spentDate} onChange={(e) => setSpentDate(e.target.value)} className="font-mono tabular-nums" />
              {expError ? <p className="text-xs font-medium text-risk">{expError}</p> : null}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button type="submit" className="w-full sm:w-auto">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Save expense
                </Button>
                {expSaved ? (
                  <span role="status" aria-live="polite" className="text-xs font-bold text-safe">
                    {expSaved}
                  </span>
                ) : null}
              </div>
            </form>

            {/* Right: Transactions with compact filter row */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={dateScope}
                  onChange={(e) => setDateScope(e.target.value)}
                  aria-label="Filter transactions by date range"
                  className="min-h-[38px] rounded-xl border-2 border-border bg-surface px-3 text-xs font-bold text-ink"
                >
                  <option value="today">Today</option>
                  <option value="7d">Last 7 days</option>
                  <option value="all">All month</option>
                  <option value="custom">Pick date…</option>
                </select>

                {dateScope === 'custom' ? (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    aria-label="Pick transaction date"
                    className="min-h-[38px] rounded-xl border-2 border-border bg-surface-muted px-2.5 font-mono text-xs text-ink tabular-nums"
                  />
                ) : null}

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter transactions by category"
                  className="min-h-[38px] rounded-xl border-2 border-border bg-surface px-3 text-xs font-bold text-ink"
                >
                  <option value="All">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {groupedByDate.length === 0 ? (
                <p className="comic-card p-5 text-sm text-ink-soft">No expenses logged for this date/filter.</p>
              ) : (
                <div className="space-y-3">
                  {groupedByDate.map((group) => (
                    <section key={group.date} className="comic-card overflow-hidden">
                      <div className="flex items-center justify-between border-b border-border bg-surface-muted/70 px-4 py-2 text-xs">
                        <span className="font-mono font-bold text-ink">
                          {group.date === todayIST ? `Today · ${formatShortDate(group.date)}` : formatShortDate(group.date)}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-accent">
                          {formatPaise(group.totalPaise)}
                        </span>
                      </div>
                      <div className="divide-y divide-border">
                        {group.items.map((exp) => (
                          <div key={exp.clientId} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                            <div className="min-w-0">
                              <p className="truncate font-bold text-ink">{exp.itemName}</p>
                              <p className="text-xs text-ink-soft">
                                {exp.category} · {exp.paymentMode}
                                {exp.note ? ` · ${exp.note}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono font-bold tabular-nums text-ink">{formatPaise(exp.amountPaise)}</span>
                              <button type="button" onClick={() => deleteRecord('expenses', exp.clientId)} aria-label={`Delete ${exp.itemName}`} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm">
              <span className="text-accent font-bold">Owed to me: {formatPaise(oweStats.owedToMe)}</span>
              <span className="text-warn font-bold">I owe: {formatPaise(oweStats.iOwe)}</span>
            </div>
            <Button variant="red" onClick={() => setOweModalOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add split / claim
            </Button>
          </div>

          {sortedOwes.length === 0 ? (
            <p className="comic-card p-5 text-sm text-ink-soft">Nothing pending for IEEE or roommate splits.</p>
          ) : (
            <div className="comic-card divide-y divide-border">
              {sortedOwes.map((owe) => {
                const settled = owe.status === 'settled';
                return (
                  <div
                    key={owe.clientId}
                    className={`flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${settled ? 'opacity-60' : ''}`}
                  >
                    <div className="min-w-0">
                      <p className={`text-sm font-bold text-ink ${settled ? 'line-through' : ''}`}>
                        {owe.personName} · {owe.itemName}
                      </p>
                      <p className="text-xs text-ink-soft">
                        {owe.group} · {owe.direction === 'owed_to_me' ? 'Owed to me' : 'I owe'} ·{' '}
                        <span className="font-mono tabular-nums">{formatShortDate(owe.date)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm font-bold tabular-nums text-ink">{formatPaise(owe.amountPaise)}</span>
                      <button
                        type="button"
                        onClick={() => cycleOweStatus(owe)}
                        className="inline-flex min-h-[40px] items-center px-1 transition-transform active:scale-95"
                      >
                        <Tag tone={settled ? 'safe' : owe.status === 'reminded' ? 'gold' : 'red'}>
                          {settled ? <Check className="h-3 w-3" /> : null}
                          {owe.status}
                        </Tag>
                      </button>
                      <button type="button" onClick={() => deleteRecord('owes', owe.clientId)} aria-label={`Delete ${owe.itemName}`} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Modal
            open={oweModalOpen}
            onClose={() => {
              setOweModalOpen(false);
              setOweError('');
              setOweDate(todayIST);
            }}
            title="Add split / reimbursement"
          >
            <form onSubmit={handleAddOwe} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select id="owe-group" label="Group" value={oweGroup} onChange={(e) => setOweGroup(e.target.value)}>
                  {OWE_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </Select>
                <Select id="owe-dir" label="Direction" value={direction} onChange={(e) => setDirection(e.target.value)}>
                  <option value="owed_to_me">Owed to me</option>
                  <option value="i_owe">I owe</option>
                </Select>
              </div>
              <Input id="owe-person" label="Person / source" placeholder="IEEE Chapter, Roommate…" value={personName} onChange={(e) => setPersonName(e.target.value)} />
              <Input id="owe-item" label="What was it for?" placeholder="Event printouts, groceries…" value={oweItem} onChange={(e) => setOweItem(e.target.value)} />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input id="owe-amount" label="Amount (₹)" type="number" inputMode="decimal" step="0.01" min="0.01" placeholder="480" value={oweAmount} onChange={(e) => setOweAmount(e.target.value)} className="font-mono tabular-nums" />
                <Input id="owe-date" label="Date" type="date" value={oweDate} onChange={(e) => setOweDate(e.target.value)} className="font-mono tabular-nums" />
              </div>
              {oweError ? <p className="text-xs font-medium text-risk">{oweError}</p> : null}
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setOweModalOpen(false)}>Cancel</Button>
                <Button type="submit">Save entry</Button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
}

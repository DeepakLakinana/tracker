import React, { useState } from 'react';
import {
  CheckSquare,
  Code2,
  Home,
  Moon,
  MoonStar,
  Plus,
  Settings,
  Shield,
  Sun,
  Timer,
  Wallet,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAppData } from '../context/AppDataContext.jsx';
import { SyncBadge } from '../components/ui.jsx';
import { QuickExpenseModal } from '../components/QuickExpenseModal.jsx';
import { ReAuthModal } from '../components/ReAuthModal.jsx';
import { FocusTimerModal } from '../components/FocusTimer.jsx';
import { NightlyResetModal } from '../components/NightlyResetModal.jsx';
import { SpiderBackdrop } from '../components/SpiderBackdrop.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Spider HQ', shortLabel: 'HQ', icon: Home },
  { id: 'dsa', label: 'DSA', shortLabel: 'DSA', icon: Code2 },
  { id: 'expenses', label: 'Stash & Owes', shortLabel: 'Money', icon: Wallet },
  { id: 'attendance', label: '85% Shield', shortLabel: '85%', icon: Shield },
  { id: 'tasks', label: 'Missions', shortLabel: 'Tasks', icon: CheckSquare },
  { id: 'settings', label: 'Suit Lab', shortLabel: 'Lab', icon: Settings },
];

const MOBILE_NAV = [
  NAV_ITEMS[0],
  NAV_ITEMS[1],
  NAV_ITEMS[2],
  NAV_ITEMS[5],
];

export function AppShell({ activeTab, onChangeTab, children }) {
  const { theme, toggleTheme } = useTheme();
  const { isDemoMode, authExpired, exitDemoMode } = useAuth();
  const { todayIST, pendingCount, syncState, syncNow } = useAppData();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [timerStatus, setTimerStatus] = useState({ running: false, mm: '25', ss: '00' });

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Bench';

  return (
    <div className="relative min-h-[100dvh] text-ink">
      <SpiderBackdrop />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:border-2 focus:border-[#0A0A0C] focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to content
      </a>

      {isDemoMode ? (
        <div className="relative z-20 flex items-center justify-between gap-3 border-b-2 border-[#0A0A0C] bg-[#FACC15] px-4 py-1.5 text-xs font-bold text-[#0A0A0C]">
          <span>DEMO UNIVERSE (LOCAL ONLY) — sample quests loaded, nothing syncs to cloud.</span>
          <button
            type="button"
            onClick={exitDemoMode}
            className="underline whitespace-nowrap"
          >
            Sign in
          </button>
        </div>
      ) : null}

      <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-[1440px] 2xl:border-x-2 2xl:border-border/50">
        {/* Desktop Neo-Brutalist Left Rail (sticky viewport-locked) */}
        <aside className="hidden w-60 shrink-0 flex-col border-r-2 border-border bg-surface/95 backdrop-blur-md px-3.5 py-5 lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:self-start lg:overflow-y-auto">
          <div className="mb-6 flex items-center gap-3 px-1">
            <img src="/spider-eyes.jpg" alt="" width="36" height="36" className="h-9 w-9 rounded-xl border-2 border-[#FF2A85] object-cover shadow-[2px_2px_0_#FF2A85]" />
            <div>
              <p className="spider-title-pop text-lg font-bold leading-none tracking-tight text-ink">BENCH</p>
              <p className="mt-0.5 font-mono text-[10px] font-bold uppercase text-[#15803D] dark:text-[#22FF4B]">
                Earth-3rd Sem
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex-1 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl border-2 px-3 text-sm font-bold transition-colors ${
                    active
                      ? 'border-[#0A0A0C] bg-[#E62429] text-white shadow-comic-sm'
                      : 'border-transparent text-ink-soft hover:border-border hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-5 space-y-2 border-t-2 border-border pt-4">
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0A0A0C] bg-[#2563EB] px-3 text-sm font-bold text-white shadow-comic-sm comic-press hover:bg-[#1D4ED8]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log ₹ Expense
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTimerOpen(true)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border-2 border-border bg-surface-muted text-xs font-bold text-ink comic-press"
              >
                <Timer className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Timer
              </button>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border-2 border-border bg-surface-muted text-xs font-bold text-ink comic-press"
              >
                <MoonStar className="h-3.5 w-3.5 text-warn" aria-hidden="true" />
                Reset
              </button>
            </div>
            <p className="pt-1 text-center font-mono text-[10px] font-semibold text-ink-soft">
              IST {todayIST}
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-0 z-30 border-b-2 border-border bg-surface/95 backdrop-blur-md">
            <header className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5 lg:px-7">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex items-center shrink-0 lg:hidden">
                  <img src="/spider-eyes.jpg" alt="" width="28" height="28" className="h-7 w-7 rounded-lg border-2 border-[#FF2A85] object-cover" />
                </div>
                <span className="truncate text-sm font-bold tracking-tight text-ink lg:text-base">
                  {activeNavLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {timerStatus.running && !timerOpen ? (
                  <button
                    type="button"
                    onClick={() => setTimerOpen(true)}
                    aria-label="Focus timer running — open"
                    className="inline-flex h-10 items-center gap-1 rounded-lg border-2 border-[#0A0A0C] bg-[#E62429] px-2 font-mono text-xs font-bold text-white shadow-comic-sm comic-press tabular-nums"
                  >
                    <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                    {timerStatus.mm}:{timerStatus.ss}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTimerOpen(true)}
                    aria-label="Open focus timer"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-border bg-surface text-accent shadow-comic-sm comic-press lg:hidden"
                  >
                    <Timer className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setResetOpen(true)}
                  aria-label="Open nightly reset"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-border bg-surface text-warn shadow-comic-sm comic-press lg:hidden"
                >
                  <MoonStar className="h-4 w-4" />
                </button>

                <SyncBadge
                  isDemoMode={isDemoMode}
                  authExpired={authExpired}
                  pendingCount={pendingCount}
                  syncState={syncState}
                  onClick={syncNow}
                />

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-border bg-surface text-ink-soft shadow-comic-sm comic-press hover:text-ink"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </header>

            {/* Compact mobile secondary tabs pill bar for Attendance + Tasks */}
            <div className="flex items-center gap-2 border-t border-border/60 px-3 py-2 sm:px-4 lg:hidden">
              <button
                type="button"
                onClick={() => onChangeTab('attendance')}
                className={`min-h-[40px] rounded-lg border-2 px-3.5 text-xs font-bold ${
                  activeTab === 'attendance'
                    ? 'border-[#0A0A0C] bg-[#E62429] text-white'
                    : 'border-border bg-surface-muted text-ink-soft'
                }`}
              >
                85% Shield
              </button>
              <button
                type="button"
                onClick={() => onChangeTab('tasks')}
                className={`min-h-[40px] rounded-lg border-2 px-3.5 text-xs font-bold ${
                  activeTab === 'tasks'
                    ? 'border-[#0A0A0C] bg-[#2563EB] text-white'
                    : 'border-border bg-surface-muted text-ink-soft'
                }`}
              >
                Missions
              </button>
            </div>
          </div>

          <main
            id="main-content"
            className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-[calc(9.5rem+env(safe-area-inset-bottom))] lg:px-7 lg:pb-12"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Floating + ₹ Button */}
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        aria-label="Log expense"
        className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex h-12 items-center gap-1 rounded-2xl border-2 border-[#0A0A0C] bg-[#E62429] px-4 font-mono text-sm font-bold text-white shadow-comic comic-press lg:hidden"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>₹</span>
      </button>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t-2 border-border bg-surface/95 backdrop-blur-md safe-pb lg:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-bold ${
                active ? 'text-[#C81E23] dark:text-[#FF5A5F]' : 'text-ink-soft'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.shortLabel || item.label}</span>
            </button>
          );
        })}
      </nav>

      <QuickExpenseModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      <FocusTimerModal open={timerOpen} onClose={() => setTimerOpen(false)} onTick={setTimerStatus} />
      <NightlyResetModal open={resetOpen} onClose={() => setResetOpen(false)} />
      <ReAuthModal />
    </div>
  );
}

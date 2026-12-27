import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Moon, Sun, Zap } from 'lucide-react';
import { Button, Input, Tag } from '../components/ui.jsx';
import { WebCorner } from '../components/WebCorner.jsx';
import { SpiderBackdrop } from '../components/SpiderBackdrop.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { apiFetch } from '../api/client.js';

export default function AuthPage() {
  const { login, register, enterDemoMode } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState('login');
  const [allowSignup, setAllowSignup] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch('/api/auth/config')
      .then((cfg) => {
        if (cfg && cfg.allowSignup === false) {
          setAllowSignup(false);
          setTab('login');
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
    } catch (err) {
      setError(err.message || 'Could not authenticate.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen px-4 py-8 flex flex-col justify-between">
      <SpiderBackdrop />
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/spider-eyes.jpg" alt="" width="36" height="36" className="h-9 w-9 rounded-xl border-2 border-[#FF2A85] object-cover shadow-[2px_2px_0_#FF2A85]" />
          <div>
            <p className="spider-title-pop text-base font-bold leading-none text-ink">BENCH</p>
            <p className="font-mono text-[10px] font-bold uppercase text-[#15803D] dark:text-[#22FF4B]">Spider-Glitch HQ</p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-border bg-surface text-ink-soft shadow-comic-sm comic-press hover:text-ink"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <main className="relative z-10 overflow-hidden mx-auto my-8 w-full max-w-md comic-card-red p-6 sm:p-8">
        <WebCorner className="absolute right-0 top-0 h-36 w-36 text-[#E62429]/25" />

        <div className="relative space-y-2 pb-5 border-b-2 border-border">
          <Tag tone="red">
            <Zap className="h-3 w-3" aria-hidden="true" />
            Spider-Verse Edition
          </Tag>
          <h1 className="spider-title-pop text-3xl font-bold tracking-tight text-ink">
            {tab === 'login' ? 'Enter HQ.' : 'Create your suit.'}
          </h1>
          <p className="text-sm text-ink-soft">
            Expenses, IEEE owes, 3rd sem exams, Apna College Java DSA, and 85% attendance in one punchy dashboard.
          </p>
        </div>

        {allowSignup ? (
          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border-2 border-border bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`min-h-[38px] rounded-lg text-sm font-bold transition-colors ${
                tab === 'login' ? 'bg-[#2563EB] text-white' : 'text-ink-soft hover:text-ink'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`min-h-[38px] rounded-lg text-sm font-bold transition-colors ${
                tab === 'register' ? 'bg-[#2563EB] text-white' : 'text-ink-soft hover:text-ink'
              }`}
            >
              Sign up
            </button>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {tab === 'register' ? (
            <Input id="auth-name" label="Name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
          ) : null}
          <Input id="auth-email" label="Email" type="email" spellCheck={false} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <div className="relative">
            <Input
              id="auth-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={tab === 'register' ? 'At least 8 characters' : 'Your password'}
              minLength={tab === 'register' ? 8 : undefined}
              required
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute bottom-0 right-0 inline-flex h-[42px] w-[42px] items-center justify-center text-ink-soft hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error ? (
            <div className="rounded-xl border-2 border-risk bg-risk/15 px-3 py-2 text-xs font-semibold text-risk">
              {error}
            </div>
          ) : null}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Loading…' : tab === 'login' ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <div className="mt-6 border-t-2 border-border pt-5">
          <Button variant="gold" onClick={enterDemoMode} className="w-full">
            Enter Demo Universe (local only)
          </Button>
          <p className="mt-2 text-center text-xs text-ink-soft">
            Starts clean with your 3rd sem syllabus & DSA roadmap.
          </p>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-md text-center font-mono text-[11px] text-ink-soft">
        Works offline on phone & laptop
      </footer>
    </div>
  );
}

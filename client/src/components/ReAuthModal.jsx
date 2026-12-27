import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { Button, Input, Modal } from './ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAppData } from '../context/AppDataContext.jsx';

export function ReAuthModal() {
  const { authExpired, user, login } = useAuth();
  const { pendingCount, syncNow } = useAppData();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.email) return;
    setError('');
    setLoading(true);
    try {
      await login({ email: user.email, password });
      setPassword('');
      syncNow();
    } catch (err) {
      setError(err.message || 'Incorrect password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={Boolean(authExpired && user)} onClose={() => {}} title="Session expired">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-warn/30 bg-warn/10 p-3 text-sm text-ink">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
          <p>
            Your login expired.{' '}
            <strong className="font-semibold">
              {pendingCount > 0
                ? `${pendingCount} pending change${pendingCount === 1 ? '' : 's'} are safely kept on this device.`
                : 'Your local data is intact.'}
            </strong>{' '}
            Sign in again to resume syncing.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            id="reauth-email"
            label="Account"
            type="email"
            value={user?.email || ''}
            readOnly
            className="opacity-75"
          />
          <Input
            id="reauth-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
            required
            autoFocus
          />
          {error ? <p className="text-xs text-risk">{error}</p> : null}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in…' : 'Sign in and resume sync'}
          </Button>
        </form>
      </div>
    </Modal>
  );
}

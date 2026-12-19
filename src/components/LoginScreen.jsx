import React, { useState } from 'react';
import { Lock, Heart, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../api.js';

export default function LoginScreen({ branding, onSuccess }) {
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter your shared PIN or password ♡');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.login(password);
      onSuccess();
    } catch (err) {
      setError(err.message || 'Wrong PIN or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="w-full max-w-sm card-cream rounded-card shadow-soft overflow-hidden">
        <div className="bg-butter/75 px-6 pt-8 pb-6 text-center border-b border-line">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cream border border-beige mb-3 shadow-card">
            <Heart className="w-6 h-6 text-saver1deep fill-saver1" />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-wide text-ink">
            {branding?.titleMain || 'angel ♡ eka'}
          </h1>
          <p className="text-xs tracking-[0.18em] uppercase text-muted mt-1">
            {branding?.titleSub || 'our little savings journey'}
          </p>
          <p className="text-sm text-muted mt-2">✧  ♡  ✧</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-center">
            <p className="text-sm font-semibold text-ink">Welcome back</p>
            <p className="text-xs text-muted mt-0.5">Enter your shared PIN or password to unlock our savings book.</p>
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Shared PIN / Password"
              autoFocus
              autoComplete="current-password"
              className="w-full input-editable rounded-xl pl-10 pr-10 py-3 text-sm font-semibold placeholder:text-muted/60"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink p-1"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-saver1soft border border-saver1 px-3.5 py-2.5 text-xs font-semibold text-saver1deep text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-wedding hover:brightness-95 active:scale-[0.99] transition py-3 text-sm font-bold text-ink border border-weddingdeep/25 shadow-card flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{loading ? 'Unlocking...' : 'Unlock Savings Book ♡'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

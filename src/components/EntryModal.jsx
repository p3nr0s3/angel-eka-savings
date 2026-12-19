import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, Loader2, AlertTriangle } from 'lucide-react';
import { getTodayISO, getPotMeta, getSaverMeta } from '../../shared/calculations.js';
import { formatAmountInput, parseAmountInput, formatRp } from '../format.js';

export default function EntryModal({
  open,
  mode = 'deposit', // 'deposit' | 'withdrawal'
  initialEntry = null,
  settings,
  potsByKey = null,
  onClose,
  onSave,
}) {
  const [kind, setKind] = useState(mode);
  const [date, setDate] = useState(getTodayISO());
  const [saverKey, setSaverKey] = useState('saver1');
  const [potKey, setPotKey] = useState('wedding');
  const [amountText, setAmountText] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(initialEntry?.id);
  const pots = getPotMeta(settings);
  const savers = getSaverMeta(settings);

  useEffect(() => {
    if (!open) return;
    setKind(mode);
    setError('');
    if (initialEntry) {
      setDate(initialEntry.date || getTodayISO());
      setSaverKey(initialEntry.saverKey || 'saver1');
      setPotKey(initialEntry.potKey || 'wedding');
      setAmountText(initialEntry.amount ? formatAmountInput(initialEntry.amount) : '');
      setNotes(initialEntry.notes || '');
    } else {
      setDate(getTodayISO());
      setSaverKey('saver1');
      setPotKey('wedding');
      setAmountText('');
      setNotes('');
    }
  }, [open, mode, initialEntry]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === 'Escape' && !saving) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const isWithdrawal = kind === 'withdrawal';
  const parsedAmount = parseAmountInput(amountText);
  const selectedPotBalance = potsByKey?.[potKey]?.balance ?? null;
  const previousSamePotWithdrawal =
    isEditing && isWithdrawal && initialEntry?.potKey === potKey ? Number(initialEntry.amount) || 0 : 0;
  const projectedBalance =
    isWithdrawal && selectedPotBalance !== null
      ? selectedPotBalance + previousSamePotWithdrawal - parsedAmount
      : null;
  const willGoNegative = projectedBalance !== null && parsedAmount > 0 && projectedBalance < 0;

  async function handleSubmit(e) {
    e.preventDefault();
    const amount = parseAmountInput(amountText);
    if (!date) return setError('Please pick a date.');
    if (!amount || amount <= 0) return setError('Amount must be greater than Rp0.');

    setSaving(true);
    setError('');
    try {
      await onSave(kind, initialEntry?.id || null, {
        date,
        saverKey,
        potKey,
        amount,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save entry.');
    } finally {
      setSaving(false);
    }
  }

  const quickAmounts = [100000, 250000, 500000, 1000000];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/35 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full sm:max-w-md max-h-[92vh] bg-cream rounded-t-3xl sm:rounded-card border border-line shadow-soft flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className={`px-5 py-4 flex items-center justify-between border-b border-line ${
            isWithdrawal ? 'bg-beige/70' : 'bg-butter/70'
          }`}
        >
          <div className="flex items-center gap-2">
            {isWithdrawal ? (
              <ArrowUpRight className="w-5 h-5 text-ink" />
            ) : (
              <ArrowDownLeft className="w-5 h-5 text-weddingdeep" />
            )}
            <h2 className="font-display text-2xl font-semibold text-ink">
              {isEditing
                ? isWithdrawal
                  ? 'edit withdrawal ♡'
                  : 'edit deposit ♡'
                : isWithdrawal
                ? 'new withdrawal ♡'
                : 'new saving deposit ♡'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream/80 hover:bg-cream flex items-center justify-center text-muted hover:text-ink"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 pb-safe overflow-y-auto flex-1">
          {/* Kind switch (only when creating new) */}
          {!isEditing && (
            <div className="grid grid-cols-2 gap-1.5 bg-sand p-1 rounded-xl border border-line">
              <button
                type="button"
                onClick={() => setKind('deposit')}
                className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  !isWithdrawal ? 'bg-wedding text-ink shadow-card' : 'text-muted'
                }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Deposit In
              </button>
              <button
                type="button"
                onClick={() => setKind('withdrawal')}
                className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  isWithdrawal ? 'bg-beige text-ink shadow-card' : 'text-muted'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                Withdrawal Out
              </button>
            </div>
          )}

          {/* Date */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-semibold"
              required
            />
          </div>

          {/* Saver selection (pill buttons with pink/blue coding!) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              {isWithdrawal ? 'Withdrawn by' : 'Depositor'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {savers.map((sv) => {
                const selected = saverKey === sv.key;
                const isPink = sv.key === 'saver1';
                return (
                  <button
                    key={sv.key}
                    type="button"
                    onClick={() => setSaverKey(sv.key)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition ${
                      selected
                        ? isPink
                          ? 'bg-saver1 border-saver1deep/40 text-ink shadow-card'
                          : 'bg-saver2 border-saver2deep/40 text-ink shadow-card'
                        : isPink
                        ? 'bg-saver1soft/60 border-line text-muted hover:text-ink'
                        : 'bg-saver2soft/60 border-line text-muted hover:text-ink'
                    }`}
                  >
                    {sv.name} ♡
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pot selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              Savings type {isWithdrawal ? '(leaves ONE pot only)' : ''}
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {pots.map((pot) => {
                const selected = potKey === pot.key;
                const toneClasses =
                  pot.key === 'wedding'
                    ? selected
                      ? 'bg-wedding border-weddingdeep/40'
                      : 'bg-weddingsoft/60 border-line'
                    : pot.key === 'saver1'
                    ? selected
                      ? 'bg-saver1 border-saver1deep/40'
                      : 'bg-saver1soft/60 border-line'
                    : selected
                    ? 'bg-saver2 border-saver2deep/40'
                    : 'bg-saver2soft/60 border-line';
                return (
                  <button
                    key={pot.key}
                    type="button"
                    onClick={() => setPotKey(pot.key)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-between transition ${toneClasses}`}
                  >
                    <span className="text-ink">{pot.name}</span>
                    <span className="text-[11px] font-semibold text-muted">{pot.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Amount (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={amountText}
                onChange={(e) => setAmountText(formatAmountInput(e.target.value))}
                placeholder="500,000"
                className="w-full input-editable rounded-xl pl-10 pr-3.5 py-2.5 text-base font-bold tabular-nums"
                required
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() =>
                    setAmountText((prev) => formatAmountInput(parseAmountInput(prev) + amt))
                  }
                  className="px-2.5 py-1 rounded-lg bg-sand hover:bg-beige/70 border border-line text-[11px] font-bold text-muted hover:text-ink transition tabular-nums"
                >
                  +{amt >= 1000000 ? `${amt / 1000000}M` : `${amt / 1000}k`}
                </button>
              ))}
              {parsedAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setAmountText('')}
                  className="px-2.5 py-1 rounded-lg bg-cream hover:bg-saver1soft border border-line text-[11px] font-bold text-muted hover:text-saver1deep transition"
                >
                  Clear
                </button>
              )}
            </div>
            {isWithdrawal && selectedPotBalance !== null && (
              <p className="text-[11px] text-muted mt-1.5 tabular-nums">
                Available in <strong className="text-ink">{pots.find((p) => p.key === potKey)?.name}</strong>:{' '}
                <strong className="text-ink">{formatRp(selectedPotBalance + previousSamePotWithdrawal)}</strong>
              </p>
            )}
            {willGoNegative && (
              <div className="mt-2 rounded-xl bg-saver1soft border border-saver1 px-3 py-2 text-[11px] font-bold text-saver1deep flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  This withdrawal will make the pot balance negative ({formatRp(projectedBalance)}). You can still save if needed.
                </span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Notes (optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isWithdrawal ? 'e.g. Venue deposit ♡' : 'e.g. December saving ♡'}
              maxLength={300}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-semibold placeholder:text-muted/60"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-saver1soft border border-saver1 px-3 py-2 text-xs font-bold text-saver1deep">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-xl bg-sand hover:bg-beige/70 text-sm font-bold text-muted transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-3 rounded-xl border text-sm font-bold text-ink shadow-card flex items-center justify-center gap-2 transition hover:brightness-95 disabled:opacity-60 ${
                isWithdrawal ? 'bg-beige border-ink/20' : 'bg-wedding border-weddingdeep/30'
              }`}
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isEditing ? 'Save Changes ♡' : isWithdrawal ? 'Record Withdrawal' : 'Save Deposit ♡'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

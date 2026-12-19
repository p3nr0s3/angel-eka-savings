import React, { useState, useEffect } from 'react';
import { Save, RotateCcw, Loader2, Check, Palette, Heart } from 'lucide-react';
import { THEME_PRESETS } from '../../shared/themes.js';
import { DEFAULT_SETTINGS } from '../../shared/defaults.js';
import { formatAmountInput, parseAmountInput, formatRp } from '../format.js';

export default function SettingsPage({ settings, calc, onSave, onPreviewTheme }) {
  const [form, setForm] = useState(settings);
  const [targetTexts, setTargetTexts] = useState({
    wedding: formatAmountInput(settings.potWeddingTarget),
    saver1: formatAmountInput(settings.potSaver1Target),
    saver2: formatAmountInput(settings.potSaver2Target),
  });
  const [actualBalText, setActualBalText] = useState(
    settings.actualBalance !== null && settings.actualBalance !== undefined
      ? formatAmountInput(settings.actualBalance)
      : ''
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
    setTargetTexts({
      wedding: formatAmountInput(settings.potWeddingTarget),
      saver1: formatAmountInput(settings.potSaver1Target),
      saver2: formatAmountInput(settings.potSaver2Target),
    });
    setActualBalText(
      settings.actualBalance !== null && settings.actualBalance !== undefined
        ? formatAmountInput(settings.actualBalance)
        : ''
    );
  }, [settings]);

  function setField(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function setQuote(index, val) {
    setForm((prev) => {
      const next = [...(prev.quotes || DEFAULT_SETTINGS.quotes)];
      next[index] = val;
      return { ...prev, quotes: next };
    });
  }

  function handleSelectTheme(themeId) {
    setField('themePreset', themeId);
    onPreviewTheme(themeId);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedActual = actualBalText.trim() === '' ? null : parseAmountInput(actualBalText);
      await onSave({
        ...form,
        actualBalance: cleanedActual,
        potWeddingTarget: parseAmountInput(targetTexts.wedding),
        potSaver1Target: parseAmountInput(targetTexts.saver1),
        potSaver2Target: parseAmountInput(targetTexts.saver2),
      });
    } finally {
      setSaving(false);
    }
  }

  function handleResetDefaults() {
    const ok = window.confirm('Reset names, quotes, verse, and theme back to default Excel values? (Your saved transactions will NOT be deleted.)');
    if (!ok) return;
    setForm({ ...DEFAULT_SETTINGS, actualBalance: form.actualBalance });
    setTargetTexts({
      wedding: formatAmountInput(DEFAULT_SETTINGS.potWeddingTarget),
      saver1: formatAmountInput(DEFAULT_SETTINGS.potSaver1Target),
      saver2: formatAmountInput(DEFAULT_SETTINGS.potSaver2Target),
    });
    onPreviewTheme(DEFAULT_SETTINGS.themePreset);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <section className="rounded-card border border-line overflow-hidden shadow-card">
        <div className="bg-butter/75 px-5 py-5 text-center border-b border-line">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            settings &amp; customize ♡
          </h1>
          <p className="text-xs font-semibold text-muted mt-1">
            yellow fields are yours to edit · beige summaries calculate automatically ✧
          </p>
        </div>
      </section>

      {/* Theme Preset Picker */}
      <section className="card-cream rounded-card p-5 shadow-card space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-muted" />
          <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
            Color Theme Preset
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_PRESETS.map((preset) => {
            const active = form.themePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectTheme(preset.id)}
                className={`text-left rounded-2xl p-3.5 border transition ${
                  active
                    ? 'border-ink/50 bg-sand shadow-card ring-2 ring-butter'
                    : 'border-line bg-page hover:bg-sand/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex -space-x-1">
                    {preset.preview.map((hex, i) => (
                      <span
                        key={i}
                        className="w-5 h-5 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && <Check className="w-4 h-4 text-ink" />}
                </div>
                <div className="text-sm font-extrabold text-ink">{preset.name}</div>
                <div className="text-[11px] text-muted mt-0.5 leading-snug">{preset.description}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Couple Branding & Journey Dates */}
      <section className="card-cream rounded-card p-5 shadow-card space-y-4">
        <div className="section-ribbon rounded-xl py-1.5 px-3 text-[11px] font-extrabold uppercase text-center">
          Journey Details &amp; Branding
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Main Title
            </label>
            <input
              type="text"
              value={form.titleMain}
              onChange={(e) => setField('titleMain', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Subtitle
            </label>
            <input
              type="text"
              value={form.titleSub}
              onChange={(e) => setField('titleSub', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Header Tagline
            </label>
            <input
              type="text"
              value={form.headerQuote}
              onChange={(e) => setField('headerQuote', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Saving Since
            </label>
            <input
              type="date"
              value={form.savingSince}
              onChange={(e) => setField('savingSince', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Target Date
            </label>
            <input
              type="date"
              value={form.targetDate}
              onChange={(e) => setField('targetDate', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-bold"
            />
            {form.savingSince && form.targetDate && form.targetDate < form.savingSince && (
              <p className="text-[11px] font-bold text-saver1deep mt-1">
                ⚠ Target date is earlier than saving start date.
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Our One Real Account
            </label>
            <input
              type="text"
              value={form.accountName}
              onChange={(e) => setField('accountName', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Actual {form.accountName} Balance (optional)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={actualBalText}
                onChange={(e) => setActualBalText(formatAmountInput(e.target.value))}
                placeholder="Leave blank or type balance"
                className="w-full input-editable rounded-xl pl-9 pr-3.5 py-2.5 text-sm font-bold tabular-nums placeholder:text-muted/60"
              />
            </div>
            <p className="text-[11px] text-muted mt-1">
              Double-check against your {form.accountName} app. Current ledger sum:{' '}
              <strong className="text-ink tabular-nums">{formatRp(calc.sumOfPots)}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Savers & Virtual Pots */}
      <section className="card-cream rounded-card p-5 shadow-card space-y-4">
        <div className="section-ribbon rounded-xl py-1.5 px-3 text-[11px] font-extrabold uppercase text-center">
          Savers &amp; Virtual Savings Pots
        </div>
        <p className="text-xs text-muted text-center">
          Renaming savers or pots updates everywhere automatically without breaking past transactions ♡
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-saver1soft/70 border border-saver1 p-4 space-y-2">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-saver1deep">
              Saver 1 (Pink)
            </label>
            <input
              type="text"
              value={form.saver1Name}
              onChange={(e) => setField('saver1Name', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2 text-sm font-bold"
            />
          </div>
          <div className="rounded-2xl bg-saver2soft/70 border border-saver2 p-4 space-y-2">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-saver2deep">
              Saver 2 (Blue)
            </label>
            <input
              type="text"
              value={form.saver2Name}
              onChange={(e) => setField('saver2Name', e.target.value)}
              className="w-full input-editable rounded-xl px-3.5 py-2 text-sm font-bold"
            />
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {[
            { label: 'Pot 1 · Shared', nameKey: 'potWeddingName', targetKey: 'wedding', bg: 'bg-weddingsoft/70 border-wedding' },
            { label: `Pot 2 · ${form.saver1Name}`, nameKey: 'potSaver1Name', targetKey: 'saver1', bg: 'bg-saver1soft/60 border-saver1' },
            { label: `Pot 3 · ${form.saver2Name}`, nameKey: 'potSaver2Name', targetKey: 'saver2', bg: 'bg-saver2soft/60 border-saver2' },
          ].map((p) => (
            <div key={p.targetKey} className={`rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 ${p.bg}`}>
              <div className="sm:col-span-7">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted mb-1">
                  {p.label} — Pot Name
                </label>
                <input
                  type="text"
                  value={form[p.nameKey]}
                  onChange={(e) => setField(p.nameKey, e.target.value)}
                  className="w-full input-editable rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted mb-1">
                  Target (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={targetTexts[p.targetKey]}
                    onChange={(e) =>
                      setTargetTexts((prev) => ({
                        ...prev,
                        [p.targetKey]: formatAmountInput(e.target.value),
                      }))
                    }
                    className="w-full input-editable rounded-xl pl-9 pr-3 py-2 text-sm font-bold tabular-nums"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rotating Quotes */}
      <section className="card-cream rounded-card p-5 shadow-card space-y-3">
        <div className="section-ribbon rounded-xl py-1.5 px-3 text-[11px] font-extrabold uppercase text-center">
          Little Notes That Rotate Daily ✧
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(form.quotes || DEFAULT_SETTINGS.quotes).map((q, i) => (
            <div key={i}>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                Quote {i + 1}
              </label>
              <input
                type="text"
                value={q}
                onChange={(e) => setQuote(i, e.target.value)}
                className="w-full input-editable rounded-xl px-3 py-2 text-sm font-semibold"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Devotional Verse Footer */}
      <section className="card-cream rounded-card p-5 shadow-card space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-saver1deep" />
            <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
              Dashboard Footer Verse
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-ink">
            <input
              type="checkbox"
              checked={Boolean(form.showFooterVerse)}
              onChange={(e) => setField('showFooterVerse', e.target.checked)}
              className="w-4 h-4 rounded accent-weddingdeep"
            />
            Show on Dashboard
          </label>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${form.showFooterVerse ? '' : 'opacity-50'}`}>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
              Heading
            </label>
            <input
              type="text"
              value={form.footerHeading}
              onChange={(e) => setField('footerHeading', e.target.value)}
              className="w-full input-editable rounded-xl px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
              Reference
            </label>
            <input
              type="text"
              value={form.footerReference}
              onChange={(e) => setField('footerReference', e.target.value)}
              className="w-full input-editable rounded-xl px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
              Verse Text
            </label>
            <textarea
              rows={2}
              value={form.footerVerse}
              onChange={(e) => setField('footerVerse', e.target.value)}
              className="w-full input-editable rounded-xl px-3 py-2 text-sm font-semibold resize-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
              Prayer / Closing Note
            </label>
            <textarea
              rows={2}
              value={form.footerPrayer}
              onChange={(e) => setField('footerPrayer', e.target.value)}
              className="w-full input-editable rounded-xl px-3 py-2 text-sm font-semibold resize-none"
            />
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sand hover:bg-beige/70 border border-line text-xs font-bold text-muted hover:text-ink transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset text &amp; theme to default
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-wedding hover:brightness-95 border border-weddingdeep/30 text-sm font-extrabold text-ink shadow-card transition disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Settings ♡'}</span>
        </button>
      </div>
    </form>
  );
}

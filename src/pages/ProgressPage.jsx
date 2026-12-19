import React, { useState, useEffect } from 'react';
import { Sparkles, Check, Loader2 } from 'lucide-react';
import ProgressBar from '../components/ProgressBar.jsx';
import { formatRp, formatPct, formatDateLong, formatMonthYear, formatMonthYearShort } from '../format.js';
import { addMonthsUTC } from '../../shared/calculations.js';

export default function ProgressPage({ settings, calc, onSaveSimYears }) {
  const [yearsInput, setYearsInput] = useState(settings.simYears || [3, 4, 5]);
  const [savingYears, setSavingYears] = useState(false);

  useEffect(() => {
    setYearsInput(settings.simYears || [3, 4, 5]);
  }, [settings.simYears]);

  const dirty = yearsInput.some((y, i) => Number(y) !== Number((settings.simYears || [3, 4, 5])[i]));

  async function handleSaveYears() {
    const cleaned = yearsInput.map((y, i) => {
      const n = Math.round(Number(y));
      return Number.isFinite(n) && n >= 1 && n <= 50 ? n : [3, 4, 5][i];
    });
    setSavingYears(true);
    try {
      await onSaveSimYears(cleaned);
    } finally {
      setSavingYears(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header matching Excel rows 2-3 */}
      <section className="rounded-card border border-line overflow-hidden shadow-card">
        <div className="bg-butter/75 px-5 py-5 text-center border-b border-line">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            our progress ♡
          </h1>
          <p className="font-display italic text-base text-muted mt-1">
            {calc.rotatingQuotes.progress}
          </p>
        </div>
      </section>

      {/* Where Each Pot Stands (Excel rows 5-15) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase">
          ✧  WHERE EACH POT STANDS  ✧
        </div>

        <div className="card-cream rounded-card border border-line shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[780px]">
              <thead>
                <tr className="bg-butter/85 border-b border-line text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-ink">
                  <th className="py-3 px-4">Pot</th>
                  <th className="py-3 px-3 text-right">Target</th>
                  <th className="py-3 px-3 text-right">Collected</th>
                  <th className="py-3 px-3 text-right">Remaining</th>
                  <th className="py-3 px-3 text-right">Progress</th>
                  <th className="py-3 px-3 text-right">Saved / mo (avg)</th>
                  <th className="py-3 px-3 text-center">Time left at this pace</th>
                  <th className="py-3 px-4 text-center">Est. completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70 tabular-nums">
                {calc.pots.map((pot) => {
                  const rowBg =
                    pot.key === 'wedding'
                      ? 'bg-weddingsoft/60'
                      : pot.key === 'saver1'
                      ? 'bg-saver1soft/60'
                      : 'bg-saver2soft/60';
                  return (
                    <tr key={pot.key} className={rowBg}>
                      <td className="py-3 px-4 font-bold text-ink">{pot.name}</td>
                      <td className="py-3 px-3 text-right">{formatRp(pot.target)}</td>
                      <td className="py-3 px-3 text-right font-bold">{formatRp(pot.balance)}</td>
                      <td className="py-3 px-3 text-right">{formatRp(pot.remaining)}</td>
                      <td className="py-3 px-3 text-right font-bold">{formatPct(pot.progress)}</td>
                      <td className="py-3 px-3 text-right">{formatRp(pot.avgPerMonth)}</td>
                      <td className="py-3 px-3 text-center font-semibold">{pot.timeLeftLabel}</td>
                      <td className="py-3 px-4 text-center font-semibold">
                        {pot.estimatedCompletion === 'completed'
                          ? 'completed ♡'
                          : pot.estimatedCompletion
                          ? formatMonthYear(pot.estimatedCompletion)
                          : '–'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-butter/85 border-t-2 border-line font-extrabold text-ink tabular-nums">
                  <td className="py-3 px-4">All pots · {settings.accountName}</td>
                  <td className="py-3 px-3 text-right">{formatRp(calc.totalTarget)}</td>
                  <td className="py-3 px-3 text-right">{formatRp(calc.sumOfPots)}</td>
                  <td className="py-3 px-3 text-right">{formatRp(calc.totalRemaining)}</td>
                  <td className="py-3 px-3 text-right">{formatPct(calc.totalProgress)}</td>
                  <td className="py-3 px-3 text-right">{formatRp(calc.avgNetPerMonth)}</td>
                  <td className="py-3 px-3 text-center text-xs text-muted font-semibold" colSpan={2}>
                    avg over {calc.monthsSoFar} {calc.monthsSoFar === 1 ? 'month' : 'months'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Visual progress bars matching Excel rows 12-15 */}
          <div className="p-5 space-y-3 border-t border-line bg-cream">
            {calc.pots.map((pot) => (
              <div key={pot.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-3 text-xs font-bold text-ink truncate">{pot.name}</div>
                <div className="sm:col-span-7">
                  <ProgressBar value={pot.progress} tone={pot.tone} height="h-3.5" />
                </div>
                <div className="sm:col-span-2 text-xs font-extrabold text-right text-ink tabular-nums">
                  {formatPct(pot.progress)}
                </div>
              </div>
            ))}

            <div className="mt-4 pt-3 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-bold text-muted">
                {calc.potsByKey.wedding.name} vs. target date
              </span>
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <span
                  className={`px-3 py-1 rounded-full font-bold text-xs ${
                    calc.weddingSpotlight.forecastTone === 'ok'
                      ? 'bg-wedding text-weddingdeep'
                      : calc.weddingSpotlight.forecastTone === 'behind'
                      ? 'bg-saver1soft text-saver1deep border border-saver1'
                      : 'bg-sand text-ink'
                  }`}
                >
                  {calc.weddingSpotlight.forecastStatus}
                </span>
                <span className="font-semibold text-muted">
                  target date: <strong className="text-ink">{formatDateLong(settings.targetDate)}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dream Simulator (Excel rows 17-21) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DREAM SIMULATOR · how much per month?</span>
        </div>

        <div className="card-cream rounded-card border border-line shadow-card overflow-hidden">
          <div className="px-4 py-3 bg-sand/60 border-b border-line flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs font-semibold text-muted">
              Yellow years can be changed to test different timelines ♡
            </p>
            {dirty && (
              <button
                type="button"
                onClick={handleSaveYears}
                disabled={savingYears}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-wedding border border-weddingdeep/30 text-xs font-bold text-ink shadow-card hover:brightness-95 transition disabled:opacity-60"
              >
                {savingYears ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Save years
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[780px]">
              <thead>
                <tr className="border-b border-line text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-ink">
                  <th className="py-3 px-4 bg-butter/85">Reach it in (years)</th>
                  <th className="py-3 px-3 bg-butter/85 text-center">Target month</th>
                  <th className="py-3 px-3 bg-wedding text-right">{settings.potWeddingName} / mo</th>
                  <th className="py-3 px-3 bg-saver1 text-right">{settings.potSaver1Name} / mo</th>
                  <th className="py-3 px-3 bg-saver2 text-right">{settings.potSaver2Name} / mo</th>
                  <th className="py-3 px-3 bg-butter/85 text-right">All pots / mo</th>
                  <th className="py-3 px-3 bg-butter/85 text-right">Our pace now</th>
                  <th className="py-3 px-4 bg-beige text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70 tabular-nums">
                {calc.simulator.map((row, idx) => {
                  const rawYears = yearsInput[idx];
                  const numYears =
                    Number(rawYears) >= 1 ? Math.min(50, Math.round(Number(rawYears))) : row.years;
                  const months = numYears * 12;
                  const weddingMo = calc.potsByKey.wedding.remaining / months;
                  const s1Mo = calc.potsByKey.saver1.remaining / months;
                  const s2Mo = calc.potsByKey.saver2.remaining / months;
                  const allMo = weddingMo + s1Mo + s2Mo;
                  const onTrack = allMo === 0 || (calc.avgNetPerMonth > 0 && allMo <= calc.avgNetPerMonth);

                  return (
                    <tr key={idx} className="bg-sand/40 hover:bg-sand/70 transition">
                      <td className="py-2.5 px-4">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={rawYears}
                            onChange={(e) => {
                              const next = [...yearsInput];
                              next[idx] = e.target.value;
                              setYearsInput(next);
                            }}
                            className="input-editable w-16 rounded-lg px-2 py-1 text-center font-extrabold text-sm tabular-nums"
                          />
                          <span className="text-xs font-bold text-muted">years</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold">
                        {formatMonthYearShort(addMonthsUTC(calc.today, months))}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold">{formatRp(weddingMo)}</td>
                      <td className="py-2.5 px-3 text-right">{formatRp(s1Mo)}</td>
                      <td className="py-2.5 px-3 text-right">{formatRp(s2Mo)}</td>
                      <td className="py-2.5 px-3 text-right font-extrabold">{formatRp(allMo)}</td>
                      <td className="py-2.5 px-3 text-right">{formatRp(calc.avgNetPerMonth)}</td>
                      <td className="py-2.5 px-4 text-center">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            onTrack ? 'bg-wedding text-weddingdeep' : 'bg-butter/70 text-ink'
                          }`}
                        >
                          {onTrack ? 'on track ✧' : 'keep going ♡'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Wedding Fund Split (Excel rows 23-28) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase">
          ✧  {settings.potWeddingName.toUpperCase()} · each person&apos;s share of the monthly need  ✧
        </div>

        <div className="card-cream rounded-card border border-line shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[460px]">
              <thead>
                <tr className="border-b border-line text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-ink">
                  <th className="py-3 px-4 bg-butter/85">Reach it in</th>
                  <th className="py-3 px-4 bg-saver1 text-right">{settings.saver1Name} ♡ / month</th>
                  <th className="py-3 px-4 bg-saver2 text-right">{settings.saver2Name} ♡ / month</th>
                  <th className="py-3 px-4 bg-butter/85 text-center">Split used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70 tabular-nums">
                {calc.simulator.map((row, idx) => {
                  const rawYears = yearsInput[idx];
                  const numYears =
                    Number(rawYears) >= 1 ? Math.min(50, Math.round(Number(rawYears))) : row.years;
                  const weddingMo = calc.potsByKey.wedding.remaining / (numYears * 12);
                  const s1Share = weddingMo * calc.weddingSplitRatio.saver1;
                  const s2Share = weddingMo - s1Share;
                  return (
                    <tr key={idx} className="bg-sand/40">
                      <td className="py-3 px-4 font-bold">{numYears} years</td>
                      <td className="py-3 px-4 text-right font-extrabold text-saver1deep">
                        {formatRp(s1Share)}
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-saver2deep">
                        {formatRp(s2Share)}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-ink">
                        {calc.weddingSplitRatio.label}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="bg-cream px-5 py-3 border-t border-line text-xs text-muted text-center">
            The need per month is what&apos;s still missing in each pot, spread over the chosen years.{' '}
            {settings.potWeddingName} is split by your real deposit ratio (50% : 50% until there are deposits) – nobody has to pay equally ♡
          </div>
        </div>
      </section>
    </div>
  );
}

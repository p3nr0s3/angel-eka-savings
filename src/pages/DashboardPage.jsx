import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { CheckCircle2, AlertTriangle, Calendar, Landmark, Sparkles, ArrowRight } from 'lucide-react';
import ProgressBar from '../components/ProgressBar.jsx';
import { formatRp, formatRpCompact, formatPct, formatDateLong } from '../format.js';

export default function DashboardPage({ settings, calc, theme, onNavigate, onQuickAdd }) {
  const weddingColor = theme?.vars?.['--pot-wedding-deep'] || '#5E7552';
  const weddingTrackColor = theme?.vars?.['--pot-wedding'] || '#C9D5C0';
  const saver1Color = theme?.vars?.['--saver1-deep'] || '#A95C74';
  const saver2Color = theme?.vars?.['--saver2-deep'] || '#4A779C';
  const sandColor = theme?.vars?.['--bg-beige'] || '#E8D7C3';
  const inkColor = theme?.vars?.['--ink'] || '#3E332A';
  const mutedColor = theme?.vars?.['--ink-muted'] || '#7B6C5E';
  const creamColor = theme?.vars?.['--bg-cream'] || '#FFF9EF';
  const borderColor = theme?.vars?.['--border-soft'] || '#E5D9CA';

  // Pie chart data ("our wedding fund")
  const weddingPieData =
    calc.weddingSpotlight.collectedSoFar > 0
      ? [
          { name: 'Collected', value: calc.weddingSpotlight.collectedSoFar, color: weddingColor },
          { name: 'Remaining', value: Math.max(0, calc.weddingSpotlight.remainingTarget), color: weddingTrackColor },
        ]
      : [{ name: 'Remaining', value: Math.max(1, calc.weddingSpotlight.target), color: weddingTrackColor }];

  // Bar chart data ("what went in, what came out – by pot")
  const cashFlowData = calc.pots.map((pot) => ({
    name: pot.name.replace(' Personal Savings', '').replace(' Savings', ''),
    fullName: pot.name,
    'Deposits In': pot.depositsIn,
    'Withdrawals Out': pot.withdrawalsOut,
    'Current Balance': pot.balance,
  }));

  const isWarning = calc.reconciliation.level === 'warning';
  const isMatched = calc.reconciliation.level === 'matched';

  return (
    <div className="space-y-6">
      {/* Hero Banner (Excel rows 2-5) */}
      <section className="rounded-card bg-butter/75 border border-line shadow-card px-5 py-7 sm:py-9 text-center">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-ink tracking-wide">
          {settings.titleMain}
        </h1>
        <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-muted mt-1.5 font-semibold">
          {settings.titleSub}
        </p>
        {settings.headerQuote && (
          <p className="font-display italic text-lg sm:text-xl text-ink/90 mt-3 max-w-xl mx-auto">
            {settings.headerQuote}
          </p>
        )}
        <p className="text-sm text-muted mt-2 tracking-[0.4em]">✧ ♡ ✧</p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
          <button
            type="button"
            onClick={() => onQuickAdd('deposit')}
            className="px-4 py-2 rounded-xl bg-wedding hover:brightness-95 border border-weddingdeep/25 text-xs font-bold text-ink shadow-card transition"
          >
            + Add Saving
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd('withdrawal')}
            className="px-4 py-2 rounded-xl bg-cream hover:bg-sand border border-beige text-xs font-bold text-ink shadow-card transition"
          >
            − Add Withdrawal
          </button>
        </div>
      </section>

      {/* Meta Strip (Excel rows 7-9) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card-cream rounded-2xl p-4 text-center shadow-card">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            <Calendar className="w-3.5 h-3.5" />
            <span>Saving Since</span>
          </div>
          <div className="font-display text-2xl font-semibold text-ink mt-1">
            {formatDateLong(settings.savingSince)}
          </div>
          <div className="text-xs font-semibold text-muted mt-0.5 tabular-nums">
            {calc.daysOfSaving} days of saving ♡
          </div>
        </div>

        <div className="card-cream rounded-2xl p-4 text-center shadow-card">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Target Date</span>
          </div>
          <div className="font-display text-2xl font-semibold text-ink mt-1">
            {formatDateLong(settings.targetDate)}
          </div>
          <div className="text-xs font-semibold text-muted mt-0.5 tabular-nums">
            {calc.daysToGo} days to go ✧
          </div>
        </div>

        <div className="card-cream rounded-2xl p-4 text-center shadow-card">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            <Landmark className="w-3.5 h-3.5" />
            <span>Our One Account</span>
          </div>
          <div className="font-display text-2xl font-semibold text-ink mt-1">
            {settings.accountName}
          </div>
          <div className="text-xs font-semibold text-muted mt-0.5">
            three pots · one account ♡
          </div>
        </div>
      </section>

      {/* Balance Summary Strip (Excel rows 11-13) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-butter/80 border border-line p-4 shadow-card">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            {settings.accountName} Total
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-ink mt-1 tabular-nums break-words">
            {formatRp(calc.sumOfPots)}
          </div>
          <div className="text-[11px] text-muted mt-0.5 font-semibold">all three pots together ♡</div>
        </div>

        {calc.pots.map((pot) => {
          const cardBg =
            pot.key === 'wedding'
              ? 'bg-wedding/80'
              : pot.key === 'saver1'
              ? 'bg-saver1/80'
              : 'bg-saver2/80';
          return (
            <div key={pot.key} className={`rounded-2xl ${cardBg} border border-line p-4 shadow-card`}>
              <div className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink/75 truncate">
                {pot.name}
              </div>
              <div className="text-lg sm:text-2xl font-extrabold text-ink mt-1 tabular-nums break-words">
                {formatRp(pot.balance)}
              </div>
              <div className="text-[11px] text-ink/70 mt-0.5 font-semibold truncate">{pot.description}</div>
            </div>
          );
        })}
      </section>

      {/* Reconciliation Banner (Excel row 15) */}
      <section
        className={`rounded-2xl px-4 py-3 border flex items-center justify-between gap-3 flex-wrap shadow-card ${
          isWarning
            ? 'bg-saver1soft border-saver1 text-saver1deep'
            : isMatched
            ? 'bg-weddingsoft border-wedding text-weddingdeep'
            : 'bg-cream border-line text-ink'
        }`}
      >
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
          {isWarning ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-weddingdeep" />
          )}
          <span>{calc.reconciliation.message}</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="text-xs font-bold underline underline-offset-2 opacity-80 hover:opacity-100 whitespace-nowrap"
        >
          Update balance →
        </button>
      </section>

      {/* Rotating Quote 1 (Excel row 17) */}
      <p className="text-center font-display italic text-lg text-muted px-2">
        {calc.rotatingQuotes.dashboardTop}
      </p>

      {/* Three Savings Pots Progress Cards (Excel rows 19-25) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase">
          ✧  OUR THREE SAVINGS POTS · ONE ACCOUNT ♡  ✧
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {calc.pots.map((pot) => {
            const headerBg =
              pot.key === 'wedding' ? 'bg-wedding' : pot.key === 'saver1' ? 'bg-saver1' : 'bg-saver2';
            const bodyBg =
              pot.key === 'wedding'
                ? 'bg-weddingsoft/80'
                : pot.key === 'saver1'
                ? 'bg-saver1soft/80'
                : 'bg-saver2soft/80';
            return (
              <div
                key={pot.key}
                className="rounded-card border border-line overflow-hidden shadow-card flex flex-col"
              >
                <div className={`${headerBg} px-4 py-2.5 text-center border-b border-line/70`}>
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-ink truncate">
                    {pot.name} ♡
                  </h3>
                </div>
                <div className={`${bodyBg} p-5 text-center flex-1 flex flex-col justify-between gap-3`}>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
                      {formatRp(pot.balance)}
                    </div>
                    <div className="text-xs font-semibold text-muted mt-0.5 tabular-nums">
                      target {formatRp(pot.target)}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <ProgressBar value={pot.progress} tone={pot.tone} height="h-3.5" />
                    <div className="text-xs font-bold text-ink/85 tabular-nums">
                      {formatPct(pot.progress)} of the way there
                    </div>
                    <div className="text-[11px] font-semibold text-muted tabular-nums">
                      {formatRp(pot.remaining)} left to go
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Biggest Dream Spotlight (Excel rows 27-44) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase">
          ✧  OUR BIGGEST DREAM ♡  ✧
        </div>

        <div className="card-cream rounded-card shadow-card overflow-hidden">
          <div className="p-5 sm:p-6 text-center border-b border-line bg-cream">
            <p className="font-display italic text-base text-muted">
              one day, we&apos;ll look back and be proud.
            </p>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-weddingdeep mt-2">
              {calc.potsByKey.wedding.name}
            </h2>
            <div className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1 tabular-nums">
              {formatRp(calc.weddingSpotlight.target)}
            </div>
            <div className="max-w-2xl mx-auto mt-4">
              <ProgressBar value={calc.weddingSpotlight.progress} tone="wedding" height="h-4" />
              <p className="text-xs font-bold text-ink/80 mt-2 tabular-nums">
                {formatPct(calc.weddingSpotlight.progress)} of the way there ♡
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-line">
            {/* Stat blocks */}
            <div className="p-5 grid grid-cols-1 gap-2.5">
              <div className="rounded-xl bg-wedding px-4 py-3 flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/80">
                  Collected So Far
                </span>
                <span className="text-lg font-extrabold text-ink tabular-nums">
                  {formatRp(calc.weddingSpotlight.collectedSoFar)}
                </span>
              </div>
              <div className="rounded-xl bg-butter/85 px-4 py-3 flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/80">
                  Remaining Target
                </span>
                <span className="text-lg font-extrabold text-ink tabular-nums">
                  {formatRp(calc.weddingSpotlight.remainingTarget)}
                </span>
              </div>
              <div className="rounded-xl bg-beige/85 px-4 py-3 flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/80">
                  Progress
                </span>
                <span className="text-lg font-extrabold text-ink tabular-nums">
                  {formatPct(calc.weddingSpotlight.progress)}
                </span>
              </div>
              <div className="rounded-xl bg-sand px-4 py-3.5 text-center mt-1">
                <p className="font-display italic text-base text-muted">
                  {calc.rotatingQuotes.dashboardSpotlight}
                </p>
                <p className="text-xs font-bold text-weddingdeep mt-1">
                  Forecast: {calc.weddingSpotlight.forecastStatus}
                </p>
              </div>
            </div>

            {/* Pie / Donut Chart ("our wedding fund") */}
            <div className="p-5 flex flex-col items-center justify-center">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted mb-2">
                our wedding fund
              </h3>
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={weddingPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={calc.weddingSpotlight.collectedSoFar > 0 ? 3 : 0}
                      stroke="none"
                    >
                      {weddingPieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [
                        calc.weddingSpotlight.collectedSoFar === 0 ? formatRp(calc.weddingSpotlight.target) : formatRp(val),
                        name,
                      ]}
                      contentStyle={{
                        backgroundColor: creamColor,
                        borderColor,
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: weddingColor }} />
                  Collected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: weddingTrackColor }} />
                  Remaining
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Savings Contribution (Excel rows 46-57) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase">
          ✧  OUR SAVINGS CONTRIBUTION ♡  ✧
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {calc.savers.map((saver) => {
            const isPink = saver.key === 'saver1';
            const headerBg = isPink ? 'bg-saver1' : 'bg-saver2';
            const bodyBg = isPink ? 'bg-saver1soft/80' : 'bg-saver2soft/80';
            const accentText = isPink ? 'text-saver1deep' : 'text-saver2deep';

            return (
              <div
                key={saver.key}
                className="rounded-card border border-line overflow-hidden shadow-card"
              >
                <div className={`${headerBg} px-5 py-3 text-center border-b border-line/70`}>
                  <h3 className="text-sm font-extrabold uppercase tracking-[0.16em] text-ink">
                    {saver.name} ♡
                  </h3>
                </div>
                <div className={`${bodyBg} p-5 space-y-3`}>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                        Total Deposits
                      </span>
                      <span className="font-extrabold text-ink tabular-nums">
                        {formatRp(saver.deposits)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                        Contribution Share
                      </span>
                      <span className={`font-extrabold tabular-nums ${accentText}`}>
                        {formatPct(saver.shareOfDeposits)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                        Transactions
                      </span>
                      <span className="font-bold text-ink tabular-nums">
                        {saver.transactionsCount} deposits
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                        Withdrawals
                      </span>
                      <span className="font-bold text-ink tabular-nums">
                        {formatRp(saver.withdrawals)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-line/70">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink">
                        Net Contribution
                      </span>
                      <span className="font-extrabold text-base text-ink tabular-nums">
                        {formatRp(saver.net)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="text-[11px] font-bold text-muted text-center mb-2">
                      where our deposits went ✧
                    </div>
                    <div className="bg-cream/65 rounded-xl border border-line/60 divide-y divide-line/50">
                      {calc.pots.map((pot) => (
                        <div key={pot.key} className="flex items-center justify-between px-3.5 py-2 text-xs">
                          <span className="font-semibold text-ink/85 truncate pr-2">{pot.name}</span>
                          <span className="font-bold text-ink tabular-nums whitespace-nowrap">
                            {formatRp(saver.byPot[pot.key])}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1">
                    <ProgressBar value={saver.shareOfDeposits} tone={saver.tone} height="h-3" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cash Flow Overview Chart (Excel rows 59-74) */}
      <section className="space-y-3">
        <div className="section-ribbon rounded-xl py-2 px-4 text-center text-[11px] font-extrabold uppercase">
          ✧  CASH FLOW OVERVIEW  ✧
        </div>
        <div className="card-cream rounded-card p-5 shadow-card">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
              what went in, what came out – by pot
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('monthly')}
              className="inline-flex items-center gap-1 text-xs font-bold text-ink/80 hover:text-ink"
            >
              <span>See Monthly Summary</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={sandColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: inkColor, fontSize: 12, fontWeight: 700 }}
                  axisLine={{ stroke: sandColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatRpCompact(v)}
                  tick={{ fill: mutedColor, fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  formatter={(value, name) => [formatRp(value), name]}
                  contentStyle={{
                    backgroundColor: creamColor,
                    borderColor,
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 700 }} />
                <Bar dataKey="Deposits In" fill={weddingColor} radius={[8, 8, 0, 0]} maxBarSize={44} />
                <Bar dataKey="Withdrawals Out" fill={saver1Color} radius={[8, 8, 0, 0]} maxBarSize={44} />
                <Bar dataKey="Current Balance" fill={saver2Color} radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Devotional Verse Footer (Excel rows 77-82) */}
      {settings.showFooterVerse ? (
        <section className="rounded-card border border-line overflow-hidden shadow-card">
          <div className="section-ribbon py-2 px-4 text-center text-[11px] font-extrabold uppercase">
            ✧  {settings.footerHeading}  ✧
          </div>
          <div className="bg-cream px-6 py-6 text-center space-y-2">
            <p className="font-display italic text-xl sm:text-2xl text-ink max-w-2xl mx-auto">
              {settings.footerVerse}
            </p>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-muted">
              {settings.footerReference}
            </p>
            <p className="text-sm text-ink/80 max-w-xl mx-auto pt-1">
              {settings.footerPrayer}
            </p>
          </div>
          <div className="bg-butter/75 py-2.5 px-4 text-center border-t border-line">
            <p className="font-display italic text-base text-muted">
              {calc.rotatingQuotes.dashboardFooter}
            </p>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-line bg-butter/70 py-3 px-4 text-center shadow-card">
          <p className="font-display italic text-base text-muted">
            {calc.rotatingQuotes.dashboardFooter}
          </p>
        </section>
      )}
    </div>
  );
}

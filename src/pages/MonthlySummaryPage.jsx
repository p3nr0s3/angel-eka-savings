import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatRp, formatRpCompact, formatPct, formatMonthYear, formatMonthYearShort } from '../format.js';

export default function MonthlySummaryPage({ settings, calc, theme }) {
  const { rows, totals } = calc.monthlySummary;
  const weddingColor = theme?.vars?.['--pot-wedding-deep'] || '#5E7552';
  const saver1Color = theme?.vars?.['--saver1-deep'] || '#A95C74';
  const saver2Color = theme?.vars?.['--saver2-deep'] || '#4A779C';
  const gridColor = theme?.vars?.['--bg-beige'] || '#E8D7C3';
  const inkColor = theme?.vars?.['--ink'] || '#3E332A';
  const mutedColor = theme?.vars?.['--ink-muted'] || '#7B6C5E';
  const creamColor = theme?.vars?.['--bg-cream'] || '#FFF9EF';
  const borderColor = theme?.vars?.['--border-soft'] || '#E5D9CA';

  const chartData = rows.map((r) => ({
    label: formatMonthYearShort(r.monthISO),
    saver1In: r.saver1In,
    saver2In: r.saver2In,
    weddingBalance: r.weddingBalance,
    saver1Balance: r.saver1Balance,
    saver2Balance: r.saver2Balance,
  }));

  const tooltipStyle = {
    backgroundColor: creamColor,
    borderColor,
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 700,
  };

  return (
    <div className="space-y-6">
      {/* Header matching Excel rows 2-4 */}
      <section className="rounded-card border border-line overflow-hidden shadow-card">
        <div className="bg-butter/75 px-5 py-5 text-center border-b border-line">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            monthly summary ♡
          </h1>
          <p className="font-display italic text-base text-muted mt-1">
            {calc.rotatingQuotes.monthly}
          </p>
        </div>
        <div className="bg-cream px-5 py-2.5 text-center text-xs font-semibold text-muted">
          everything here fills itself in from the two trackers · balances are cumulative at month end ✧
        </div>
      </section>

      {/* Charts matching Excel N6:Y22 & N26:Y43 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-cream rounded-card p-5 shadow-card">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted mb-3">
            who saved what, month by month
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: inkColor, fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatRpCompact}
                  tick={{ fill: mutedColor, fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip formatter={(val, name) => [formatRp(val), name]} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 700 }} />
                <Bar dataKey="saver1In" name={settings.saver1Name} fill={saver1Color} radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="saver2In" name={settings.saver2Name} fill={saver2Color} radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-cream rounded-card p-5 shadow-card">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted mb-3">
            our three pots, growing
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: inkColor, fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatRpCompact}
                  tick={{ fill: mutedColor, fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip formatter={(val, name) => [formatRp(val), name]} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 700 }} />
                <Line
                  type="monotone"
                  dataKey="weddingBalance"
                  name={settings.potWeddingName}
                  stroke={weddingColor}
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="saver1Balance"
                  name={settings.potSaver1Name}
                  stroke={saver1Color}
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="saver2Balance"
                  name={settings.potSaver2Name}
                  stroke={saver2Color}
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Cumulative Monthly Table */}
      <section className="card-cream rounded-card border border-line shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[920px]">
            <thead>
              <tr className="border-b border-line text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-ink">
                <th className="py-3 px-3 bg-butter/85 sticky left-0 z-10">Month</th>
                <th className="py-3 px-3 bg-saver1 text-right">{settings.saver1Name} ♡ in</th>
                <th className="py-3 px-3 bg-saver2 text-right">{settings.saver2Name} ♡ in</th>
                <th className="py-3 px-3 bg-butter/85 text-right">Total in</th>
                <th className="py-3 px-3 bg-beige text-right">Withdrawals</th>
                <th className="py-3 px-3 bg-wedding text-right">Net this month</th>
                <th className="py-3 px-3 bg-butter/85 text-right">{settings.accountName} bal</th>
                <th className="py-3 px-3 bg-wedding text-right">{settings.potWeddingName}</th>
                <th className="py-3 px-3 bg-saver1 text-right">{settings.potSaver1Name}</th>
                <th className="py-3 px-3 bg-saver2 text-right">{settings.potSaver2Name}</th>
                <th className="py-3 px-3 bg-wedding text-right">Wedding %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70 tabular-nums">
              {rows.map((r) => (
                <tr key={r.monthISO} className="bg-sand/45 hover:bg-sand transition">
                  <td className="py-2.5 px-3 font-bold text-ink bg-sand/90 sticky left-0 whitespace-nowrap">
                    {formatMonthYear(r.monthISO)}
                  </td>
                  <td className="py-2.5 px-3 text-right">{formatRp(r.saver1In, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right">{formatRp(r.saver2In, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatRp(r.totalIn, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right">{formatRp(r.withdrawals, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatRp(r.netThisMonth, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right font-extrabold">{formatRp(r.accountBalance, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right">{formatRp(r.weddingBalance, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right">{formatRp(r.saver1Balance, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right">{formatRp(r.saver2Balance, { zeroDash: true })}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-weddingdeep">{formatPct(r.weddingPct)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-butter/90 border-t-2 border-line font-extrabold text-ink tabular-nums">
                <td className="py-3 px-3 sticky left-0 bg-butter/95 uppercase tracking-wider text-xs">
                  TOTAL
                </td>
                <td className="py-3 px-3 text-right">{formatRp(totals.saver1In, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.saver2In, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.totalIn, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.withdrawals, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.netThisMonth, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.accountBalance, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.weddingBalance, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.saver1Balance, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatRp(totals.saver2Balance, { zeroDash: true })}</td>
                <td className="py-3 px-3 text-right">{formatPct(totals.weddingPct)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}

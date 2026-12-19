import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  Filter,
} from 'lucide-react';
import { getPotMeta, getSaverMeta } from '../../shared/calculations.js';
import { formatRp, formatDateShort } from '../format.js';

export default function LedgerPage({
  kind = 'deposit', // 'deposit' | 'withdrawal'
  entries = [],
  totalAmount = 0,
  quote = '',
  settings,
  negativePots = [],
  onAdd,
  onEdit,
  onDelete,
}) {
  const isWithdrawal = kind === 'withdrawal';
  const [search, setSearch] = useState('');
  const [filterSaver, setFilterSaver] = useState('all');
  const [filterPot, setFilterPot] = useState('all');
  const [deletingId, setDeletingId] = useState(null);

  const pots = useMemo(() => getPotMeta(settings), [settings]);
  const savers = useMemo(() => getSaverMeta(settings), [settings]);
  const potMap = useMemo(() => Object.fromEntries(pots.map((p) => [p.key, p])), [pots]);
  const saverMap = useMemo(() => Object.fromEntries(savers.map((s) => [s.key, s])), [savers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((row) => {
      if (filterSaver !== 'all' && row.saverKey !== filterSaver) return false;
      if (filterPot !== 'all' && row.potKey !== filterPot) return false;
      if (!q) return true;
      const saverName = (saverMap[row.saverKey]?.name || '').toLowerCase();
      const potName = (potMap[row.potKey]?.name || '').toLowerCase();
      const notes = (row.notes || '').toLowerCase();
      const dateStr = (row.date || '').toLowerCase();
      return saverName.includes(q) || potName.includes(q) || notes.includes(q) || dateStr.includes(q);
    });
  }, [entries, filterSaver, filterPot, search, potMap, saverMap]);

  const filteredTotal = useMemo(
    () => filtered.reduce((acc, r) => acc + (Number(r.amount) || 0), 0),
    [filtered]
  );

  const hasFilters = search.trim() !== '' || filterSaver !== 'all' || filterPot !== 'all';

  async function handleConfirmDelete(row) {
    const ok = window.confirm(
      `Delete this ${isWithdrawal ? 'withdrawal' : 'deposit'} of ${formatRp(row.amount)} (${formatDateShort(row.date)})?`
    );
    if (!ok) return;
    setDeletingId(row.id);
    try {
      await onDelete(row.id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header matching Excel rows 2-5 */}
      <section className="rounded-card border border-line overflow-hidden shadow-card">
        <div className="bg-butter/75 px-5 py-5 text-center border-b border-line">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            {isWithdrawal ? 'withdrawal tracker ♡' : 'transaction tracker ♡'}
          </h1>
          <p className="font-display italic text-base text-muted mt-1">{quote}</p>
        </div>

        <div className="bg-sand px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
              {isWithdrawal ? 'Total Withdrawals' : 'Total Deposits'}
            </div>
            <div className="flex items-baseline gap-2.5 justify-center sm:justify-start mt-0.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
                {formatRp(totalAmount)}
              </span>
              <span className="text-xs font-bold text-muted tabular-nums">
                {entries.length} entries so far ♡
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onAdd}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-bold text-ink shadow-card transition hover:brightness-95 ${
              isWithdrawal ? 'bg-beige border-ink/20' : 'bg-wedding border-weddingdeep/30'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isWithdrawal ? 'Add Withdrawal' : 'Add Deposit'}</span>
          </button>
        </div>

        <div className="bg-cream px-5 py-2.5 border-t border-line text-center text-xs text-muted">
          {isWithdrawal
            ? `Example: 20 Jan 2027 · ${settings.saver2Name} · ${settings.potWeddingName} · Rp1,500,000 · Venue deposit ♡ (money leaves ONE pot only)`
            : `Example: 19 Dec 2026 · ${settings.saver1Name} · ${settings.potWeddingName} · Rp500,000 · December saving ♡`}
        </div>
      </section>

      {/* Warning when any pot goes negative */}
      {isWithdrawal && negativePots.length > 0 && (
        <section className="rounded-2xl bg-saver1soft border border-saver1 px-4 py-3 text-xs sm:text-sm font-bold text-saver1deep flex items-start gap-2.5 shadow-card">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            ⚠ Pot below zero:{' '}
            {negativePots.map((p) => `${p.name} (${formatRp(p.balance)})`).join(', ')} — please check the withdrawals.
          </span>
        </section>
      )}

      {/* Filters & Search */}
      <section className="card-cream rounded-2xl p-3.5 shadow-card flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, name, pot, or date..."
            className="w-full bg-page border border-line rounded-xl pl-9 pr-3 py-2 text-sm font-semibold placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-butter"
          />
        </div>
        <div className="grid grid-cols-2 md:flex gap-2">
          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filterSaver}
              onChange={(e) => setFilterSaver(e.target.value)}
              className="w-full bg-page border border-line rounded-xl pl-7 pr-7 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-butter"
            >
              <option value="all">All People</option>
              {savers.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <select
            value={filterPot}
            onChange={(e) => setFilterPot(e.target.value)}
            className="w-full bg-page border border-line rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-butter"
          >
            <option value="all">All Pots</option>
            {pots.map((p) => (
              <option key={p.key} value={p.key}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {hasFilters && (
        <div className="flex items-center justify-between px-1 text-xs font-bold text-muted">
          <span>
            Showing {filtered.length} of {entries.length} entries · Subtotal:{' '}
            <span className="text-ink tabular-nums">{formatRp(filteredTotal)}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilterSaver('all');
              setFilterPot('all');
            }}
            className="underline hover:text-ink"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Entries Table (Desktop) & Card List (Mobile) */}
      <section className="card-cream rounded-card border border-line shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-sand mx-auto flex items-center justify-center text-muted">
              {isWithdrawal ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
            </div>
            <p className="font-display text-2xl text-ink">
              {entries.length === 0
                ? isWithdrawal
                  ? 'no withdrawals yet ✧'
                  : 'no deposits recorded yet ♡'
                : 'no matching entries'}
            </p>
            <p className="text-xs text-muted max-w-sm mx-auto">
              {entries.length === 0
                ? isWithdrawal
                  ? 'Every untouched rupiah brings your dream closer.'
                  : 'Tap the button above to record your very first saving into our shared account.'
                : 'Try adjusting your search or filter selections.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`${isWithdrawal ? 'bg-beige/90' : 'bg-butter/85'} text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink border-b border-line`}>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">{isWithdrawal ? 'Withdrawn by' : 'Depositor'}</th>
                    <th className="py-3 px-4">Savings type</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-4 text-right w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70 text-sm">
                  {filtered.map((row) => {
                    const saver = saverMap[row.saverKey];
                    const pot = potMap[row.potKey];
                    const incomplete = !row.date || !saver || !pot || !row.amount || row.amount <= 0;
                    const saverBadge =
                      row.saverKey === 'saver1'
                        ? 'bg-saver1/80 text-ink'
                        : 'bg-saver2/80 text-ink';
                    const potBadge =
                      row.potKey === 'wedding'
                        ? 'bg-wedding/75 text-ink'
                        : row.potKey === 'saver1'
                        ? 'bg-saver1soft text-ink'
                        : 'bg-saver2soft text-ink';

                    return (
                      <tr
                        key={row.id}
                        className={`transition hover:bg-sand/50 ${incomplete ? 'bg-saver1soft/80' : ''}`}
                      >
                        <td className="py-3 px-4 font-semibold whitespace-nowrap text-ink/90">
                          <div className="flex items-center gap-1.5">
                            {incomplete && <AlertTriangle className="w-3.5 h-3.5 text-saver1deep" />}
                            <span>{formatDateShort(row.date)}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${saverBadge}`}>
                            {saver?.name || 'Missing'}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${potBadge}`}>
                            {pot?.name || 'Invalid pot'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold tabular-nums whitespace-nowrap text-ink">
                          {isWithdrawal ? '−' : ''}
                          {formatRp(row.amount)}
                        </td>
                        <td className="py-3 px-4 text-muted text-xs max-w-xs truncate">
                          {row.notes || '–'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(row)}
                              title="Edit"
                              className="p-1.5 rounded-lg hover:bg-butter/70 text-muted hover:text-ink transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === row.id}
                              onClick={() => handleConfirmDelete(row)}
                              title="Delete"
                              className="p-1.5 rounded-lg hover:bg-saver1soft text-muted hover:text-saver1deep transition disabled:opacity-40"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-line">
              {filtered.map((row) => {
                const saver = saverMap[row.saverKey];
                const pot = potMap[row.potKey];
                const incomplete = !row.date || !saver || !pot || !row.amount || row.amount <= 0;
                const isPink = row.saverKey === 'saver1';
                return (
                  <div
                    key={row.id}
                    className={`p-4 flex items-start justify-between gap-3 ${incomplete ? 'bg-saver1soft/80' : ''}`}
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {incomplete && <AlertTriangle className="w-3.5 h-3.5 text-saver1deep shrink-0" />}
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            isPink ? 'bg-saver1/85 text-ink' : 'bg-saver2/85 text-ink'
                          }`}
                        >
                          {saver?.name || 'Missing'}
                        </span>
                        <span className="text-[11px] font-semibold text-muted">
                          {formatDateShort(row.date)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-ink/90 truncate">
                        {pot?.name || 'Invalid pot'}
                      </div>
                      {row.notes && (
                        <p className="text-xs text-muted line-clamp-2">{row.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-sm font-extrabold text-ink tabular-nums">
                        {isWithdrawal ? '−' : ''}
                        {formatRp(row.amount)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="p-1.5 rounded-lg bg-sand text-muted hover:text-ink"
                          aria-label="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === row.id}
                          onClick={() => handleConfirmDelete(row)}
                          className="p-1.5 rounded-lg bg-saver1soft text-saver1deep disabled:opacity-40"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

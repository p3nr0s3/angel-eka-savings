const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatRp(value, { zeroDash = false } = {}) {
  const n = Math.round(Number(value) || 0);
  if (zeroDash && n === 0) return '–';
  const abs = Math.abs(n).toLocaleString('en-US');
  return n < 0 ? `-Rp${abs}` : `Rp${abs}`;
}

export function formatRpCompact(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1)}M`;
  if (abs >= 1_000) return `${sign}Rp${Math.round(abs / 1_000)}k`;
  return `${sign}Rp${Math.round(abs)}`;
}

export function formatPct(ratio, digits = 1) {
  const n = (Number(ratio) || 0) * 100;
  return `${n.toFixed(digits)}%`;
}

export function formatDateLong(iso) {
  if (!iso || typeof iso !== 'string') return '–';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTH_NAMES[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatDateShort(iso) {
  if (!iso || typeof iso !== 'string') return '–';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTH_SHORT[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatMonthYear(iso) {
  if (!iso || typeof iso !== 'string') return '–';
  const m = /^(\d{4})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${MONTH_NAMES[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatMonthYearShort(iso) {
  if (!iso || typeof iso !== 'string') return '–';
  const m = /^(\d{4})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${MONTH_SHORT[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatAmountInput(value) {
  const digits = String(value ?? '').replace(/[^\d]/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('en-US');
}

export function parseAmountInput(value) {
  const digits = String(value ?? '').replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

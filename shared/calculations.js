import { DEFAULT_SETTINGS, POT_KEYS, SAVER_KEYS } from './defaults.js';

/**
 * Parse YYYY-MM-DD safely as a UTC midnight Date to avoid timezone drift.
 */
export function parseISODate(str) {
  if (!str || typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function toISODate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDays(dateAISO, dateBISO) {
  const a = parseISODate(dateAISO);
  const b = parseISODate(dateBISO);
  if (!a || !b) return 0;
  return Math.floor((a.getTime() - b.getTime()) / 86400000);
}

export function addMonthsUTC(dateISO, months) {
  const dt = parseISODate(dateISO);
  if (!dt) return null;
  const totalMonths = dt.getUTCFullYear() * 12 + dt.getUTCMonth() + months;
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  const day = dt.getUTCDate();
  const maxDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return toISODate(new Date(Date.UTC(y, m, Math.min(day, maxDay))));
}

export function startOfMonthISO(dateISO) {
  const dt = parseISODate(dateISO);
  if (!dt) return null;
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-01`;
}

export function formatRpPlain(amount) {
  const n = Math.round(Number(amount) || 0);
  const abs = Math.abs(n).toLocaleString('en-US');
  return n < 0 ? `-Rp${abs}` : `Rp${abs}`;
}

export function getDailyQuote(quotes, offset = 0, todayISO = getTodayISO()) {
  const list = Array.isArray(quotes) && quotes.length > 0 ? quotes.filter(Boolean) : DEFAULT_SETTINGS.quotes;
  const dt = parseISODate(todayISO) || new Date();
  const epochDays = Math.floor(dt.getTime() / 86400000);
  const idx = ((epochDays + offset) % list.length + list.length) % list.length;
  return list[idx];
}

export function getPotMeta(settings) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  return [
    {
      key: 'wedding',
      name: s.potWeddingName,
      target: Number(s.potWeddingTarget) || 0,
      description: 'shared · for our wedding',
      tone: 'wedding',
    },
    {
      key: 'saver1',
      name: s.potSaver1Name,
      target: Number(s.potSaver1Target) || 0,
      description: `${s.saver1Name}'s own pot`,
      tone: 'saver1',
    },
    {
      key: 'saver2',
      name: s.potSaver2Name,
      target: Number(s.potSaver2Target) || 0,
      description: `${s.saver2Name}'s own pot`,
      tone: 'saver2',
    },
  ];
}

export function getSaverMeta(settings) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  return [
    { key: 'saver1', name: s.saver1Name, tone: 'saver1' },
    { key: 'saver2', name: s.saver2Name, tone: 'saver2' },
  ];
}

/**
 * Exact port of every formula across the 6 Excel sheets.
 */
export function computePlanner(rawSettings, rawDeposits = [], rawWithdrawals = [], todayISO = getTodayISO()) {
  const s = { ...DEFAULT_SETTINGS, ...(rawSettings || {}) };
  const deposits = Array.isArray(rawDeposits) ? rawDeposits : [];
  const withdrawals = Array.isArray(rawWithdrawals) ? rawWithdrawals : [];

  const today = parseISODate(todayISO) ? todayISO : getTodayISO();
  const todayDate = parseISODate(today);
  const startDate = parseISODate(s.savingSince) || todayDate;
  const startISO = toISODate(startDate);

  const daysOfSaving = Math.max(0, diffDays(today, startISO));
  const daysToGo = Math.max(0, diffDays(s.targetDate, today));

  // Settings!C52: MAX(1, (YEAR(TODAY())-YEAR(C4))*12 + MONTH(TODAY())-MONTH(C4) + 1)
  const monthsSoFar = Math.max(
    1,
    (todayDate.getUTCFullYear() - startDate.getUTCFullYear()) * 12 +
      (todayDate.getUTCMonth() - startDate.getUTCMonth()) +
      1
  );

  // Totals & validation
  let totalDeposits = 0;
  let totalWithdrawals = 0;
  let invalidDepositRows = 0;
  let invalidWithdrawalRows = 0;
  let latestActivityISO = null;
  let earliestActivityISO = null;

  const trackActivityDate = (iso) => {
    if (!iso || !parseISODate(iso)) return;
    const clean = iso.slice(0, 10);
    if (!latestActivityISO || clean > latestActivityISO) latestActivityISO = clean;
    if (!earliestActivityISO || clean < earliestActivityISO) earliestActivityISO = clean;
  };

  for (const row of deposits) {
    const amt = Number(row.amount) || 0;
    totalDeposits += amt;
    trackActivityDate(row.date);
    if (!row.date || !SAVER_KEYS.includes(row.saverKey) || !POT_KEYS.includes(row.potKey) || amt <= 0) {
      invalidDepositRows += 1;
    }
  }

  for (const row of withdrawals) {
    const amt = Number(row.amount) || 0;
    totalWithdrawals += amt;
    trackActivityDate(row.date);
    if (!row.date || !SAVER_KEYS.includes(row.saverKey) || !POT_KEYS.includes(row.potKey) || amt <= 0) {
      invalidWithdrawalRows += 1;
    }
  }

  const accountBalance = totalDeposits - totalWithdrawals;
  const avgNetPerMonth = accountBalance / monthsSoFar;

  // Per-pot calculations (Settings!B27:H30 & Our Progress!B7:I10)
  const potMeta = getPotMeta(s);
  const pots = potMeta.map((meta) => {
    const depositsIn = deposits
      .filter((r) => r.potKey === meta.key)
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const withdrawalsOut = withdrawals
      .filter((r) => r.potKey === meta.key)
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const balance = depositsIn - withdrawalsOut;
    const target = meta.target;
    const progress = target > 0 ? Math.max(0, Math.min(1, balance / target)) : 0;
    const remaining = Math.max(0, target - balance);
    const avgPerMonth = balance / monthsSoFar;
    const monthsLeft = remaining <= 0 ? 0 : avgPerMonth <= 0 ? null : Math.ceil(remaining / avgPerMonth);
    const timeLeftLabel =
      remaining <= 0
        ? 'completed ♡'
        : monthsLeft === null
        ? '–'
        : `${Math.floor(monthsLeft / 12)} yr ${monthsLeft % 12} mo`;
    const estimatedCompletion =
      remaining <= 0 ? 'completed' : monthsLeft === null ? null : addMonthsUTC(today, monthsLeft);

    return {
      ...meta,
      depositsIn,
      withdrawalsOut,
      balance,
      progress,
      remaining,
      avgPerMonth,
      monthsLeft,
      timeLeftLabel,
      estimatedCompletion,
    };
  });

  const potsByKey = Object.fromEntries(pots.map((p) => [p.key, p]));
  const sumOfPots = pots.reduce((acc, p) => acc + p.balance, 0);
  const totalTarget = pots.reduce((acc, p) => acc + p.target, 0);
  const totalProgress = totalTarget > 0 ? Math.max(0, Math.min(1, sumOfPots / totalTarget)) : 0;
  const totalRemaining = Math.max(0, totalTarget - sumOfPots);
  const invalidPotDiff = accountBalance - sumOfPots;

  // Reconciliation status (Settings!C51)
  const hasActualBalance = s.actualBalance !== null && s.actualBalance !== undefined && s.actualBalance !== '';
  const actualBalanceNum = hasActualBalance ? Number(s.actualBalance) : null;
  const validActualBalance = actualBalanceNum !== null && Number.isFinite(actualBalanceNum);
  const reconciliationDiff = validActualBalance ? sumOfPots - actualBalanceNum : null;

  let reconciliationLevel = 'ok';
  let reconciliationMessage = `✓ the three pots add up to our one ${s.accountName} account  ·  add your real balance in Settings to double-check`;

  if (pots.some((p) => p.balance < 0)) {
    reconciliationLevel = 'warning';
    reconciliationMessage = '⚠ a pot is below zero – check the withdrawals';
  } else if (Math.abs(invalidPotDiff) >= 0.5) {
    reconciliationLevel = 'warning';
    reconciliationMessage = '⚠ some rows have no valid savings type – fix them so the three pots add up';
  } else if (validActualBalance) {
    if (Math.abs(reconciliationDiff) < 0.5) {
      reconciliationLevel = 'matched';
      reconciliationMessage = `✓ the three pots match our ${s.accountName} balance exactly ♡`;
    } else {
      reconciliationLevel = 'warning';
      reconciliationMessage = `⚠ pots differ from the ${s.accountName} balance by ${formatRpPlain(Math.abs(reconciliationDiff))} – check the entries`;
    }
  }

  // Per-saver calculations (Settings!B36:G37 & B41:E42)
  const saverMeta = getSaverMeta(s);
  const savers = saverMeta.map((meta) => {
    const saverDeposits = deposits.filter((r) => r.saverKey === meta.key);
    const saverWithdrawals = withdrawals.filter((r) => r.saverKey === meta.key);
    const totalIn = saverDeposits.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const totalOut = saverWithdrawals.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const byPot = {
      wedding: saverDeposits.filter((r) => r.potKey === 'wedding').reduce((acc, r) => acc + (Number(r.amount) || 0), 0),
      saver1: saverDeposits.filter((r) => r.potKey === 'saver1').reduce((acc, r) => acc + (Number(r.amount) || 0), 0),
      saver2: saverDeposits.filter((r) => r.potKey === 'saver2').reduce((acc, r) => acc + (Number(r.amount) || 0), 0),
    };
    return {
      ...meta,
      deposits: totalIn,
      shareOfDeposits: totalDeposits === 0 ? 0 : totalIn / totalDeposits,
      transactionsCount: saverDeposits.filter((r) => Number(r.amount) > 0).length,
      withdrawals: totalOut,
      net: totalIn - totalOut,
      byPot,
    };
  });

  // Wedding spotlight (Dashboard!B29:G39 & Our Progress!C15)
  const wedding = potsByKey.wedding;
  const weddingCollectedCapped = Math.max(0, Math.min(wedding.balance, wedding.target));
  const weddingRemainingCapped = Math.max(0, wedding.target - weddingCollectedCapped);
  let weddingForecastStatus = 'start saving to see our forecast ♡';
  let weddingForecastTone = 'neutral';
  if (wedding.remaining <= 0) {
    weddingForecastStatus = 'goal reached ♡';
    weddingForecastTone = 'ok';
  } else if (wedding.avgPerMonth > 0 && wedding.estimatedCompletion) {
    if (wedding.estimatedCompletion <= s.targetDate) {
      weddingForecastStatus = 'on track ✧';
      weddingForecastTone = 'ok';
    } else {
      weddingForecastStatus = 'a little behind – keep going ♡';
      weddingForecastTone = 'behind';
    }
  }

  // Monthly Summary (cumulative through recap cut-off; includes any entries dated before savingSince)
  const recapCutoffISO = latestActivityISO && latestActivityISO > today ? latestActivityISO : today;
  const configuredStartMonth = startOfMonthISO(startISO);
  const earliestActivityMonth = earliestActivityISO ? startOfMonthISO(earliestActivityISO) : null;
  const startMonthISO =
    earliestActivityMonth && configuredStartMonth && earliestActivityMonth < configuredStartMonth
      ? earliestActivityMonth
      : configuredStartMonth;
  const cutoffMonthISO = startOfMonthISO(recapCutoffISO);
  const targetMonthLimit = startOfMonthISO(s.targetDate);
  const endMonthISO =
    cutoffMonthISO && startMonthISO && cutoffMonthISO >= startMonthISO ? cutoffMonthISO : startMonthISO;

  // Build list of months from startMonthISO to endMonthISO
  const months = [];
  let cursor = startMonthISO;
  let guard = 0;
  while (cursor && cursor <= endMonthISO && guard < 240) {
    const nextCursor = addMonthsUTC(cursor, 1);
    const inMonth = (r) => r.date && r.date.slice(0, 10) >= cursor && r.date.slice(0, 10) < nextCursor;
    const upToMonth = (r) => r.date && r.date.slice(0, 10) < nextCursor;

    const saver1In = deposits
      .filter((r) => inMonth(r) && r.saverKey === 'saver1')
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const saver2In = deposits
      .filter((r) => inMonth(r) && r.saverKey === 'saver2')
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const totalIn = deposits.filter(inMonth).reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const monthWithdrawals = withdrawals.filter(inMonth).reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const netThisMonth = totalIn - monthWithdrawals;

    const prevAccount = months.length > 0 ? months[months.length - 1].accountBalance : 0;
    const accountCum = prevAccount + netThisMonth;

    const potCum = (key) =>
      deposits.filter((r) => upToMonth(r) && r.potKey === key).reduce((acc, r) => acc + (Number(r.amount) || 0), 0) -
      withdrawals.filter((r) => upToMonth(r) && r.potKey === key).reduce((acc, r) => acc + (Number(r.amount) || 0), 0);

    const weddingBalance = potCum('wedding');
    const saver1Balance = potCum('saver1');
    const saver2Balance = potCum('saver2');
    const weddingPct = wedding.target > 0 ? weddingBalance / wedding.target : 0;

    months.push({
      monthISO: cursor,
      saver1In,
      saver2In,
      totalIn,
      withdrawals: monthWithdrawals,
      netThisMonth,
      accountBalance: accountCum,
      weddingBalance,
      saver1Balance,
      saver2Balance,
      weddingPct,
    });

    cursor = nextCursor;
    guard += 1;
  }

  const monthlyTotals = {
    saver1In: months.reduce((a, m) => a + m.saver1In, 0),
    saver2In: months.reduce((a, m) => a + m.saver2In, 0),
    totalIn: months.reduce((a, m) => a + m.totalIn, 0),
    withdrawals: months.reduce((a, m) => a + m.withdrawals, 0),
    netThisMonth: months.reduce((a, m) => a + m.netThisMonth, 0),
    accountBalance: sumOfPots,
    weddingBalance: potsByKey.wedding.balance,
    saver1Balance: potsByKey.saver1.balance,
    saver2Balance: potsByKey.saver2.balance,
    weddingPct: potsByKey.wedding.progress,
  };

  // Dream Simulator (Our Progress!B19:I21)
  const simYears = Array.isArray(s.simYears) && s.simYears.length === 3
    ? s.simYears.map((y) => Math.max(1, Math.min(50, Math.round(Number(y) || 1))))
    : [3, 4, 5];

  const weddingDepositsSum = savers[0].byPot.wedding + savers[1].byPot.wedding;
  const saver1WeddingRatio = weddingDepositsSum === 0 ? 0.5 : savers[0].byPot.wedding / weddingDepositsSum;
  const saver2WeddingRatio = 1 - saver1WeddingRatio;

  const simulator = simYears.map((years) => {
    const totalMonths = years * 12;
    const weddingMonthly = potsByKey.wedding.remaining / totalMonths;
    const saver1Monthly = potsByKey.saver1.remaining / totalMonths;
    const saver2Monthly = potsByKey.saver2.remaining / totalMonths;
    const allMonthly = weddingMonthly + saver1Monthly + saver2Monthly;
    const saver1ShareMonthly = weddingMonthly * saver1WeddingRatio;
    const saver2ShareMonthly = weddingMonthly - saver1ShareMonthly;

    const onTrack = allMonthly === 0 || (avgNetPerMonth > 0 && allMonthly <= avgNetPerMonth);

    return {
      years,
      targetMonthISO: addMonthsUTC(today, totalMonths),
      weddingMonthly,
      saver1Monthly,
      saver2Monthly,
      allMonthly,
      currentPace: avgNetPerMonth,
      onTrack,
      status: onTrack ? 'on track ✧' : 'keep going ♡',
      saver1ShareMonthly,
      saver2ShareMonthly,
      splitLabel: `${Math.round(saver1WeddingRatio * 100)}% : ${Math.round(saver2WeddingRatio * 100)}%`,
    };
  });

  // Rotating quotes matching Excel offsets
  const rotatingQuotes = {
    dashboardTop: getDailyQuote(s.quotes, 0, today),
    transactions: getDailyQuote(s.quotes, 1, today),
    dashboardSpotlight: getDailyQuote(s.quotes, 2, today),
    withdrawals: getDailyQuote(s.quotes, 3, today),
    progress: getDailyQuote(s.quotes, 3, today),
    dashboardFooter: getDailyQuote(s.quotes, 4, today),
    monthly: getDailyQuote(s.quotes, 5, today),
  };

  return {
    today,
    daysOfSaving,
    daysToGo,
    monthsSoFar,
    latestActivityISO,
    recapCutoffISO,
    targetMonthLimit,
    totalDeposits,
    totalWithdrawals,
    accountBalance,
    sumOfPots,
    totalTarget,
    totalProgress,
    totalRemaining,
    avgNetPerMonth,
    invalidPotDiff,
    invalidDepositRows,
    invalidWithdrawalRows,
    reconciliation: {
      level: reconciliationLevel,
      message: reconciliationMessage,
      actualBalance: validActualBalance ? actualBalanceNum : null,
      difference: reconciliationDiff,
    },
    pots,
    potsByKey,
    savers,
    weddingSpotlight: {
      collectedSoFar: weddingCollectedCapped,
      remainingTarget: weddingRemainingCapped,
      progress: wedding.progress,
      target: wedding.target,
      forecastStatus: weddingForecastStatus,
      forecastTone: weddingForecastTone,
    },
    monthlySummary: {
      rows: months,
      totals: monthlyTotals,
    },
    simulator,
    weddingSplitRatio: {
      saver1: saver1WeddingRatio,
      saver2: saver2WeddingRatio,
      label: `${Math.round(saver1WeddingRatio * 100)}% : ${Math.round(saver2WeddingRatio * 100)}%`,
      hasDeposits: weddingDepositsSum > 0,
    },
    rotatingQuotes,
    depositCount: deposits.length,
    withdrawalCount: withdrawals.length,
  };
}

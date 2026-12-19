import { Router } from 'express';
import { pool, formatEntryRow, ensureDatabaseReady, isDatabaseConfigured } from './db.js';
import {
  verifyPassword,
  issueSessionCookie,
  clearSessionCookie,
  isAuthenticated,
  isAuthConfigured,
  requireAuth,
} from './auth.js';
import { DEFAULT_SETTINGS, POT_KEYS, SAVER_KEYS } from '../shared/defaults.js';
import { THEME_PRESETS } from '../shared/themes.js';

const router = Router();
const VALID_THEME_IDS = new Set(THEME_PRESETS.map((t) => t.id));

function cleanDate(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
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
  return trimmed;
}

function sanitizeEntryPayload(body) {
  const date = cleanDate(body?.date);
  const saverKey = body?.saverKey;
  const potKey = body?.potKey;
  const amount = Number(body?.amount);
  const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 300) : '';

  if (!date) return { error: 'Please select a valid date.' };
  if (!SAVER_KEYS.includes(saverKey)) return { error: 'Please select who made this transaction.' };
  if (!POT_KEYS.includes(potKey)) return { error: 'Please select a valid savings pot.' };
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'Amount must be greater than Rp0.' };
  if (amount > 999999999999) return { error: 'Amount is too large.' };

  return { value: { date, saverKey, potKey, amount: Math.round(amount), notes } };
}

function sanitizeSettings(input, current) {
  const base = { ...DEFAULT_SETTINGS, ...(current || {}) };
  const str = (val, fallback, max = 160) =>
    typeof val === 'string' ? val.trim().slice(0, max) : fallback;
  const num = (val, fallback) => {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
  };

  let actualBalance = base.actualBalance;
  if ('actualBalance' in (input || {})) {
    if (input.actualBalance === null || input.actualBalance === '' || input.actualBalance === undefined) {
      actualBalance = null;
    } else {
      const parsed = Number(input.actualBalance);
      actualBalance = Number.isFinite(parsed) ? Math.round(parsed) : base.actualBalance;
    }
  }

  const quotes = Array.isArray(input?.quotes)
    ? input.quotes
        .slice(0, 6)
        .map((q, i) => str(q, base.quotes[i] || '', 140))
    : base.quotes;
  while (quotes.length < 6) quotes.push(DEFAULT_SETTINGS.quotes[quotes.length] || '');

  const simYears = Array.isArray(input?.simYears)
    ? input.simYears.slice(0, 3).map((y, i) => {
        const n = Math.round(Number(y));
        return Number.isFinite(n) && n >= 1 && n <= 50 ? n : base.simYears[i] || [3, 4, 5][i];
      })
    : base.simYears;
  while (simYears.length < 3) simYears.push([3, 4, 5][simYears.length]);

  const themePreset = VALID_THEME_IDS.has(input?.themePreset) ? input.themePreset : base.themePreset;

  return {
    titleMain: str(input?.titleMain, base.titleMain, 60) || DEFAULT_SETTINGS.titleMain,
    titleSub: str(input?.titleSub, base.titleSub, 80),
    headerQuote: str(input?.headerQuote, base.headerQuote, 180),
    savingSince: cleanDate(input?.savingSince) || base.savingSince,
    targetDate: cleanDate(input?.targetDate) || base.targetDate,
    accountName: str(input?.accountName, base.accountName, 60) || DEFAULT_SETTINGS.accountName,
    actualBalance,
    saver1Name: str(input?.saver1Name, base.saver1Name, 40) || DEFAULT_SETTINGS.saver1Name,
    saver2Name: str(input?.saver2Name, base.saver2Name, 40) || DEFAULT_SETTINGS.saver2Name,
    potWeddingName: str(input?.potWeddingName, base.potWeddingName, 60) || DEFAULT_SETTINGS.potWeddingName,
    potWeddingTarget: num(input?.potWeddingTarget, base.potWeddingTarget),
    potSaver1Name: str(input?.potSaver1Name, base.potSaver1Name, 60) || DEFAULT_SETTINGS.potSaver1Name,
    potSaver1Target: num(input?.potSaver1Target, base.potSaver1Target),
    potSaver2Name: str(input?.potSaver2Name, base.potSaver2Name, 60) || DEFAULT_SETTINGS.potSaver2Name,
    potSaver2Target: num(input?.potSaver2Target, base.potSaver2Target),
    quotes,
    showFooterVerse: typeof input?.showFooterVerse === 'boolean' ? input.showFooterVerse : base.showFooterVerse,
    footerHeading: str(input?.footerHeading, base.footerHeading, 100),
    footerVerse: str(input?.footerVerse, base.footerVerse, 280),
    footerReference: str(input?.footerReference, base.footerReference, 80),
    footerPrayer: str(input?.footerPrayer, base.footerPrayer, 240),
    simYears,
    themePreset,
  };
}

function formatDbError(err, fallback) {
  if (err?.code === 'MISSING_DATABASE_URL' || !isDatabaseConfigured()) {
    return 'Database belum terhubung: DATABASE_URL belum diisi di Environment Variables Render.';
  }
  if (err?.code === '28P01') {
    return 'Database menolak login (password/username di DATABASE_URL salah).';
  }
  if (err?.code === 'ENOTFOUND' || err?.code === 'ECONNREFUSED') {
    return `Tidak bisa menjangkau server database (${err.code}). Cek DATABASE_URL & status Neon/Postgres.`;
  }
  if (err?.code === '42P01') {
    return 'Tabel database belum tersedia. Coba muat ulang halaman atau cek logs Render.';
  }
  const detail = err?.code || err?.message;
  return detail ? `${fallback} (${detail})` : fallback;
}

// Health check for Render
router.get('/health', async (_req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      ok: false,
      db: 'not_configured',
      error: 'DATABASE_URL is not set in environment variables.',
    });
  }
  try {
    await ensureDatabaseReady();
    await pool.query('SELECT 1');
    return res.json({ ok: true, db: 'connected' });
  } catch (err) {
    return res.status(503).json({ ok: false, db: 'disconnected', code: err.code || null, error: err.message });
  }
});

// Auth endpoints
router.get('/auth/status', async (req, res) => {
  const authenticated = isAuthenticated(req);
  let branding = {
    titleMain: DEFAULT_SETTINGS.titleMain,
    titleSub: DEFAULT_SETTINGS.titleSub,
    themePreset: DEFAULT_SETTINGS.themePreset,
  };
  try {
    const result = await pool.query('SELECT data FROM settings WHERE id = 1');
    if (result.rows[0]?.data) {
      const d = result.rows[0].data;
      branding = {
        titleMain: d.titleMain || DEFAULT_SETTINGS.titleMain,
        titleSub: d.titleSub || DEFAULT_SETTINGS.titleSub,
        themePreset: d.themePreset || DEFAULT_SETTINGS.themePreset,
      };
    }
  } catch {
    // Keep defaults if DB is still waking up
  }
  return res.json({
    authenticated,
    authRequired: isAuthConfigured(),
    branding,
  });
});

// Simple brute-force delay on failed logins with periodic pruning
const failedAttempts = new Map();
function pruneFailedAttempts(now) {
  if (failedAttempts.size < 200) return;
  for (const [k, v] of failedAttempts.entries()) {
    if (now > v.resetAt) failedAttempts.delete(k);
  }
}

router.post('/auth/login', (req, res) => {
  const now = Date.now();
  pruneFailedAttempts(now);
  const ip = req.ip || 'unknown';
  const entry = failedAttempts.get(ip) || { count: 0, resetAt: now + 60000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60000;
  }
  if (entry.count >= 10) {
    return res.status(429).json({ error: 'Too many attempts. Please wait a minute and try again.' });
  }

  const password = req.body?.password ?? '';
  if (!verifyPassword(String(password))) {
    entry.count += 1;
    failedAttempts.set(ip, entry);
    return res.status(401).json({ error: 'Wrong PIN or password. Please try again ♡' });
  }

  failedAttempts.delete(ip);
  issueSessionCookie(res, req);
  return res.json({ ok: true });
});

router.post('/auth/logout', (req, res) => {
  clearSessionCookie(res, req);
  return res.json({ ok: true });
});

// All endpoints below require authentication
router.use(requireAuth);

// Load full planner state
router.get('/planner', async (_req, res) => {
  try {
    await ensureDatabaseReady();
    const [settingsRes, depositsRes, withdrawalsRes] = await Promise.all([
      pool.query('SELECT data FROM settings WHERE id = 1'),
      pool.query('SELECT * FROM deposits ORDER BY entry_date DESC, id DESC'),
      pool.query('SELECT * FROM withdrawals ORDER BY entry_date DESC, id DESC'),
    ]);

    const settings = { ...DEFAULT_SETTINGS, ...(settingsRes.rows[0]?.data || {}) };
    return res.json({
      settings,
      deposits: depositsRes.rows.map(formatEntryRow),
      withdrawals: withdrawalsRes.rows.map(formatEntryRow),
    });
  } catch (err) {
    console.error('[api] GET /planner failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to load planner data.') });
  }
});

// Update settings (partial or full)
router.put('/settings', async (req, res) => {
  try {
    await ensureDatabaseReady();
    const currentRes = await pool.query('SELECT data FROM settings WHERE id = 1');
    const current = currentRes.rows[0]?.data || DEFAULT_SETTINGS;
    const merged = sanitizeSettings(req.body, current);

    await pool.query(
      `
        INSERT INTO settings (id, data, updated_at)
        VALUES (1, $1::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET data = $1::jsonb, updated_at = NOW();
      `,
      [JSON.stringify(merged)]
    );

    return res.json({ settings: merged });
  } catch (err) {
    console.error('[api] PUT /settings failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to save settings.') });
  }
});

// Deposits CRUD
router.post('/deposits', async (req, res) => {
  const { error, value } = sanitizeEntryPayload(req.body);
  if (error) return res.status(400).json({ error });

  try {
    await ensureDatabaseReady();
    const result = await pool.query(
      `
        INSERT INTO deposits (entry_date, saver_key, pot_key, amount, notes)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
      `,
      [value.date, value.saverKey, value.potKey, value.amount, value.notes]
    );
    return res.status(201).json({ entry: formatEntryRow(result.rows[0]) });
  } catch (err) {
    console.error('[api] POST /deposits failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to add deposit.') });
  }
});

router.put('/deposits/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid deposit ID.' });

  const { error, value } = sanitizeEntryPayload(req.body);
  if (error) return res.status(400).json({ error });

  try {
    await ensureDatabaseReady();
    const result = await pool.query(
      `
        UPDATE deposits
        SET entry_date = $1, saver_key = $2, pot_key = $3, amount = $4, notes = $5, updated_at = NOW()
        WHERE id = $6
        RETURNING *;
      `,
      [value.date, value.saverKey, value.potKey, value.amount, value.notes, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Deposit not found.' });
    return res.json({ entry: formatEntryRow(result.rows[0]) });
  } catch (err) {
    console.error('[api] PUT /deposits/:id failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to update deposit.') });
  }
});

router.delete('/deposits/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid deposit ID.' });

  try {
    await ensureDatabaseReady();
    const result = await pool.query('DELETE FROM deposits WHERE id = $1 RETURNING id;', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Deposit not found.' });
    return res.json({ ok: true, id });
  } catch (err) {
    console.error('[api] DELETE /deposits/:id failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to delete deposit.') });
  }
});

// Withdrawals CRUD
router.post('/withdrawals', async (req, res) => {
  const { error, value } = sanitizeEntryPayload(req.body);
  if (error) return res.status(400).json({ error });

  try {
    await ensureDatabaseReady();
    const result = await pool.query(
      `
        INSERT INTO withdrawals (entry_date, saver_key, pot_key, amount, notes)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
      `,
      [value.date, value.saverKey, value.potKey, value.amount, value.notes]
    );
    return res.status(201).json({ entry: formatEntryRow(result.rows[0]) });
  } catch (err) {
    console.error('[api] POST /withdrawals failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to add withdrawal.') });
  }
});

router.put('/withdrawals/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid withdrawal ID.' });

  const { error, value } = sanitizeEntryPayload(req.body);
  if (error) return res.status(400).json({ error });

  try {
    await ensureDatabaseReady();
    const result = await pool.query(
      `
        UPDATE withdrawals
        SET entry_date = $1, saver_key = $2, pot_key = $3, amount = $4, notes = $5, updated_at = NOW()
        WHERE id = $6
        RETURNING *;
      `,
      [value.date, value.saverKey, value.potKey, value.amount, value.notes, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Withdrawal not found.' });
    return res.json({ entry: formatEntryRow(result.rows[0]) });
  } catch (err) {
    console.error('[api] PUT /withdrawals/:id failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to update withdrawal.') });
  }
});

router.delete('/withdrawals/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid withdrawal ID.' });

  try {
    await ensureDatabaseReady();
    const result = await pool.query('DELETE FROM withdrawals WHERE id = $1 RETURNING id;', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Withdrawal not found.' });
    return res.json({ ok: true, id });
  } catch (err) {
    console.error('[api] DELETE /withdrawals/:id failed:', err);
    return res.status(500).json({ error: formatDbError(err, 'Failed to delete withdrawal.') });
  }
});

export default router;

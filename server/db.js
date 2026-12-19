import pg from 'pg';
import { DEFAULT_SETTINGS } from '../shared/defaults.js';

const { Pool } = pg;

function normalizeDatabaseUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let url = raw.trim();
  // Strip accidental surrounding quotes when pasted into Render/env files
  if ((url.startsWith('"') && url.endsWith('"')) || (url.startsWith("'") && url.endsWith("'"))) {
    url = url.slice(1, -1).trim();
  }
  return url;
}

const DATABASE_URL = normalizeDatabaseUrl(process.env.DATABASE_URL);

function buildPoolConfig(rawUrl) {
  if (!rawUrl) return {};
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return { connectionString: rawUrl };
  }

  const sslMode = (parsedUrl.searchParams.get('sslmode') || '').toLowerCase();
  const isCloudDb =
    rawUrl.includes('neon.tech') ||
    rawUrl.includes('render.com') ||
    rawUrl.includes('supabase.') ||
    process.env.NODE_ENV === 'production';

  let ssl = false;
  if (process.env.DB_SSL === 'false' || sslMode === 'disable') {
    ssl = false;
  } else if (sslMode === 'verify-full') {
    ssl = { rejectUnauthorized: true };
  } else if (sslMode || isCloudDb) {
    // Strip sslmode so pg-connection-string v2.14+ doesn't override ssl with {} or emit warnings
    parsedUrl.searchParams.delete('sslmode');
    parsedUrl.searchParams.delete('uselibpqcompat');
    ssl = { rejectUnauthorized: false };
  }

  return {
    connectionString: parsedUrl.toString(),
    ssl,
  };
}

if (!DATABASE_URL) {
  console.warn('[db] WARNING: DATABASE_URL is not set. Set it in .env or Render Environment Variables.');
}

export const pool = new Pool({
  ...buildPoolConfig(DATABASE_URL),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export function isDatabaseConfigured() {
  return Boolean(DATABASE_URL);
}

let dbReady = false;
let initPromise = null;

pool.on('error', (err) => {
  console.error('[db] Unexpected idle client error:', err.message);
});

export async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS deposits (
      id BIGSERIAL PRIMARY KEY,
      entry_date DATE NOT NULL,
      saver_key TEXT NOT NULL CHECK (saver_key IN ('saver1', 'saver2')),
      pot_key TEXT NOT NULL CHECK (pot_key IN ('wedding', 'saver1', 'saver2')),
      amount NUMERIC(18, 2) NOT NULL CHECK (amount >= 0),
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS withdrawals (
      id BIGSERIAL PRIMARY KEY,
      entry_date DATE NOT NULL,
      saver_key TEXT NOT NULL CHECK (saver_key IN ('saver1', 'saver2')),
      pot_key TEXT NOT NULL CHECK (pot_key IN ('wedding', 'saver1', 'saver2')),
      amount NUMERIC(18, 2) NOT NULL CHECK (amount >= 0),
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_deposits_date ON deposits (entry_date DESC, id DESC);
  `);
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_withdrawals_date ON withdrawals (entry_date DESC, id DESC);
  `);

  await pool.query(
    `
      INSERT INTO settings (id, data)
      VALUES (1, $1::jsonb)
      ON CONFLICT (id) DO NOTHING;
    `,
    [JSON.stringify(DEFAULT_SETTINGS)]
  );

  dbReady = true;
  console.log('[db] Schema ready & default settings ensured.');
}

export async function ensureDatabaseReady() {
  if (!DATABASE_URL) {
    const err = new Error('DATABASE_URL is not set on the server.');
    err.code = 'MISSING_DATABASE_URL';
    throw err;
  }
  if (dbReady) return;
  if (!initPromise) {
    initPromise = initDatabase().catch((err) => {
      initPromise = null;
      dbReady = false;
      throw err;
    });
  }
  await initPromise;
}

export function formatEntryRow(row) {
  let dateStr = '';
  if (row.entry_date instanceof Date) {
    const y = row.entry_date.getUTCFullYear();
    const m = String(row.entry_date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(row.entry_date.getUTCDate()).padStart(2, '0');
    dateStr = `${y}-${m}-${d}`;
  } else if (typeof row.entry_date === 'string') {
    dateStr = row.entry_date.slice(0, 10);
  }
  return {
    id: Number(row.id),
    date: dateStr,
    saverKey: row.saver_key,
    potKey: row.pot_key,
    amount: Number(row.amount),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

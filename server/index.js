import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { ensureDatabaseReady, isDatabaseConfigured } from './db.js';
import apiRoutes from './routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1); // Required on Render so secure cookies & req.ip work behind proxy
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));
app.use(cookieParser());

// API routes
app.use('/api', apiRoutes);

// Serve built Vite frontend
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      maxAge: '7d',
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('sw.js') || filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.send('Frontend not built yet. Run "npm run build" first.');
  });
}

async function start() {
  if (isDatabaseConfigured()) {
    try {
      await ensureDatabaseReady();
    } catch (err) {
      console.error('[server] Initial DB setup failed (will retry on request):', err.code || err.message);
    }
  } else {
    console.warn('[server] Starting without DATABASE_URL — API DB calls will fail until configured.');
  }

  if (!process.env.APP_PASSWORD) {
    console.warn('[server] APP_PASSWORD is not set — app will open without a login gate.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] angel ♡ eka savings planner running on port ${PORT}`);
  });
}

start();

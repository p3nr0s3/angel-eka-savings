import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from './api.js';
import { computePlanner } from '../shared/calculations.js';
import { DEFAULT_SETTINGS } from '../shared/defaults.js';
import { getThemeById } from '../shared/themes.js';
import LoginScreen from './components/LoginScreen.jsx';
import NavShell from './components/NavShell.jsx';
import EntryModal from './components/EntryModal.jsx';
import Toast from './components/Toast.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LedgerPage from './pages/LedgerPage.jsx';
import MonthlySummaryPage from './pages/MonthlySummaryPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function applyThemeVars(themeId) {
  const theme = getThemeById(themeId);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(theme.vars)) {
    root.style.setProperty(k, v);
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme.vars['--bg-butter']);
  return theme;
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authRequired, setAuthRequired] = useState(true);
  const [branding, setBranding] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [activeThemeId, setActiveThemeId] = useState(DEFAULT_SETTINGS.themePreset);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [modalState, setModalState] = useState({ open: false, mode: 'deposit', entry: null });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    window.clearTimeout(window.__aeToastTimer);
    window.__aeToastTimer = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const theme = useMemo(() => getThemeById(activeThemeId), [activeThemeId]);

  useEffect(() => {
    applyThemeVars(activeThemeId);
  }, [activeThemeId]);

  const loadPlanner = useCallback(async () => {
    setLoadingData(true);
    setLoadError('');
    try {
      const data = await api.getPlanner();
      const mergedSettings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
      setSettings(mergedSettings);
      setDeposits(data.deposits || []);
      setWithdrawals(data.withdrawals || []);
      setActiveThemeId(mergedSettings.themePreset || DEFAULT_SETTINGS.themePreset);
      document.title = `${mergedSettings.titleMain} · ${mergedSettings.titleSub}`;
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
      } else {
        setLoadError(err.message || 'Failed to load data.');
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const status = await api.authStatus();
        setAuthRequired(Boolean(status.authRequired));
        setBranding(status.branding || null);
        if (status.branding?.themePreset) {
          setActiveThemeId(status.branding.themePreset);
        }
        if (status.authenticated) {
          setAuthenticated(true);
          await loadPlanner();
        }
      } catch (err) {
        setLoadError(err.message || 'Could not reach server.');
      } finally {
        setBooting(false);
      }
    }
    init();
  }, [loadPlanner]);

  const calc = useMemo(
    () => computePlanner(settings, deposits, withdrawals),
    [settings, deposits, withdrawals]
  );

  async function handleLoginSuccess() {
    setAuthenticated(true);
    await loadPlanner();
    showToast('Welcome back ♡');
  }

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      setAuthenticated(false);
      setActiveTab('dashboard');
    }
  }

  function openQuickAdd(mode = 'deposit') {
    setModalState({ open: true, mode, entry: null });
  }

  function openEdit(mode, entry) {
    setModalState({ open: true, mode, entry });
  }

  async function handleSaveEntry(kind, id, payload) {
    if (kind === 'deposit') {
      if (id) {
        const res = await api.updateDeposit(id, payload);
        setDeposits((prev) =>
          prev.map((r) => (r.id === id ? res.entry : r)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        );
        showToast('Deposit updated ♡');
      } else {
        const res = await api.createDeposit(payload);
        setDeposits((prev) =>
          [res.entry, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        );
        showToast('Saving deposit added ♡');
      }
    } else {
      if (id) {
        const res = await api.updateWithdrawal(id, payload);
        setWithdrawals((prev) =>
          prev.map((r) => (r.id === id ? res.entry : r)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        );
        showToast('Withdrawal updated');
      } else {
        const res = await api.createWithdrawal(payload);
        setWithdrawals((prev) =>
          [res.entry, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        );
        showToast('Withdrawal recorded');
      }
    }
  }

  async function handleDeleteDeposit(id) {
    try {
      await api.deleteDeposit(id);
      setDeposits((prev) => prev.filter((r) => r.id !== id));
      showToast('Deposit deleted');
    } catch (err) {
      showToast(err.message || 'Failed to delete deposit', 'error');
    }
  }

  async function handleDeleteWithdrawal(id) {
    try {
      await api.deleteWithdrawal(id);
      setWithdrawals((prev) => prev.filter((r) => r.id !== id));
      showToast('Withdrawal deleted');
    } catch (err) {
      showToast(err.message || 'Failed to delete withdrawal', 'error');
    }
  }

  async function handleSaveSettings(nextSettings) {
    try {
      const res = await api.saveSettings(nextSettings);
      const saved = { ...DEFAULT_SETTINGS, ...(res.settings || {}) };
      setSettings(saved);
      setActiveThemeId(saved.themePreset);
      document.title = `${saved.titleMain} · ${saved.titleSub}`;
      showToast('Settings saved ♡');
    } catch (err) {
      showToast(err.message || 'Failed to save settings', 'error');
    }
  }

  async function handleSaveSimYears(simYears) {
    await handleSaveSettings({ ...settings, simYears });
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-paper flex flex-col items-center justify-center gap-3 text-muted">
        <Loader2 className="w-6 h-6 animate-spin" />
        <p className="font-display text-xl">opening our savings book ♡</p>
      </div>
    );
  }

  if (!authenticated) {
    return <LoginScreen branding={branding} onSuccess={handleLoginSuccess} />;
  }

  return (
    <NavShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        if (activeTab === 'settings' && tab !== 'settings' && activeThemeId !== settings.themePreset) {
          setActiveThemeId(settings.themePreset || DEFAULT_SETTINGS.themePreset);
        }
        setActiveTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      settings={settings}
      authRequired={authRequired}
      onLogout={handleLogout}
      onQuickAdd={openQuickAdd}
    >
      {loadError && (
        <div className="mb-4 rounded-2xl bg-saver1soft border border-saver1 px-4 py-3 text-xs font-bold text-saver1deep flex items-center justify-between">
          <span>{loadError}</span>
          <button type="button" onClick={loadPlanner} className="underline ml-3">
            Retry
          </button>
        </div>
      )}

      {loadingData && deposits.length === 0 && withdrawals.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2 text-muted">
          <Loader2 className="w-6 h-6 animate-spin" />
          <p className="text-sm font-semibold">Loading our savings...</p>
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <DashboardPage
              settings={settings}
              calc={calc}
              theme={theme}
              onNavigate={setActiveTab}
              onQuickAdd={openQuickAdd}
            />
          )}
          {activeTab === 'transactions' && (
            <LedgerPage
              kind="deposit"
              entries={deposits}
              totalAmount={calc.totalDeposits}
              quote={calc.rotatingQuotes.transactions}
              settings={settings}
              onAdd={() => openQuickAdd('deposit')}
              onEdit={(entry) => openEdit('deposit', entry)}
              onDelete={handleDeleteDeposit}
            />
          )}
          {activeTab === 'withdrawals' && (
            <LedgerPage
              kind="withdrawal"
              entries={withdrawals}
              totalAmount={calc.totalWithdrawals}
              quote={calc.rotatingQuotes.withdrawals}
              settings={settings}
              negativePots={calc.pots.filter((p) => p.balance < 0)}
              onAdd={() => openQuickAdd('withdrawal')}
              onEdit={(entry) => openEdit('withdrawal', entry)}
              onDelete={handleDeleteWithdrawal}
            />
          )}
          {activeTab === 'monthly' && (
            <MonthlySummaryPage settings={settings} calc={calc} theme={theme} />
          )}
          {activeTab === 'progress' && (
            <ProgressPage settings={settings} calc={calc} onSaveSimYears={handleSaveSimYears} />
          )}
          {activeTab === 'settings' && (
            <SettingsPage
              settings={settings}
              calc={calc}
              onSave={handleSaveSettings}
              onPreviewTheme={(id) => setActiveThemeId(id)}
            />
          )}
        </>
      )}

      <EntryModal
        open={modalState.open}
        mode={modalState.mode}
        initialEntry={modalState.entry}
        settings={settings}
        potsByKey={calc.potsByKey}
        onClose={() => setModalState((s) => ({ ...s, open: false, entry: null }))}
        onSave={handleSaveEntry}
      />

      <Toast toast={toast} />
    </NavShell>
  );
}

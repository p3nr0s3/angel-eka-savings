import React from 'react';
import {
  Home,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarRange,
  Sparkles,
  Settings,
  Plus,
  LogOut,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'transactions', label: 'Transactions', shortLabel: 'Deposits', icon: ArrowDownLeft },
  { id: 'withdrawals', label: 'Withdrawals', shortLabel: 'Withdraw', icon: ArrowUpRight },
  { id: 'monthly', label: 'Monthly Summary', shortLabel: 'Monthly', icon: CalendarRange },
  { id: 'progress', label: 'Our Progress', shortLabel: 'Progress', icon: Sparkles },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export default function NavShell({
  activeTab,
  onSelectTab,
  settings,
  authRequired,
  onLogout,
  onQuickAdd,
  children,
}) {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* Desktop / Tablet Top Bar */}
      <header className="sticky top-0 z-30 bg-butter/85 backdrop-blur-md border-b border-line shadow-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <span className="w-9 h-9 rounded-full bg-cream border border-beige flex items-center justify-center text-saver1deep shadow-card text-sm">
              ♡
            </span>
            <div className="leading-tight">
              <div className="font-display text-xl sm:text-2xl font-semibold text-ink tracking-wide group-hover:opacity-80 transition">
                {settings.titleMain}
              </div>
              <div className="text-[10px] sm:text-[11px] text-muted tracking-[0.14em] uppercase hidden sm:block">
                {settings.titleSub}
              </div>
            </div>
          </button>

          {/* Desktop Navigation Pills */}
          <nav className="hidden lg:flex items-center gap-1 bg-cream/70 p-1 rounded-2xl border border-line">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-beige text-ink shadow-sm'
                      : 'text-muted hover:text-ink hover:bg-sand/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.shortLabel === 'Home' ? 'Dashboard' : item.label === 'Monthly Summary' ? 'Monthly' : item.label === 'Our Progress' ? 'Progress' : item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onQuickAdd('deposit')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-wedding hover:brightness-95 border border-weddingdeep/25 text-xs font-bold text-ink shadow-card transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Saving</span>
            </button>
            {authRequired && (
              <button
                type="button"
                onClick={onLogout}
                title="Lock app"
                aria-label="Lock app"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-cream/80 hover:bg-sand border border-line text-muted hover:text-ink transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Tablet secondary tab bar */}
        <div className="hidden md:flex lg:hidden max-w-6xl mx-auto px-4 pb-2.5 gap-1.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  active ? 'bg-cream border border-beige text-ink shadow-card' : 'text-muted hover:bg-cream/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12">
        {children}
      </main>

      {/* Mobile Floating Quick-Add Button */}
      <button
        type="button"
        onClick={() => onQuickAdd(activeTab === 'withdrawals' ? 'withdrawal' : 'deposit')}
        aria-label={activeTab === 'withdrawals' ? 'Add withdrawal' : 'Add saving'}
        className="sm:hidden fixed right-4 bottom-20 z-30 w-14 h-14 rounded-full bg-wedding border-2 border-cream shadow-soft text-ink active:scale-95 transition flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-cream/95 backdrop-blur-md border-t border-line pb-safe">
        <div className="grid grid-cols-6 px-1 pt-1.5 pb-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition ${
                  active ? 'text-ink bg-butter/55' : 'text-muted'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[10px] font-bold leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

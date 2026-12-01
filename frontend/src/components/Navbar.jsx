import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  Sparkles,
  MessageSquareHeart,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { PERSONALITY_THEMES } from '../utils/format';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'personality', label: 'Personality & Insights', icon: Sparkles },
  { id: 'moodmate', label: 'MoodMate AI', icon: MessageSquareHeart },
  { id: 'simulator', label: 'What-If Simulator', icon: SlidersHorizontal },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  onGoLanding,
  personality,
  onResetDemo,
  loadingDemo,
}) {
  const theme = PERSONALITY_THEMES[personality?.accent || 'indigo'] || PERSONALITY_THEMES.indigo;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070914]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={onGoLanding}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 shadow-lg shadow-violet-500/25 transition-transform group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
              <path d="M9 13s1.2 2 3 2 3-2 3-2" strokeLinecap="round" />
              <circle cx="9.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
              <circle cx="14.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
              <path d="M17 3l1.5 2.5L21 7l-2.5 1.5L17 11l-1.5-2.5L13 7l2.5-1.5L17 3z" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-tight text-white leading-none">
              Money<span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">Mood</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
              Your Money. Your Mood. Your Personality.
            </div>
          </div>
        </button>

        {/* Nav Tabs */}
        <nav className="hidden lg:flex items-center gap-1 rounded-2xl bg-slate-900/80 p-1 border border-slate-800/80">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-md shadow-violet-600/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {personality?.hybrid_label && (
            <button
              onClick={() => setActiveTab('personality')}
              className={`hidden md:flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition hover:opacity-90 ${theme.badge}`}
              title="View your financial personality"
            >
              <Sparkles className="h-3 w-3" />
              <span>{personality.hybrid_label}</span>
            </button>
          )}
          <button
            onClick={onResetDemo}
            disabled={loadingDemo}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300 hover:border-violet-500/50 hover:text-white transition cursor-pointer disabled:opacity-50"
            title="Load or Reset Demo Data"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${loadingDemo ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{loadingDemo ? 'Loading...' : 'Reset Demo'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex lg:hidden items-center gap-1 overflow-x-auto px-4 pb-2.5 pt-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-900/70 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}


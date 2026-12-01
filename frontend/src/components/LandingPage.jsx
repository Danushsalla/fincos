import React from 'react';
import {
  ArrowRight,
  Sparkles,
  PieChart,
  BrainCircuit,
  TrendingUp,
  ShieldCheck,
  Database,
} from 'lucide-react';
import MoodGauge from './MoodGauge';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Discover your financial personality',
    desc: 'Transparent AI classification across 6 behavioral archetypes—plus hybrid personalities like Foodie × Smart Planner.',
    color: 'text-violet-400 bg-violet-500/15 border-violet-500/25',
  },
  {
    icon: PieChart,
    title: 'Understand your spending habits',
    desc: 'Interactive category breakdowns, monthly trends, essential vs. lifestyle splits, and weekend micro-spend detection.',
    color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/25',
  },
  {
    icon: BrainCircuit,
    title: 'Get AI-powered financial insights',
    desc: 'Chat with MoodMate, your empathetic AI Financial Therapist, grounded in your real ₹ transactions.',
    color: 'text-fuchsia-400 bg-fuchsia-500/15 border-fuchsia-500/25',
  },
  {
    icon: TrendingUp,
    title: 'Improve your saving habits',
    desc: 'Run live What-If savings simulations and get concrete ₹ recommendations tailored to your actual leaks.',
    color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
  },
];

export default function LandingPage({ onAnalyzeClick, onLoadDemoClick, loadingDemo }) {
  return (
    <div className="min-h-screen bg-grid-pattern relative overflow-hidden">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 shadow-lg shadow-violet-500/30">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
              <path d="M9 13s1.2 2 3 2 3-2 3-2" strokeLinecap="round" />
              <circle cx="9.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
              <circle cx="14.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div>
            <span className="font-display text-xl font-bold text-white">
              Money<span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">Mood</span>
            </span>
            <p className="text-[11px] text-slate-400">Your Money. Your Mood. Your Personality.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            FinCosmos Fastathon Edition
          </span>
          <button
            onClick={onAnalyzeClick}
            className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-white hover:border-violet-400 transition cursor-pointer"
          >
            Open App
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Behavioral Finance &amp; Spending Psychology
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Discover What Your{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                Spending
              </span>{' '}
              Says About You.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
              MoneyMood transforms raw ₹ transactions into a living psychological profile. Uncover your
              financial personality, track your 0–100 Financial Mood Score, simulate savings in real time,
              and talk to <strong className="text-white">MoodMate</strong>—your AI Financial Therapist.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onAnalyzeClick}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-violet-600/30 transition-all hover:scale-[1.02] hover:shadow-violet-500/45 cursor-pointer"
              >
                Analyze My Spending
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onLoadDemoClick}
                disabled={loadingDemo}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/90 bg-slate-900/75 px-6 py-4 text-sm font-semibold text-slate-200 hover:border-violet-400/60 hover:text-white transition cursor-pointer disabled:opacity-50"
              >
                <Database className="h-4 w-4 text-cyan-400" />
                {loadingDemo ? 'Loading Sample ₹ Data...' : 'Load Demo Data'}
              </button>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-slate-400">Live Archetype Preview</p>
                  <h3 className="font-display text-xl font-bold text-white mt-1">
                    The Saver × Smart Planner
                  </h3>
                </div>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-300">
                  Hybrid Match
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <MoodGauge score={89} gradeLabel="Thriving" size={168} />
                <div className="flex-1 space-y-3 w-full">
                  {[
                    { label: 'Savings Rate', val: '43.4%', bar: 'w-[78%] bg-emerald-400' },
                    { label: 'Needs vs Wants', val: '58 / 42', bar: 'w-[68%] bg-cyan-400' },
                    { label: 'Spending Rhythm', val: 'Steady', bar: 'w-[84%] bg-violet-400' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">{item.label}</span>
                        <span className="font-mono-num font-medium text-slate-200">{item.val}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800">
                        <div className={`h-1.5 rounded-full ${item.bar}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs text-slate-300">
                <span className="font-semibold text-violet-300">MoodMate Insight:</span>{' '}
                “Trimming 15% of weekend dining &amp; café runs frees up{' '}
                <span className="font-mono-num text-emerald-300 font-semibold">₹1,700+/mo</span> without touching your essentials.”
              </div>
            </div>
          </div>
        </div>

        {/* 4 Feature Highlights */}
        <section className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-card glass-card-hover rounded-2xl p-6">
                <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border ${f.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-[11px] font-mono-num text-slate-500 mb-1">0{idx + 1}</div>
                <h3 className="font-display text-base font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-xs leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}


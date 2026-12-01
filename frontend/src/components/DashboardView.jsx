import React, { useState } from 'react';
import {
  Wallet,
  CreditCard,
  PiggyBank,
  Percent,
  ArrowUpRight,
  ListChecks,
  Pencil,
  Check,
  Sparkles,
  Database,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { CATEGORY_COLORS, PERSONALITY_THEMES, formatINR } from '../utils/format';
import MoodGauge from './MoodGauge';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/95 px-3.5 py-2.5 text-xs shadow-xl">
      {label && <div className="font-medium text-slate-300 mb-1">{label}</div>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color || entry.payload?.fill }} />
            {entry.name}
          </span>
          <span className="font-mono-num font-semibold text-white">{formatINR(entry.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardView({
  data,
  onUpdateIncome,
  onNavigate,
  onLoadDemo,
  loadingDemo,
}) {
  const analysis = data?.analysis || {};
  const summary = analysis.summary || {};
  const personality = analysis.personality || {};
  const moodScore = analysis.mood_score || {};
  const essential = analysis.essential_vs_non_essential || {};
  const categories = analysis.category_breakdown || [];
  const monthly = analysis.monthly_spending || [];
  const trends = analysis.spending_trends || [];
  const transactions = data?.transactions || [];

  const [editingIncome, setEditingIncome] = useState(false);
  const [incomeInput, setIncomeInput] = useState(String(summary.monthly_income || 85000));

  const theme = PERSONALITY_THEMES[personality.accent || 'indigo'] || PERSONALITY_THEMES.indigo;

  const handleSaveIncome = async (e) => {
    e.preventDefault();
    const num = Number(incomeInput);
    if (!Number.isFinite(num) || num < 0) return;
    await onUpdateIncome(num);
    setEditingIncome(false);
  };

  if (!analysis.has_data) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-2xl mx-auto mt-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 border border-violet-500/30 text-violet-300">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white">Your MoneyMood Canvas is Ready</h2>
        <p className="mt-2 text-sm text-slate-400">
          Add your first expense manually, upload a CSV bank export, or load our realistic ₹ sample dataset
          to unlock your financial personality, Mood Score, and MoodMate AI insights.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={onLoadDemo}
            disabled={loadingDemo}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 cursor-pointer"
          >
            <Database className="h-4 w-4" />
            {loadingDemo ? 'Loading Demo Data...' : 'Load Demo Data'}
          </button>
          <button
            onClick={() => onNavigate('expenses')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-violet-400 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Expense Manually
          </button>
        </div>
      </div>
    );
  }

  const savingsPct = Math.max(0, Math.min(100, summary.savings_percentage || 0));

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Active Period:</span>
            <span className="rounded-md bg-slate-800/80 px-2 py-0.5 font-medium text-slate-200">
              {summary.active_month}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            Financial Pulse Overview
          </h1>
        </div>

        {/* Editable Monthly Income Pill */}
        <div className="flex items-center gap-2">
          {editingIncome ? (
            <form onSubmit={handleSaveIncome} className="flex items-center gap-2 rounded-xl border border-violet-500/40 bg-slate-900/90 px-3 py-1.5">
              <span className="text-xs text-slate-400">Income ₹</span>
              <input
                type="number"
                min="0"
                step="500"
                value={incomeInput}
                onChange={(e) => setIncomeInput(e.target.value)}
                className="w-28 bg-transparent font-mono-num text-sm font-semibold text-white focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-lg bg-violet-600 p-1.5 text-white hover:bg-violet-500 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <button
              onClick={() => {
                setIncomeInput(String(summary.monthly_income || 0));
                setEditingIncome(true);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 text-xs text-slate-300 hover:border-violet-500/50 hover:text-white transition cursor-pointer"
            >
              <span>Monthly Income:</span>
              <span className="font-mono-num font-semibold text-white">{formatINR(summary.monthly_income)}</span>
              <Pencil className="h-3.5 w-3.5 text-violet-400" />
            </button>
          )}
        </div>
      </div>

      {/* 5 KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: 'Monthly Income',
            value: formatINR(summary.monthly_income),
            sub: 'Take-home budget',
            icon: Wallet,
            color: 'text-cyan-400 bg-cyan-500/15',
          },
          {
            label: 'Total Expenses',
            value: formatINR(summary.total_expenses),
            sub: `${summary.active_month} spend`,
            icon: CreditCard,
            color: 'text-rose-400 bg-rose-500/15',
          },
          {
            label: 'Remaining Balance',
            value: formatINR(summary.remaining_balance),
            sub: summary.remaining_balance >= 0 ? 'Available surplus' : 'Over budget',
            icon: PiggyBank,
            color: summary.remaining_balance >= 0 ? 'text-emerald-400 bg-emerald-500/15' : 'text-rose-400 bg-rose-500/15',
          },
          {
            label: 'Savings Percentage',
            value: `${summary.savings_percentage}%`,
            sub: summary.savings_percentage >= 20 ? 'Healthy cushion' : 'Target 20%+',
            icon: Percent,
            color: 'text-violet-400 bg-violet-500/15',
          },
          {
            label: 'Transactions',
            value: String(summary.transaction_count),
            sub: `${summary.month_transaction_count} this month`,
            icon: ListChecks,
            color: 'text-amber-400 bg-amber-500/15',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-card glass-card-hover rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="font-mono-num text-2xl font-bold text-white mt-3">{card.value}</div>
              <div className="text-[11px] text-slate-400 mt-1">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Personality + Mood Score Spotlight & Savings Progress */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7 relative overflow-hidden">
          <div className={`absolute inset-0 bg-gradient-to-br ${theme.glow} pointer-events-none`} />
          <div className="relative flex flex-col sm:flex-row items-center gap-6">
            <MoodGauge score={moodScore.score} gradeLabel={moodScore.grade_label} size={166} />
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${theme.badge}`}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {personality.hybrid_label}
                </span>
                {personality.is_hybrid && (
                  <span className="text-[11px] text-slate-400">Hybrid Archetype</span>
                )}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{personality.description}</p>
              <div className="pt-1">
                <button
                  onClick={() => onNavigate('personality')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white transition cursor-pointer"
                >
                  Explore Full Personality &amp; DNA Radar
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Essential vs Non-Essential & Savings Progress */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-sm font-semibold text-white">Savings Progress Indicator</h3>
              <span className="font-mono-num text-xs font-semibold text-emerald-400">
                {summary.savings_percentage}% of Income
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-700"
                style={{ width: `${savingsPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Benchmark: saving 20–30% monthly builds strong financial resilience.
            </p>
          </div>

          <div className="border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-sm font-semibold text-white">Essential vs. Non-Essential</h3>
              <span className="text-[11px] text-slate-400">{summary.active_month}</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="bg-indigo-500 transition-all duration-700"
                style={{ width: `${essential.essential_pct || 0}%` }}
                title={`Essential: ${essential.essential_pct}%`}
              />
              <div
                className="bg-fuchsia-500 transition-all duration-700"
                style={{ width: `${essential.non_essential_pct || 0}%` }}
                title={`Non-Essential: ${essential.non_essential_pct}%`}
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-2.5">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  Essential ({essential.essential_pct}%)
                </div>
                <div className="font-mono-num font-semibold text-white mt-1">
                  {formatINR(essential.essential)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-2.5">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-fuchsia-500" />
                  Lifestyle ({essential.non_essential_pct}%)
                </div>
                <div className="font-mono-num font-semibold text-white mt-1">
                  {formatINR(essential.non_essential)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row: Pie + Monthly Bar */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Category Pie Chart */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-white">Expense Category Breakdown</h3>
          <p className="text-xs text-slate-400 mb-4">{summary.active_month} distribution</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {categories.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={CATEGORY_COLORS[entry.category] || '#94a3b8'}
                      stroke="rgba(7,9,20,0.8)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {categories.slice(0, 6).map((c) => (
              <div key={c.category} className="flex items-center justify-between text-xs rounded-lg bg-slate-900/60 px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 text-slate-300 truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[c.category] || '#94a3b8' }}
                  />
                  {c.category}
                </span>
                <span className="font-mono-num text-slate-400">{c.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Spending Bar Chart */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold text-white">Monthly Spending vs. Savings</h3>
          <p className="text-xs text-slate-400 mb-4">Month-over-month cashflow comparison</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="expenses" name="Expenses" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="savings" name="Savings" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Spending Trends Line/Area Chart + Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold text-white">Daily Spending Trend</h3>
          <p className="text-xs text-slate-400 mb-4">Transaction rhythm across {summary.active_month}</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name="Daily Spend"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#trendGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Recent Transactions</h3>
              <p className="text-xs text-slate-400">Latest recorded activity</p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="text-xs font-semibold text-violet-300 hover:text-white transition cursor-pointer"
            >
              Manage All →
            </button>
          </div>
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-64 pr-1">
            {transactions.slice(0, 7).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/55 px-3.5 py-2.5"
              >
                <div className="min-w-0 pr-3">
                  <div className="truncate text-xs font-medium text-white">{tx.name}</div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[tx.category] || '#94a3b8' }}
                    />
                    <span>{tx.category}</span>
                    <span>•</span>
                    <span>{tx.date}</span>
                  </div>
                </div>
                <div className="font-mono-num text-xs font-semibold text-slate-100 shrink-0">
                  {formatINR(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


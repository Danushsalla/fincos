import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { CATEGORY_COLORS, formatINR } from '../utils/format';

const SIMULATABLE_CATEGORIES = ['Food', 'Shopping', 'Entertainment', 'Travel', 'Transportation', 'Other'];

export default function WhatIfSimulator({ data, onNavigate }) {
  const analysis = data?.analysis || {};
  const summary = analysis.summary || {};
  const moodScore = analysis.mood_score || {};
  const categories = analysis.category_breakdown || [];

  const [reductions, setReductions] = useState({
    Food: 10,
    Shopping: 20,
    Entertainment: 15,
    Travel: 0,
    Transportation: 0,
    Other: 0,
  });

  const catAmountMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.category] = c.amount;
    });
    return map;
  }, [categories]);

  const activeSliders = useMemo(() => {
    return SIMULATABLE_CATEGORIES.filter((cat) => (catAmountMap[cat] || 0) > 0);
  }, [catAmountMap]);

  const sim = useMemo(() => {
    const income = Number(summary.monthly_income || 0);
    const baseExpenses = Number(summary.total_expenses || 0);
    let monthlyGain = 0;

    activeSliders.forEach((cat) => {
      const pct = Number(reductions[cat] || 0) / 100;
      monthlyGain += (catAmountMap[cat] || 0) * pct;
    });

    const newExpenses = Math.max(0, baseExpenses - monthlyGain);
    const newBalance = income - newExpenses;
    const newSavingsPct = income > 0 ? (newBalance / income) * 100 : 0;
    const fiveYearSip = monthlyGain * (((1 + 0.01) ** 60 - 1) / 0.01);
    const scoreBoost = income > 0 ? Math.min(20, Math.round((monthlyGain / income) * 100 * 0.9)) : 0;
    const newMoodScore = Math.min(100, (moodScore.score || 0) + scoreBoost);

    return {
      monthlyGain: Math.round(monthlyGain),
      yearlyGain: Math.round(monthlyGain * 12),
      fiveYearSip: Math.round(fiveYearSip),
      newExpenses: Math.round(newExpenses),
      newBalance: Math.round(newBalance),
      newSavingsPct: newSavingsPct.toFixed(1),
      newMoodScore,
      scoreBoost,
    };
  }, [activeSliders, catAmountMap, moodScore.score, reductions, summary.monthly_income, summary.total_expenses]);

  const chartData = useMemo(() => {
    return activeSliders.map((cat) => {
      const current = catAmountMap[cat] || 0;
      const pct = Number(reductions[cat] || 0) / 100;
      return {
        category: cat,
        Current: Math.round(current),
        Simulated: Math.round(current * (1 - pct)),
      };
    });
  }, [activeSliders, catAmountMap, reductions]);

  const handleReset = () => {
    setReductions({ Food: 0, Shopping: 0, Entertainment: 0, Travel: 0, Transportation: 0, Other: 0 });
  };

  if (!analysis.has_data) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-xl mx-auto mt-8">
        <SlidersHorizontal className="h-8 w-8 text-cyan-400 mx-auto mb-3" />
        <h2 className="font-display text-xl font-bold text-white">No Data to Simulate</h2>
        <p className="text-sm text-slate-400 mt-2">
          Add expenses or load demo data to run interactive What-If savings scenarios.
        </p>
        <button
          onClick={() => onNavigate('expenses')}
          className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          Go to Expenses
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">What-If Savings Simulator</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Slide spending reductions to instantly preview your monthly savings, yearly wealth, and Mood Score boost.
          </p>
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer w-fit"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Sliders
        </button>
      </div>

      {/* Live Output KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-5 border-emerald-500/25">
          <div className="text-xs text-slate-400">Potential Monthly Savings</div>
          <div className="font-mono-num text-2xl font-bold text-emerald-400 mt-2">
            +{formatINR(sim.monthlyGain)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Extra cash retained every month</div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400">Potential Yearly Savings</div>
          <div className="font-mono-num text-2xl font-bold text-cyan-300 mt-2">
            +{formatINR(sim.yearlyGain)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            5-Yr SIP @12%: <span className="text-slate-200 font-mono-num">{formatINR(sim.fiveYearSip)}</span>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400">Updated Savings Rate</div>
          <div className="font-mono-num text-2xl font-bold text-white mt-2">{sim.newSavingsPct}%</div>
          <div className="text-[11px] text-slate-400 mt-1">
            Up from <span className="font-mono-num text-slate-200">{summary.savings_percentage}%</span>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            Simulated Mood Score
          </div>
          <div className="font-mono-num text-2xl font-bold text-violet-300 mt-2">
            {sim.newMoodScore} / 100
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">
            {sim.scoreBoost > 0 ? `+${sim.scoreBoost} pts boost` : 'Adjust sliders to boost'}
          </div>
        </div>
      </div>

      {/* Sliders + Comparison Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-5 space-y-5">
          <h2 className="font-display text-base font-semibold text-white">Adjust Category Reductions</h2>
          {activeSliders.map((cat) => {
            const currentAmt = catAmountMap[cat] || 0;
            const pct = reductions[cat] || 0;
            const savedAmt = Math.round(currentAmt * (pct / 100));
            return (
              <div key={cat} className="space-y-2 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-white">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[cat] || '#94a3b8' }}
                    />
                    Reduce {cat} by <span className="font-mono-num text-cyan-300 font-bold">{pct}%</span>
                  </span>
                  <span className="font-mono-num text-emerald-400 font-semibold">+{formatINR(savedAmt)}/mo</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="60"
                  step="5"
                  value={pct}
                  onChange={(e) =>
                    setReductions((prev) => ({ ...prev, [cat]: Number(e.target.value) }))
                  }
                  className="mood-slider w-full"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Current: {formatINR(currentAmt)}</span>
                  <span>New: {formatINR(currentAmt - savedAmt)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                Current vs. Simulated Category Spend
              </h2>
              <p className="text-xs text-slate-400">Updates dynamically as you move any slider</p>
            </div>
          </div>
          <div className="h-80 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090d1f',
                    border: '1px solid rgba(148,163,184,0.25)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Current" fill="#6366f1" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Simulated" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}


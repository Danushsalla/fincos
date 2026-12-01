import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Utensils,
  ShoppingBag,
  Plane,
  Zap,
  PiggyBank,
  Compass,
  Lightbulb,
  Flame,
  HeartHandshake,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { api } from '../api';
import { PERSONALITY_THEMES, formatINR } from '../utils/format';
import MoodGauge from './MoodGauge';

const ARCHETYPE_ICONS = {
  'THE SAVER': PiggyBank,
  'THE SHOPAHOLIC': ShoppingBag,
  'THE FOODIE': Utensils,
  'THE IMPULSE SPENDER': Zap,
  'THE SMART PLANNER': Compass,
  'THE TRAVEL ENTHUSIAST': Plane,
};

const SHORT_LABELS = {
  'THE SAVER': 'Saver',
  'THE SHOPAHOLIC': 'Shopaholic',
  'THE FOODIE': 'Foodie',
  'THE IMPULSE SPENDER': 'Impulse',
  'THE SMART PLANNER': 'Planner',
  'THE TRAVEL ENTHUSIAST': 'Traveler',
};

export default function PersonalityView({ data, onNavigate }) {
  const analysis = data?.analysis || {};
  const personality = analysis.personality || {};
  const moodScore = analysis.mood_score || {};
  const recommendations = analysis.recommendations || [];
  const patterns = analysis.patterns || {};

  const [pulseTone, setPulseTone] = useState('pep');
  const [pulse, setPulse] = useState(null);
  const [loadingPulse, setLoadingPulse] = useState(false);

  const fetchPulse = async (tone) => {
    if (!analysis.has_data) return;
    setLoadingPulse(true);
    try {
      const res = await api.getAiPulse(tone);
      setPulse(res);
    } catch {
      // ignore
    } finally {
      setLoadingPulse(false);
    }
  };

  useEffect(() => {
    if (analysis.has_data) {
      fetchPulse(pulseTone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysis.has_data, pulseTone]);

  if (!analysis.has_data) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-xl mx-auto mt-8">
        <Sparkles className="h-8 w-8 text-violet-400 mx-auto mb-3" />
        <h2 className="font-display text-xl font-bold text-white">No Personality Data Yet</h2>
        <p className="text-sm text-slate-400 mt-2">
          Add expenses or load demo data to reveal your Financial Personality DNA and Smart Recommendations.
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

  const theme = PERSONALITY_THEMES[personality.accent || 'indigo'] || PERSONALITY_THEMES.indigo;
  const PrimaryIcon = ARCHETYPE_ICONS[personality.primary_key] || Sparkles;

  const radarData = Object.entries(personality.all_scores || {}).map(([key, score]) => ({
    archetype: SHORT_LABELS[key] || key,
    score: Math.round(score),
    fullMark: 100,
  }));

  const breakdownList = Object.values(moodScore.breakdown || {});

  return (
    <div className="space-y-6">
      {/* Personality Hero + DNA Radar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7 relative overflow-hidden">
          <div className={`absolute inset-0 bg-gradient-to-br ${theme.glow} pointer-events-none`} />
          <div className="relative space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-cyan-500/25 border border-violet-400/30 shadow-lg">
                  <PrimaryIcon className={`h-8 w-8 ${theme.accentText}`} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold ${theme.badge}`}>
                      {personality.is_hybrid ? 'Hybrid Financial Personality' : 'Primary Financial Personality'}
                    </span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5">
                    {personality.hybrid_label}
                  </h1>
                  <p className="text-xs text-slate-300 italic mt-0.5">{personality.tagline}</p>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-200">{personality.description}</p>

            {/* Why you received this */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Why You Received This Personality
              </h3>
              <ul className="space-y-1.5">
                {(personality.why_assigned || []).map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weekend vs Weekday & Micro-spends */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                <div className="text-slate-400">Weekday Spend</div>
                <div className="font-mono-num text-sm font-semibold text-white mt-1">
                  {formatINR(patterns.weekday_spend)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                <div className="text-slate-400">Weekend Spend</div>
                <div className="font-mono-num text-sm font-semibold text-amber-300 mt-1">
                  {formatINR(patterns.weekend_spend)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-3">
                <div className="text-slate-400">Micro-Spends (≤₹500)</div>
                <div className="font-mono-num text-sm font-semibold text-fuchsia-300 mt-1">
                  {patterns.micro_tx_count} ({formatINR(patterns.micro_tx_total)})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6-Axis Personality DNA Radar */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-5 flex flex-col">
          <h3 className="font-display text-base font-semibold text-white">6-Axis Personality DNA</h3>
          <p className="text-xs text-slate-400 mb-2">
            How strongly your spending matches each financial archetype
          </p>
          <div className="h-72 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.2)" />
                <PolarAngleAxis dataKey="archetype" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Match Score"
                  dataKey="score"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  fill="#8b5cf6"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090d1f',
                    border: '1px solid rgba(148,163,184,0.25)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Gemini Behavioral Pulse Card */}
      <div className="glass-card rounded-3xl p-6 border-violet-500/30 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                Gemini Live Behavioral Pulse
                {pulse?.mode === 'gemini' && (
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    Live AI
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-slate-400">Real-time psychological read &amp; 7-day ₹ challenge</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-slate-900/90 p-1 border border-slate-800 text-xs">
              <button
                onClick={() => setPulseTone('pep')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                  pulseTone === 'pep' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                Pep Talk
              </button>
              <button
                onClick={() => setPulseTone('roast')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                  pulseTone === 'roast' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                Playful Roast
              </button>
            </div>
            <button
              onClick={() => fetchPulse(pulseTone)}
              disabled={loadingPulse}
              className="rounded-xl border border-slate-700 bg-slate-900/80 p-2 text-slate-300 hover:text-white cursor-pointer disabled:opacity-50"
              title="Regenerate AI read"
            >
              <RefreshCw className={`h-4 w-4 ${loadingPulse ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {loadingPulse && !pulse ? (
          <div className="py-6 text-xs text-slate-400">Generating live Gemini behavioral pulse...</div>
        ) : pulse ? (
          <div className="grid gap-4 md:grid-cols-3 text-xs">
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-[10px] uppercase tracking-wider text-violet-300 font-semibold mb-1">
                Your Money Vibe
              </div>
              <div className="font-display text-sm font-semibold text-white">{pulse.vibe_headline}</div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold mb-1">
                Hidden Trigger Spotted
              </div>
              <div className="text-slate-300 leading-relaxed">{pulse.hidden_trigger}</div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-emerald-500/25 p-4">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold mb-1">
                7-Day Micro-Challenge
              </div>
              <div className="text-slate-200 leading-relaxed">{pulse.seven_day_challenge}</div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Positive Habits & Areas to Improve */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center gap-2 text-emerald-400 mb-4">
            <CheckCircle2 className="h-5 w-5" />
            <h3 className="font-display text-base font-semibold text-white">Positive Financial Habits</h3>
          </div>
          <ul className="space-y-3">
            {(personality.positive_habits || []).map((habit, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-3 text-xs text-slate-200">
                <span className="mt-0.5 text-emerald-400 font-bold">✓</span>
                <span>{habit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center gap-2 text-amber-400 mb-4">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="font-display text-base font-semibold text-white">Areas That Need Improvement</h3>
          </div>
          <ul className="space-y-3">
            {(personality.areas_to_improve || []).map((area, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-xl bg-amber-500/5 border border-amber-500/15 p-3 text-xs text-slate-200">
                <span className="mt-0.5 text-amber-400 font-bold">→</span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Financial Mood Score Breakdown */}
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-4 flex flex-col items-center">
            <MoodGauge score={moodScore.score} gradeLabel={moodScore.grade_label} size={196} />
          </div>
          <div className="lg:col-span-8 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Financial Mood Score Breakdown</h2>
              <p className="text-sm text-slate-300 mt-1">{moodScore.explanation}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {breakdownList.map((item) => {
                const pct = Math.min(100, Math.round((item.score / item.max) * 100));
                return (
                  <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-medium text-slate-200">{item.label}</span>
                      <span className="font-mono-num text-violet-300 font-semibold">
                        {item.score} / {item.max}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <ShieldAlert className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <span>{moodScore.disclaimer}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Smart Saving Recommendations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-400" />
              Smart Saving Recommendations
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Personalized ₹ targets calculated directly from your actual transactions
            </p>
          </div>
          <button
            onClick={() => onNavigate('simulator')}
            className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25 cursor-pointer"
          >
            Test in What-If Simulator →
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((rec) => (
            <div key={rec.id} className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                    {rec.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      rec.priority === 'High'
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    }`}
                  >
                    {rec.priority} Impact
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">{rec.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{rec.explanation}</p>
              </div>

              <div className="border-t border-slate-800/80 pt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-[10px] text-slate-500">Current</div>
                  <div className="font-mono-num font-medium text-slate-300">{formatINR(rec.current_spending)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Target</div>
                  <div className="font-mono-num font-medium text-cyan-300">{formatINR(rec.suggested_spending)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Save / mo</div>
                  <div className="font-mono-num font-bold text-emerald-400">+{formatINR(rec.potential_monthly_savings)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


export function formatINR(value) {
  const num = Number(value || 0);
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  });
  return `${num < 0 ? '-' : ''}₹${formatted}`;
}

export const CATEGORY_COLORS = {
  Food: '#f59e0b',
  Shopping: '#ec4899',
  Transportation: '#38bdf8',
  Entertainment: '#a855f7',
  Bills: '#6366f1',
  Healthcare: '#10b981',
  Education: '#14b8a6',
  Travel: '#06b6d4',
  Other: '#94a3b8',
};

export const PERSONALITY_THEMES = {
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    glow: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    accentText: 'text-emerald-400',
    gradient: 'from-emerald-400 to-teal-300',
  },
  rose: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    glow: 'from-rose-500/20 via-pink-500/10 to-transparent',
    accentText: 'text-rose-400',
    gradient: 'from-rose-400 to-pink-300',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    glow: 'from-amber-500/20 via-orange-500/10 to-transparent',
    accentText: 'text-amber-400',
    gradient: 'from-amber-400 to-orange-300',
  },
  violet: {
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    glow: 'from-violet-500/20 via-fuchsia-500/10 to-transparent',
    accentText: 'text-violet-400',
    gradient: 'from-violet-400 to-fuchsia-300',
  },
  indigo: {
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    glow: 'from-indigo-500/20 via-violet-500/10 to-transparent',
    accentText: 'text-indigo-400',
    gradient: 'from-indigo-400 to-cyan-300',
  },
  cyan: {
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    glow: 'from-cyan-500/20 via-sky-500/10 to-transparent',
    accentText: 'text-cyan-400',
    gradient: 'from-cyan-400 to-sky-300',
  },
};


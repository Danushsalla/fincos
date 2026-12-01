import React, { useEffect, useState } from 'react';

export default function MoodGauge({ score = 0, gradeLabel = 'No Data', size = 190 }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 80);
    return () => clearTimeout(timer);
  }, [score]);

  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, animatedScore));
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const scoreColor =
    score >= 80
      ? ['#34d399', '#22d3ee']
      : score >= 65
        ? ['#818cf8', '#38bdf8']
        : score >= 45
          ? ['#fbbf24', '#fb923c']
          : ['#f43f5e', '#fb7185'];

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 drop-shadow-[0_0_20px_rgba(139,92,246,0.28)]">
        <defs>
          <linearGradient id="moodGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={scoreColor[0]} />
            <stop offset="100%" stopColor={scoreColor[1]} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#moodGaugeGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Mood Score</span>
        <span className="font-mono-num text-4xl font-bold text-white mt-0.5">{Math.round(progress)}</span>
        <span className="text-xs font-medium text-violet-300 mt-1 px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/25">
          {gradeLabel}
        </span>
      </div>
    </div>
  );
}


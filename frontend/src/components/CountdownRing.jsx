import React from 'react';

const R = 44;
const CIRC = 2 * Math.PI * R;

export const CountdownRing = React.memo(function CountdownRing({ seconds }) {
  const frac = Math.max(0, Math.min(1, seconds / 60));
  const urgent = seconds <= 10;
  return (
    <div className="relative h-24 w-24 shrink-0" data-testid="countdown-ring">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="hsla(0,0%,100%,0.08)" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke={urgent ? 'hsl(var(--danger))' : 'hsl(var(--gold))'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - frac)}
          style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          data-testid="countdown-timer"
          className={`font-mono text-2xl font-semibold tabular-nums ${
            urgent ? 'text-[hsl(var(--danger))]' : 'text-[hsl(var(--text-1))]'
          }`}
        >
          {String(Math.max(0, seconds)).padStart(2, '0')}
        </span>
        <span className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">sec</span>
      </div>
    </div>
  );
});

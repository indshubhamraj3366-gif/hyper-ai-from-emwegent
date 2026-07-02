import React from 'react';
import { Sparkles } from 'lucide-react';
import { CountdownRing } from '@/components/CountdownRing';

/**
 * Hero card — iOS-style frosted glass layer with the prediction text on
 * top. Shows ONLY the final prediction (no internals ever).
 */
export const PredictionHeroCard = React.memo(function PredictionHeroCard({
  prediction,
  period,
  seconds,
  isLive,
}) {
  const outcome = prediction ? prediction.predictedOutcome : null;
  const urgent = seconds <= 10;

  return (
    <section
      data-testid="prediction-hero-card"
      className={`hero-card relative overflow-hidden rounded-3xl border ${
        urgent ? 'border-[hsl(var(--danger))]/30' : 'border-[hsl(var(--gold))]/25'
      }`}
    >
      {/* Ambient color orbs (blurred by the glass layer above them) */}
      <div className="hero-orbs pointer-events-none absolute inset-0" aria-hidden="true">
        <span className="hero-orb hero-orb-gold" />
        <span className="hero-orb hero-orb-blue" />
        <span className="hero-orb hero-orb-amber" />
      </div>
      {/* iOS frosted glass layer — 100% blur, text sits on top */}
      <div className="hero-glass pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 flex items-center justify-between gap-4 p-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--text-3))]">
            <Sparkles size={11} className="text-[hsl(var(--gold))]" />
            AI Prediction
          </div>
          <div className="mt-1 truncate font-mono text-xs text-[hsl(var(--text-2))]" data-testid="current-period">
            {period || '—'}
          </div>

          <div className="mt-3">
            {outcome ? (
              <span
                data-testid="prediction-value"
                className={`font-heading inline-block text-5xl font-bold tracking-tight sm:text-6xl ${
                  outcome === 'ODD' ? 'text-[hsl(var(--gold))]' : 'text-[hsl(var(--info))]'
                } ${!urgent ? 'hero-pulse' : 'hero-urgent'}`}
              >
                {outcome}
              </span>
            ) : (
              <span data-testid="prediction-value" className="font-heading inline-block text-3xl font-semibold text-[hsl(var(--text-3))]">
                {isLive ? 'ANALYZING…' : 'AWAITING DATA'}
              </span>
            )}
          </div>

          <div className="mt-2 text-[11px] text-[hsl(var(--text-3))]">
            {outcome ? 'Next result · Odd / Even' : 'Reconnecting to the live feed automatically…'}
          </div>
        </div>

        <CountdownRing seconds={seconds} />
      </div>
    </section>
  );
});

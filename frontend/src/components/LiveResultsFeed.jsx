import React from 'react';
import { shortPeriod } from '@/lib/period';

const Die = React.memo(function Die({ value }) {
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 font-mono text-[11px] font-semibold text-[hsl(var(--text-1))]">
      {value}
    </span>
  );
});

const Row = React.memo(function Row({ rec }) {
  const odd = rec.singleDouble === 'ODD';
  return (
    <div className="flex items-center gap-3 border-b border-white/5 py-2.5 last:border-0" data-testid="result-row">
      <span className="w-14 shrink-0 font-mono text-xs text-[hsl(var(--text-3))]">{shortPeriod(rec.issueNumber)}</span>
      <span className="flex gap-1">
        {rec.dice.map((d, i) => (
          <Die key={i} value={d} />
        ))}
      </span>
      <span className="ml-auto font-mono text-sm font-semibold tabular-nums text-[hsl(var(--text-1))]">{rec.sum}</span>
      <span
        className={`w-14 rounded-full border px-2 py-0.5 text-center text-[10px] font-semibold ${
          odd
            ? 'border-[hsl(var(--gold))]/25 bg-[hsl(var(--gold))]/10 text-[hsl(var(--gold))]'
            : 'border-[hsl(var(--info))]/25 bg-[hsl(var(--info))]/10 text-[hsl(var(--info))]'
        }`}
      >
        {rec.singleDouble}
      </span>
    </div>
  );
});

export const LiveResultsFeed = React.memo(function LiveResultsFeed({ history, limit = 20 }) {
  const rows = history.slice(0, limit);
  return (
    <section className="rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-3" data-testid="live-results-feed">
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[hsl(var(--text-3))]">Live Results</h2>
        <span className="text-[10px] text-[hsl(var(--text-3))]">{history.length ? `${history.length} records` : ''}</span>
      </div>
      {rows.length === 0 ? (
        <div className="py-8 text-center text-sm text-[hsl(var(--text-3))]" data-testid="results-empty-state">
          Waiting for live results…
        </div>
      ) : (
        rows.map((rec) => <Row key={rec.issueNumber} rec={rec} />)
      )}
    </section>
  );
});

import React, { useState } from 'react';
import { Trash2, CircleDot } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/hooks/useStore';
import { predictionStore, getStats, clearPredictions } from '@/lib/predictionStore';
import { shortPeriod } from '@/lib/period';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const badge = {
  WIN: 'border-[hsl(var(--success))]/25 bg-[hsl(var(--success))]/12 text-[hsl(var(--success))]',
  LOSE: 'border-[hsl(var(--danger))]/25 bg-[hsl(var(--danger))]/12 text-[hsl(var(--danger))]',
  PENDING: 'border-[hsl(var(--warning))]/25 bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]',
  VOID: 'border-white/15 bg-white/5 text-[hsl(var(--text-3))]',
};

const HistoryRow = React.memo(function HistoryRow({ p }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/5 py-3 last:border-0" data-testid="history-row">
      <div className="min-w-0 flex-1">
        <div className="font-mono text-xs text-[hsl(var(--text-2))]">#{shortPeriod(p.targetIssue)}</div>
        <div className="mt-0.5 text-[10px] text-[hsl(var(--text-3))]">
          {p.status === 'PENDING' ? 'Awaiting result…' : p.actualCode ? `Result ${p.actualCode} · Sum ${p.actualSum}` : 'No result recorded'}
        </div>
      </div>
      <span className={`font-heading text-sm font-bold ${p.predictedOutcome === 'ODD' ? 'text-[hsl(var(--gold))]' : 'text-[hsl(var(--info))]'}`}>
        {p.predictedOutcome}
      </span>
      <span className={`w-[70px] rounded-full border px-2 py-1 text-center text-[10px] font-semibold ${badge[p.status] || badge.VOID}`}>
        {p.status}
      </span>
    </div>
  );
});

export default function HistoryPage() {
  const { predictions } = useStore(predictionStore);
  const stats = getStats(predictions);
  const [visible, setVisible] = useState(60);

  return (
    <div className="page-container" data-testid="history-page">
      <header className="pt-4">
        <h1 className="font-heading text-xl font-bold tracking-tight text-[hsl(var(--text-1))]">Prediction History</h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-3))]">Automatically matched against live results</p>
      </header>

      <section className="mt-4 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-3" data-testid="history-stats-header">
        <div className="flex-1 text-center">
          <div className="font-heading text-lg font-bold text-[hsl(var(--success))]">{stats.wins}</div>
          <div className="text-[10px] uppercase tracking-widest text-[hsl(var(--text-3))]">Wins</div>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <div className="flex-1 text-center">
          <div className="font-heading text-lg font-bold text-[hsl(var(--danger))]">{stats.losses}</div>
          <div className="text-[10px] uppercase tracking-widest text-[hsl(var(--text-3))]">Losses</div>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <div className="flex-1 text-center">
          <div className="font-heading text-lg font-bold text-[hsl(var(--gold))]">{stats.resolved ? `${stats.winRate}%` : '—'}</div>
          <div className="text-[10px] uppercase tracking-widest text-[hsl(var(--text-3))]">Win Rate</div>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              data-testid="history-clear-button"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-[hsl(var(--text-3))] hover:bg-white/5 hover:text-[hsl(var(--danger))]"
              aria-label="Clear history"
            >
              <Trash2 size={15} />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-white/10 bg-[hsl(var(--surface-1))]">
            <AlertDialogHeader>
              <AlertDialogTitle>Clear prediction history?</AlertDialogTitle>
              <AlertDialogDescription>This permanently removes all recorded predictions and stats from this device.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="history-clear-cancel">Cancel</AlertDialogCancel>
              <AlertDialogAction
                data-testid="history-clear-confirm"
                onClick={() => {
                  clearPredictions();
                  toast.success('Prediction history cleared');
                }}
                className="bg-[hsl(var(--danger))] text-white hover:bg-[hsl(var(--danger))]/90"
              >
                Clear
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>

      <section className="mt-4 rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-1" data-testid="history-list">
        {predictions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center" data-testid="history-empty-state">
            <CircleDot size={22} className="text-[hsl(var(--text-3))]" />
            <span className="text-sm text-[hsl(var(--text-3))]">No predictions yet — they appear automatically once the live feed is connected.</span>
          </div>
        ) : (
          <>
            {predictions.slice(0, visible).map((p) => (
              <HistoryRow key={p.id} p={p} />
            ))}
            {predictions.length > visible && (
              <button
                type="button"
                data-testid="history-load-more"
                onClick={() => setVisible((v) => v + 60)}
                className="my-3 w-full rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-medium text-[hsl(var(--text-2))]"
              >
                Load more
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
}

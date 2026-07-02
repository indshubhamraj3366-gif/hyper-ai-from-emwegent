import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Music, Trophy, Zap } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { useCountdown } from '@/hooks/useCountdown';
import { pollerStore } from '@/lib/poller';
import { predictionStore, getStats } from '@/lib/predictionStore';
import { prefsStore } from '@/lib/prefsStore';
import { incrementPeriod } from '@/lib/period';
import { sfx } from '@/lib/sfx';
import { PredictionHeroCard } from '@/components/PredictionHeroCard';
import { LiveResultsFeed } from '@/components/LiveResultsFeed';

export default function Dashboard() {
  const { history, status } = useStore(pollerStore);
  const { predictions } = useStore(predictionStore);
  const { soundEffects } = useStore(prefsStore);
  const { period: clockPeriod, seconds } = useCountdown();
  const navigate = useNavigate();

  const stats = getStats(predictions);

  // Subtle countdown tick in the final 3 seconds (live feed + sound on)
  useEffect(() => {
    if (soundEffects && status === 'live' && seconds <= 3 && seconds > 0) sfx.tick();
  }, [seconds, soundEffects, status]);
  const pending = predictions.find((p) => p.status === 'PENDING') || null;
  const targetPeriod = history.length ? incrementPeriod(history[0].issueNumber) : clockPeriod;
  const live = status === 'live';

  return (
    <div className="page-container" data-testid="dashboard-page">
      <header className="flex items-center justify-between pt-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[hsl(var(--gold))]/35 bg-[hsl(var(--gold))]/10">
            <Zap size={17} className="text-[hsl(var(--gold))]" />
          </span>
          <div>
            <h1 className="font-heading text-lg font-bold leading-none tracking-tight text-[hsl(var(--text-1))]">HYPER AI</h1>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[hsl(var(--text-3))]">K3 Engine</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            data-testid="accuracy-chip"
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[hsl(var(--text-2))]"
          >
            <Trophy size={12} className="text-[hsl(var(--gold))]" />
            {stats.resolved ? `${stats.winRate}%` : '—'}
          </span>
          <span
            data-testid="connection-dot"
            className={`inline-block h-2.5 w-2.5 rounded-full ${live ? 'bg-[hsl(var(--success))] pulse-dot' : 'bg-[hsl(var(--danger))]'}`}
            title={live ? 'Live' : 'Offline'}
          />
        </div>
      </header>

      <div className="mt-4 space-y-4">
        <PredictionHeroCard prediction={pending} period={targetPeriod} seconds={seconds} isLive={live} />

        <div className="grid grid-cols-4 gap-2" data-testid="stats-row">
          <div className="rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-2 py-2.5 text-center">
            <div className="font-heading text-xl font-bold text-[hsl(var(--success))]" data-testid="stat-wins">{stats.wins}</div>
            <div className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">Wins</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-2 py-2.5 text-center">
            <div className="font-heading text-xl font-bold text-[hsl(var(--danger))]" data-testid="stat-losses">{stats.losses}</div>
            <div className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">Losses</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-2 py-2.5 text-center">
            <div className="font-heading text-xl font-bold text-[hsl(var(--gold))]" data-testid="stat-winrate">{stats.resolved ? `${stats.winRate}%` : '—'}</div>
            <div className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">Win Rate</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-2 py-2.5 text-center">
            <div
              className={`font-heading text-xl font-bold ${
                stats.streakType === 'WIN' ? 'text-[hsl(var(--success))]' : stats.streakType === 'LOSE' ? 'text-[hsl(var(--danger))]' : 'text-[hsl(var(--text-3))]'
              }`}
              data-testid="stat-streak"
            >
              {stats.streakType ? `${stats.streakCount}${stats.streakType === 'WIN' ? 'W' : 'L'}` : '—'}
            </div>
            <div className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">Streak</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="quick-action-game"
            onClick={() => navigate('/game')}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-[hsl(var(--text-1))] transition-colors hover:bg-white/8 active:scale-[0.98]"
          >
            <Gamepad2 size={17} className="text-[hsl(var(--gold))]" /> Open Game
          </button>
          <button
            type="button"
            data-testid="quick-action-music"
            onClick={() => navigate('/music')}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-[hsl(var(--text-1))] transition-colors hover:bg-white/8 active:scale-[0.98]"
          >
            <Music size={17} className="text-[hsl(var(--gold))]" /> Music
          </button>
        </div>

        <LiveResultsFeed history={history} limit={20} />
      </div>
    </div>
  );
}

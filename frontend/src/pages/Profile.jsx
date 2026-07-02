import React from 'react';
import { Zap, Gauge, BatteryCharging, Trash2, Database, ShieldCheck, Volume2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/hooks/useStore';
import { prefsStore, setPref } from '@/lib/prefsStore';
import { predictionStore, getStats, clearPredictions } from '@/lib/predictionStore';
import { pwaStore, promptInstall } from '@/lib/pwa';
import { clearAll } from '@/lib/storage';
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

function Toggle({ checked, onChange, testId }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-testid={testId}
      onClick={() => onChange(!checked)}
      className={`toggle-track ${checked ? 'toggle-on' : ''}`}
    >
      <span className="toggle-thumb" />
    </button>
  );
}

function PrefRow({ icon: Icon, title, desc, checked, onChange, testId }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 py-3.5 last:border-0">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
          <Icon size={16} className="text-[hsl(var(--gold))]" />
        </span>
        <div>
          <div className="text-sm font-semibold text-[hsl(var(--text-1))]">{title}</div>
          <div className="text-[11px] text-[hsl(var(--text-3))]">{desc}</div>
        </div>
      </div>
      <Toggle checked={checked} onChange={onChange} testId={testId} />
    </div>
  );
}

export default function ProfilePage() {
  const prefs = useStore(prefsStore);
  const { predictions } = useStore(predictionStore);
  const { canInstall, installed } = useStore(pwaStore);
  const stats = getStats(predictions);

  return (
    <div className="page-container" data-testid="profile-page">
      <header className="pt-4">
        <h1 className="font-heading text-xl font-bold tracking-tight text-[hsl(var(--text-1))]">Profile</h1>
      </header>

      <section className="mt-4 flex items-center gap-3.5 rounded-3xl border border-[hsl(var(--gold))]/25 bg-[hsl(var(--surface-1))] p-4" data-testid="profile-brand-card">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[hsl(var(--gold))]/35 bg-[hsl(var(--gold))]/10">
          <Zap size={22} className="text-[hsl(var(--gold))]" />
        </span>
        <div className="flex-1">
          <div className="font-heading text-lg font-bold tracking-tight text-[hsl(var(--text-1))]">HYPER AI</div>
          <div className="text-[11px] text-[hsl(var(--text-3))]">K3 Prediction Engine · v2.0</div>
        </div>
        <ShieldCheck size={18} className="text-[hsl(var(--success))]" />
      </section>

      <section className="mt-4 grid grid-cols-4 gap-2" data-testid="profile-stats">
        {[
          { label: 'Predictions', value: stats.total },
          { label: 'Wins', value: stats.wins },
          { label: 'Win Rate', value: stats.resolved ? `${stats.winRate}%` : '—' },
          { label: 'Best Streak', value: stats.bestWinStreak ? `${stats.bestWinStreak}W` : '—' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-2 py-2.5 text-center">
            <div className="font-heading text-lg font-bold text-[hsl(var(--text-1))]">{s.value}</div>
            <div className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">{s.label}</div>
          </div>
        ))}
      </section>

      {(canInstall || installed) && (
        <section className="mt-4">
          <button
            type="button"
            data-testid="pwa-install-button"
            disabled={installed}
            onClick={async () => {
              const ok = await promptInstall();
              if (ok) toast.success('Hyper AI installed');
            }}
            className="glass flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left disabled:opacity-60"
          >
            <Download size={16} className="text-[hsl(var(--gold))]" />
            <div>
              <div className="text-sm font-semibold text-[hsl(var(--text-1))]">{installed ? 'App installed' : 'Install Hyper AI'}</div>
              <div className="text-[11px] text-[hsl(var(--text-3))]">{installed ? 'Running as an app' : 'Add to your home screen for the full-app experience'}</div>
            </div>
          </button>
        </section>
      )}

      <section className="mt-4 rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-1">
        <PrefRow
          icon={Gauge}
          title="Reduced motion"
          desc="Minimize animations everywhere"
          checked={prefs.reducedMotion}
          onChange={(v) => setPref('reducedMotion', v)}
          testId="pref-reduced-motion-toggle"
        />
        <PrefRow
          icon={BatteryCharging}
          title="Battery saver"
          desc="Lighter Beat Sync stage"
          checked={prefs.batterySaver}
          onChange={(v) => setPref('batterySaver', v)}
          testId="pref-battery-saver-toggle"
        />
        <PrefRow
          icon={Volume2}
          title="Sound effects"
          desc="Win/lose chimes and countdown ticks"
          checked={prefs.soundEffects}
          onChange={(v) => setPref('soundEffects', v)}
          testId="pref-sound-effects-toggle"
        />
        <PrefRow
          icon={Zap}
          title="Floating injector"
          desc="Show prediction overlay everywhere"
          checked={prefs.injectorEnabled}
          onChange={(v) => setPref('injectorEnabled', v)}
          testId="pref-injector-toggle"
        />
      </section>

      <section className="mt-4 space-y-2.5">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              data-testid="profile-clear-predictions-button"
              className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-3.5 text-left"
            >
              <Trash2 size={16} className="text-[hsl(var(--danger))]" />
              <div>
                <div className="text-sm font-semibold text-[hsl(var(--text-1))]">Clear prediction history</div>
                <div className="text-[11px] text-[hsl(var(--text-3))]">Removes predictions and stats</div>
              </div>
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-white/10 bg-[hsl(var(--surface-1))]">
            <AlertDialogHeader>
              <AlertDialogTitle>Clear prediction history?</AlertDialogTitle>
              <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                data-testid="profile-clear-predictions-confirm"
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

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              data-testid="profile-reset-all-button"
              className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-3.5 text-left"
            >
              <Database size={16} className="text-[hsl(var(--danger))]" />
              <div>
                <div className="text-sm font-semibold text-[hsl(var(--text-1))]">Reset all app data</div>
                <div className="text-[11px] text-[hsl(var(--text-3))]">Predictions, preferences, music &amp; cache</div>
              </div>
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-white/10 bg-[hsl(var(--surface-1))]">
            <AlertDialogHeader>
              <AlertDialogTitle>Reset all app data?</AlertDialogTitle>
              <AlertDialogDescription>Everything stored on this device will be wiped and the app will reload.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                data-testid="profile-reset-all-confirm"
                onClick={() => {
                  clearAll();
                  window.location.reload();
                }}
                className="bg-[hsl(var(--danger))] text-white hover:bg-[hsl(var(--danger))]/90"
              >
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>

      <p className="mt-5 text-center text-[10px] text-[hsl(var(--text-3))]">All data is stored locally on this device.</p>
    </div>
  );
}

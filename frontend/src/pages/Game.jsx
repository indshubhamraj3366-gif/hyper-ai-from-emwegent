import React, { useState, useCallback } from 'react';
import { Globe, Play, X, Loader2, Zap, ZapOff } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/hooks/useStore';
import { prefsStore, setPref } from '@/lib/prefsStore';
import { loadJSON, saveJSON } from '@/lib/storage';

function validateGameUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return { ok: false, error: 'Please paste a game URL first' };
  const withProto = /^(https?:)?\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withProto);
    if (!/^https?:$/.test(u.protocol)) return { ok: false, error: 'Only http/https links are supported' };
    if (!u.hostname || !u.hostname.includes('.')) return { ok: false, error: 'That does not look like a valid URL' };
    return { ok: true, url: u.toString() };
  } catch (e) {
    return { ok: false, error: 'That does not look like a valid URL' };
  }
}

export default function GamePage() {
  const [input, setInput] = useState(() => loadJSON('game-url', ''));
  const [activeUrl, setActiveUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { injectorEnabled } = useStore(prefsStore);

  const launch = useCallback(() => {
    const v = validateGameUrl(input);
    if (!v.ok) {
      toast.error(v.error);
      return;
    }
    saveJSON('game-url', input.trim());
    setLoading(true);
    setActiveUrl(v.url);
    if (!injectorEnabled) setPref('injectorEnabled', true);
  }, [input, injectorEnabled]);

  if (activeUrl) {
    return (
      <div className="fixed inset-0 z-50 bg-black" data-testid="game-fullscreen-view">
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[hsl(var(--background))]">
            <Loader2 size={26} className="animate-spin text-[hsl(var(--gold))]" />
            <span className="text-xs text-[hsl(var(--text-3))]">Loading game…</span>
          </div>
        )}
        <iframe
          src={activeUrl}
          title="Game"
          data-testid="game-iframe"
          className="h-full w-full border-0"
          allow="fullscreen; autoplay; clipboard-write; payment"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals allow-popups-to-escape-sandbox"
          onLoad={() => setLoading(false)}
        />
        <button
          type="button"
          data-testid="game-exit-button"
          onClick={() => {
            setActiveUrl('');
            setLoading(false);
          }}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white shadow-lg active:scale-95"
          aria-label="Exit game"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="page-container" data-testid="game-page">
      <header className="pt-4">
        <h1 className="font-heading text-xl font-bold tracking-tight text-[hsl(var(--text-1))]">Game</h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-3))]">Play inside Hyper AI with the floating injector on top</p>
      </header>

      <section className="mt-4 rounded-2xl border border-white/10 bg-[hsl(var(--card))] p-4">
        <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--text-3))]" htmlFor="game-url">
          <Globe size={11} /> Game URL
        </label>
        <input
          id="game-url"
          data-testid="game-url-input"
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck="false"
          placeholder="https://your-game-site.com"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && launch()}
          className="mt-2 w-full rounded-xl border border-white/10 bg-[hsl(var(--surface-2))] px-3.5 py-3 text-sm text-[hsl(var(--text-1))] placeholder:text-[hsl(var(--text-3))] focus:border-[hsl(var(--gold))]/50 focus:outline-none focus:ring-1 focus:ring-[hsl(var(--gold))]/40"
        />
        <button
          type="button"
          data-testid="game-url-submit-button"
          onClick={launch}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[hsl(var(--gold))] py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] transition-transform active:scale-[0.98]"
        >
          <Play size={15} /> Launch Game
        </button>
        <p className="mt-3 text-[11px] leading-relaxed text-[hsl(var(--text-3))]">
          The game opens full-screen inside the app. Some sites block embedding — if the screen stays blank, the site does not allow iframes.
        </p>
      </section>

      <section className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[hsl(var(--card))] px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          {injectorEnabled ? <Zap size={17} className="text-[hsl(var(--gold))]" /> : <ZapOff size={17} className="text-[hsl(var(--text-3))]" />}
          <div>
            <div className="text-sm font-semibold text-[hsl(var(--text-1))]">Floating Injector</div>
            <div className="text-[11px] text-[hsl(var(--text-3))]">Prediction overlay while you play</div>
          </div>
        </div>
        <button
          type="button"
          data-testid="injector-toggle-button"
          role="switch"
          aria-checked={injectorEnabled}
          onClick={() => setPref('injectorEnabled', !injectorEnabled)}
          className={`toggle-track ${injectorEnabled ? 'toggle-on' : ''}`}
        >
          <span className="toggle-thumb" />
        </button>
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { Play, Pause, Music2, Volume2, Link2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/hooks/useStore';
import { musicStore, playUrl, togglePlay, setVolume } from '@/lib/musicStore';

export default function MusicPage() {
  const { status, title, videoId, volume, url, errorMsg } = useStore(musicStore);
  const [input, setInput] = useState(url || '');

  const playing = status === 'playing';

  const submit = () => {
    const res = playUrl(input);
    if (!res.ok) toast.error(res.error);
    else toast.success('Loading track…');
  };

  return (
    <div className="relative min-h-screen" data-testid="music-page">
      <div className="page-container relative z-10">
        <header className="pt-4">
          <h1 className="font-heading text-xl font-bold tracking-tight text-[hsl(var(--text-1))]">Music</h1>
          <p className="mt-0.5 text-xs text-[hsl(var(--text-3))]">Playback and Beat Sync continue on every tab</p>
        </header>

        <section className="glass mt-4 rounded-2xl p-4">
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--text-3))]" htmlFor="yt-url">
            <Link2 size={11} /> YouTube link
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="yt-url"
              data-testid="youtube-url-input"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck="false"
              placeholder="https://youtube.com/watch?v=…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              className="w-full flex-1 rounded-xl border border-white/10 bg-[hsl(var(--surface-2))]/70 px-3.5 py-3 text-sm text-[hsl(var(--text-1))] placeholder:text-[hsl(var(--text-3))] focus:border-[hsl(var(--gold))]/50 focus:outline-none focus:ring-1 focus:ring-[hsl(var(--gold))]/40"
            />
            <button
              type="button"
              data-testid="youtube-load-button"
              onClick={submit}
              className="shrink-0 rounded-xl bg-[hsl(var(--gold))] px-4 text-sm font-bold text-[hsl(var(--primary-foreground))] transition-transform active:scale-[0.97]"
            >
              Load
            </button>
          </div>
        </section>

        <section className="glass-strong mt-4 overflow-hidden rounded-3xl border-[hsl(var(--gold))]/20" data-testid="music-player-card">
          <div className="flex items-center gap-4 p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[hsl(var(--surface-2))]">
              {videoId ? (
                <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" data-testid="music-artwork" />
              ) : (
                <Music2 size={26} className="absolute inset-0 m-auto text-[hsl(var(--text-3))]" />
              )}
              {playing && (
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-[3px] bg-gradient-to-t from-black/70 to-transparent pb-1.5 pt-3">
                  <span className="eq-bar" style={{ animationDelay: '0ms' }} />
                  <span className="eq-bar" style={{ animationDelay: '120ms' }} />
                  <span className="eq-bar" style={{ animationDelay: '240ms' }} />
                  <span className="eq-bar" style={{ animationDelay: '360ms' }} />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-[hsl(var(--text-1))]" data-testid="music-track-title">
                {title || (videoId ? 'Loading title…' : 'No track loaded')}
              </div>
              <div className="mt-0.5 text-[11px] text-[hsl(var(--text-3))]" data-testid="music-status">
                {status === 'idle' ? 'Paste a YouTube link to begin' : status.charAt(0).toUpperCase() + status.slice(1)}
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <Volume2 size={13} className="shrink-0 text-[hsl(var(--text-3))]" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  data-testid="music-volume-slider"
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="volume-slider w-full"
                  aria-label="Volume"
                />
              </div>
            </div>
            <button
              type="button"
              data-testid="music-play-toggle-button"
              onClick={togglePlay}
              disabled={!videoId}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--gold))] text-[hsl(var(--primary-foreground))] shadow-[0_8px_24px_rgba(245,183,49,0.35)] transition-transform active:scale-95 disabled:opacity-40 disabled:shadow-none"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
            </button>
          </div>
          {status === 'error' && errorMsg && (
            <div className="flex items-center gap-2 border-t border-white/10 bg-[hsl(var(--danger))]/10 px-4 py-2.5 text-[11px] text-[hsl(var(--danger))]" data-testid="music-error-message">
              <AlertTriangle size={13} className="shrink-0" />
              {errorMsg}
            </div>
          )}
        </section>

        <p className="mt-4 px-1 text-[11px] leading-relaxed text-[hsl(var(--text-3))]">
          Beat Sync lights up every tab while music plays. Background playback after minimizing the browser depends on your device’s operating system.
        </p>
      </div>
    </div>
  );
}

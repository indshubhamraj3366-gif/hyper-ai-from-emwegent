import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Play, Pause, X, Music2 } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { musicStore, initPlayer, togglePlay, stopMusic } from '@/lib/musicStore';

/**
 * Persistent (hidden) YouTube host + floating mini player.
 * The player is created EAGERLY on app start so playback can begin
 * synchronously inside the user's tap (required on Android/mobile),
 * and the host never unmounts so audio continues across routes.
 */
export function MusicHost() {
  useEffect(() => {
    initPlayer('yt-audio-host');
  }, []);

  return (
    <div className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden" aria-hidden="true">
      <div id="yt-audio-host" />
    </div>
  );
}

export function MiniPlayer() {
  const { status, title, videoId } = useStore(musicStore);
  const location = useLocation();
  const navigate = useNavigate();

  const active = videoId && (status === 'playing' || status === 'paused' || status === 'loading');
  if (!active || location.pathname === '/music') return null;

  const playing = status === 'playing';

  return (
    <div
      data-testid="youtube-mini-player"
      className={`mini-player glass-strong fixed bottom-[calc(76px+env(safe-area-inset-bottom))] right-3 z-[60] flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-2 ${
        playing ? 'mini-player-glow' : 'shadow-[0_18px_50px_rgba(0,0,0,0.55)]'
      }`}
    >
      <button
        type="button"
        onClick={() => navigate('/music')}
        className="relative h-9 w-9 overflow-hidden rounded-full border border-white/10"
        aria-label="Open music"
        data-testid="mini-player-artwork"
      >
        {videoId ? (
          <img src={`https://i.ytimg.com/vi/${videoId}/default.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <Music2 size={16} className="m-auto text-[hsl(var(--gold))]" />
        )}
        {playing && (
          <span className="absolute inset-0 flex items-end justify-center gap-[2px] bg-black/35 pb-1">
            <span className="eq-bar" style={{ animationDelay: '0ms' }} />
            <span className="eq-bar" style={{ animationDelay: '150ms' }} />
            <span className="eq-bar" style={{ animationDelay: '300ms' }} />
          </span>
        )}
      </button>
      <span className="max-w-[110px] truncate text-xs text-[hsl(var(--text-2))]">{title || 'Playing…'}</span>
      <button
        type="button"
        data-testid="mini-player-toggle-button"
        onClick={togglePlay}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--gold))] text-[hsl(var(--primary-foreground))] active:scale-95"
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
      </button>
      <button
        type="button"
        data-testid="mini-player-close-button"
        onClick={stopMusic}
        className="flex h-7 w-7 items-center justify-center rounded-full text-[hsl(var(--text-3))] hover:bg-white/10"
        aria-label="Stop music"
      >
        <X size={13} />
      </button>
    </div>
  );
}

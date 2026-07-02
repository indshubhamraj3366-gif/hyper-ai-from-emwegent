import React from 'react';
import { useLocation } from 'react-router-dom';
import { X, Loader2 } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { gameStore, gameLoaded, exitGame } from '@/lib/gameStore';

/**
 * Global game iframe host — stays MOUNTED while navigating between tabs,
 * so the game never reloads or loses state. It is only made visible on
 * the /game route (hidden via CSS elsewhere, which preserves the iframe).
 */
export function GameHost() {
  const { activeUrl, loading } = useStore(gameStore);
  const location = useLocation();

  if (!activeUrl) return null;
  const visible = location.pathname === '/game';

  return (
    <div
      data-testid="game-fullscreen-view"
      className="fixed inset-x-0 top-0 z-40 bg-black"
      style={{
        bottom: 'calc(64px + env(safe-area-inset-bottom))',
        display: visible ? 'block' : 'none',
      }}
    >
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
        onLoad={gameLoaded}
      />
      <button
        type="button"
        data-testid="game-exit-button"
        onClick={exitGame}
        className="glass absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg active:scale-95"
        aria-label="Exit game"
      >
        <X size={16} />
      </button>
    </div>
  );
}

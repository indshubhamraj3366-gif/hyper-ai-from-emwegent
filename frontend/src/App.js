import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import '@/App.css';
import { startPoller } from '@/lib/poller';
import { startPredictionEngine } from '@/lib/predictionStore';
import { initPwa } from '@/lib/pwa';
import { useStore } from '@/hooks/useStore';
import { prefsStore } from '@/lib/prefsStore';
import { musicStore } from '@/lib/musicStore';
import { BottomNav } from '@/components/BottomNav';
import { ConnectionBanner } from '@/components/ConnectionBanner';
import { FloatingInjector } from '@/components/FloatingInjector';
import { MusicHost, MiniPlayer } from '@/components/MusicPlayer';
import { GameHost } from '@/components/GameHost';
import { BeatSyncStage } from '@/components/BeatSyncStage';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const HistoryPage = lazy(() => import('@/pages/History'));
const GamePage = lazy(() => import('@/pages/Game'));
const MusicPage = lazy(() => import('@/pages/Music'));
const ProfilePage = lazy(() => import('@/pages/Profile'));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 size={22} className="animate-spin text-[hsl(var(--gold))]" />
    </div>
  );
}

/** Ambient gold glow shown on every tab while music is playing. */
function MusicGlow() {
  const { status } = useStore(musicStore);
  return <div className={`music-glow-layer ${status === 'playing' ? 'music-glow-on' : ''}`} aria-hidden="true" data-testid="music-glow-layer" />;
}

/**
 * Global Beat Sync stage — fixed background layer visible on EVERY tab
 * while music plays (and always as ambience on the Music tab).
 */
function GlobalBeatSync() {
  const { status } = useStore(musicStore);
  const { batterySaver, reducedMotion } = useStore(prefsStore);
  const location = useLocation();
  const playing = status === 'playing';
  const visible = playing || location.pathname === '/music';
  return (
    <div
      className={`global-beat-layer ${visible ? 'global-beat-visible' : ''}`}
      aria-hidden="true"
      data-testid="global-beat-layer"
    >
      <BeatSyncStage active={playing && !reducedMotion} lite={batterySaver} />
    </div>
  );
}

export default function App() {
  const { reducedMotion, injectorEnabled } = useStore(prefsStore);

  useEffect(() => {
    startPoller();
    startPredictionEngine();
    initPwa();
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', !!reducedMotion);
  }, [reducedMotion]);

  return (
    <BrowserRouter>
      <div className="app-shell min-h-screen">
        <ErrorBoundary>
          <GlobalBeatSync />
          <div className="relative z-10">
            <ConnectionBanner />
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/game" element={<GamePage />} />
                <Route path="/music" element={<MusicPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<Dashboard />} />
              </Routes>
            </Suspense>
          </div>
          <MusicGlow />
          <GameHost />
          <MusicHost />
          <MiniPlayer />
          {injectorEnabled && <FloatingInjector />}
          <BottomNav />
        </ErrorBoundary>
        <Toaster position="top-center" richColors />
      </div>
    </BrowserRouter>
  );
}

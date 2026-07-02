import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import '@/App.css';
import { startPoller } from '@/lib/poller';
import { startPredictionEngine } from '@/lib/predictionStore';
import { useStore } from '@/hooks/useStore';
import { prefsStore } from '@/lib/prefsStore';
import { BottomNav } from '@/components/BottomNav';
import { ConnectionBanner } from '@/components/ConnectionBanner';
import { FloatingInjector } from '@/components/FloatingInjector';
import { MusicHost, MiniPlayer } from '@/components/MusicPlayer';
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

export default function App() {
  const { reducedMotion, injectorEnabled } = useStore(prefsStore);

  useEffect(() => {
    startPoller();
    startPredictionEngine();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', !!reducedMotion);
  }, [reducedMotion]);

  return (
    <BrowserRouter>
      <div className="app-shell min-h-screen">
        <ErrorBoundary>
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

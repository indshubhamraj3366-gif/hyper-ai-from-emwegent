import React from 'react';
import { WifiOff, RefreshCw, Radio } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { pollerStore, retryNow } from '@/lib/poller';

export const ConnectionBanner = React.memo(function ConnectionBanner() {
  const { status, history } = useStore(pollerStore);

  if (status === 'live') return null;

  const isConnecting = status === 'connecting';
  return (
    <div
      data-testid="connection-status-banner"
      className={`mx-4 mt-3 flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs ${
        isConnecting
          ? 'border-[hsl(var(--gold))]/25 bg-[hsl(var(--gold))]/8 text-[hsl(var(--gold))]'
          : 'border-white/10 bg-white/5 text-[hsl(var(--text-2))]'
      }`}
    >
      {isConnecting ? (
        <Radio size={14} className="animate-pulse" />
      ) : (
        <WifiOff size={14} />
      )}
      <span className="flex-1">
        {isConnecting
          ? 'Connecting to live feed…'
          : history.length
            ? 'Live feed unreachable — showing last synced data'
            : 'Live feed unreachable on this network — will keep retrying'}
      </span>
      {!isConnecting && (
        <button
          type="button"
          data-testid="connection-retry-button"
          onClick={retryNow}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-[hsl(var(--text-1))] active:scale-95"
          aria-label="Retry connection"
        >
          <RefreshCw size={13} />
        </button>
      )}
    </div>
  );
});

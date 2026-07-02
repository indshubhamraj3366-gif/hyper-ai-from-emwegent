import React, { useEffect, useRef, useCallback } from 'react';
import { GripHorizontal, Minus, Plus, Zap } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { useCountdown } from '@/hooks/useCountdown';
import { predictionStore } from '@/lib/predictionStore';
import { pollerStore } from '@/lib/poller';
import { injectorStore, setInjectorState } from '@/lib/injectorStore';
import { shortPeriod } from '@/lib/period';

/**
 * Draggable floating overlay — GPU-composited translate3d, drag handled
 * outside React render cycle (direct style writes + rAF).
 */
export function FloatingInjector() {
  const { collapsed, x, y } = useStore(injectorStore);
  const { predictions } = useStore(predictionStore);
  const { status } = useStore(pollerStore);
  const { seconds } = useCountdown();

  const rootRef = useRef(null);
  const posRef = useRef({ x, y });
  const dragRef = useRef(null);
  const rafRef = useRef(0);

  const current = predictions.find((p) => p.status === 'PENDING') || predictions[0] || null;

  const apply = useCallback((nx, ny, animate = false) => {
    const el = rootRef.current;
    if (!el) return;
    el.style.transition = animate ? 'transform 0.25s cubic-bezier(0.2,1,0.2,1)' : 'none';
    el.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
  }, []);

  useEffect(() => {
    posRef.current = { x, y };
    apply(x, y);
  }, [x, y, apply]);

  const clamp = useCallback((nx, ny) => {
    const el = rootRef.current;
    const w = el ? el.offsetWidth : 200;
    const h = el ? el.offsetHeight : 90;
    return {
      x: Math.max(4, Math.min(window.innerWidth - w - 4, nx)),
      y: Math.max(4, Math.min(window.innerHeight - h - 4, ny)),
    };
  }, []);

  const onPointerDown = useCallback(
    (e) => {
      const el = rootRef.current;
      if (!el) return;
      e.preventDefault();
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        baseX: posRef.current.x,
        baseY: posRef.current.y,
      };
    },
    []
  );

  const onPointerMove = useCallback(
    (e) => {
      const d = dragRef.current;
      if (!d) return;
      const nx = d.baseX + (e.clientX - d.startX);
      const ny = d.baseY + (e.clientY - d.startY);
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const c = clamp(nx, ny);
        posRef.current = c;
        apply(c.x, c.y);
      });
    },
    [apply, clamp]
  );

  const onPointerUp = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    const el = rootRef.current;
    const w = el ? el.offsetWidth : 200;
    // Snap to nearest horizontal edge
    const snapX = posRef.current.x + w / 2 < window.innerWidth / 2 ? 8 : window.innerWidth - w - 8;
    const c = clamp(snapX, posRef.current.y);
    posRef.current = c;
    apply(c.x, c.y, true);
    setInjectorState({ x: c.x, y: c.y });
  }, [apply, clamp]);

  useEffect(() => {
    const onResize = () => {
      const c = clamp(posRef.current.x, posRef.current.y);
      posRef.current = c;
      apply(c.x, c.y);
      setInjectorState({ x: c.x, y: c.y });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [apply, clamp]);

  const outcome = current ? current.predictedOutcome : null;
  const live = status === 'live';

  return (
    <div
      ref={rootRef}
      data-testid="floating-injector"
      className="injector fixed left-0 top-0 z-[70] select-none"
      style={{ transform: `translate3d(${x}px, ${y}px, 0)`, willChange: 'transform', touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {collapsed ? (
        <button
          type="button"
          data-testid="injector-expand-button"
          onClick={() => setInjectorState({ collapsed: false })}
          className="flex items-center gap-2 rounded-full border border-[hsl(var(--gold))]/35 bg-[hsl(var(--surface-1))]/95 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
        >
          <Zap size={14} className="text-[hsl(var(--gold))]" />
          <span className={`font-heading text-sm font-bold ${outcome === 'ODD' ? 'text-[hsl(var(--gold))]' : 'text-[hsl(var(--info))]'}`}>
            {outcome || '—'}
          </span>
          <span className="font-mono text-xs tabular-nums text-[hsl(var(--text-2))]">{String(seconds).padStart(2, '0')}s</span>
          <Plus size={13} className="text-[hsl(var(--text-3))]" />
        </button>
      ) : (
        <div className="w-[190px] overflow-hidden rounded-2xl border border-[hsl(var(--gold))]/30 bg-[hsl(var(--surface-1))]/95 shadow-[0_18px_50px_rgba(0,0,0,0.55)]">
          <div
            data-testid="injector-drag-handle"
            className="flex cursor-grab items-center justify-between border-b border-white/10 bg-white/5 px-2.5 py-1.5 active:cursor-grabbing"
          >
            <div className="flex items-center gap-1.5">
              <Zap size={12} className="text-[hsl(var(--gold))]" />
              <span className="font-heading text-[10px] font-semibold tracking-widest text-[hsl(var(--text-2))]">HYPER AI</span>
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${live ? 'bg-[hsl(var(--success))]' : 'bg-[hsl(var(--danger))]'}`} />
            </div>
            <div className="flex items-center gap-1">
              <GripHorizontal size={13} className="text-[hsl(var(--text-3))]" />
              <button
                type="button"
                data-testid="injector-collapse-button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setInjectorState({ collapsed: true })}
                className="flex h-6 w-6 items-center justify-center rounded-md text-[hsl(var(--text-3))] hover:bg-white/10"
                aria-label="Collapse injector"
              >
                <Minus size={13} />
              </button>
            </div>
          </div>

          <div className="px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-[hsl(var(--text-3))]" data-testid="injector-period">
                #{current ? shortPeriod(current.targetIssue) : '—————'}
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums text-[hsl(var(--text-1))]" data-testid="injector-timer">
                {String(seconds).padStart(2, '0')}s
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                data-testid="injector-prediction"
                className={`font-heading text-3xl font-bold tracking-tight ${
                  outcome === 'ODD' ? 'text-[hsl(var(--gold))]' : outcome === 'EVEN' ? 'text-[hsl(var(--info))]' : 'text-[hsl(var(--text-3))]'
                }`}
              >
                {outcome || '—'}
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[hsl(var(--text-3))]">next</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

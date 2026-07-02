import React, { useMemo } from 'react';

/**
 * Beat Sync stage — pure CSS keyframes (transform/opacity only, GPU
 * composited). Shape count adapts to battery-saver preference.
 */
export const BeatSyncStage = React.memo(function BeatSyncStage({ active, bpm = 112, lite = false }) {
  const beatMs = Math.max(280, Math.min(900, Math.round(60000 / bpm)));
  const shapes = useMemo(() => {
    const count = lite ? 6 : 12;
    const arr = [];
    let seed = 7;
    const rnd = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < count; i++) {
      arr.push({
        left: 4 + rnd() * 92,
        top: 6 + rnd() * 84,
        size: 8 + rnd() * 26,
        delay: Math.round(rnd() * beatMs),
        ring: rnd() > 0.55,
        dim: rnd() > 0.6,
      });
    }
    return arr;
  }, [lite, beatMs]);

  return (
    <div
      className="beat-stage pointer-events-none absolute inset-0 overflow-hidden"
      data-testid="beat-sync-stage"
      data-active={active ? 'true' : 'false'}
    >
      <div className="beat-vignette absolute inset-0" />
      {shapes.map((s, i) => (
        <span
          key={i}
          className={`beat-shape ${s.ring ? 'beat-ring' : 'beat-dot'} ${active ? 'beat-live' : ''}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            opacity: s.dim ? 0.35 : 0.6,
            animationDuration: `${beatMs * 2}ms`,
            animationDelay: `${s.delay}ms`,
          }}
        />
      ))}
    </div>
  );
});

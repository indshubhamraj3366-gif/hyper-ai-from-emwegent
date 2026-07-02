import { useEffect, useState } from 'react';
import { getPeriod1m, getTimer1m } from '@/lib/period';

/**
 * 1Hz clock — current UTC period + seconds remaining.
 */
export function useCountdown() {
  const [state, setState] = useState(() => ({
    period: getPeriod1m(new Date()),
    seconds: getTimer1m(new Date()),
  }));

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setState((prev) => {
        const period = getPeriod1m(now);
        const seconds = getTimer1m(now);
        if (prev.period === period && prev.seconds === seconds) return prev;
        return { period, seconds };
      });
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, []);

  return state;
}

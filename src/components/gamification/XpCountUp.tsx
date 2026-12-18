import { useEffect, useState } from 'react';

interface XpCountUpProps {
  target: number;
  durationMs?: number;
}

export function XpCountUp({ target, durationMs = 550 }: XpCountUpProps) {
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setDisplayValue(target);
      return;
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || target <= 0) {
      setDisplayValue(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();
    setDisplayValue(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return <span>{displayValue}</span>;
}

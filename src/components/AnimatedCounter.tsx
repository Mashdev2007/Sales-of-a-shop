import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  formatter: (val: number) => string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  formatter,
  duration = 650,
  className = '',
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      prevValueRef.current = value;
      setDisplayValue(value);
      return;
    }

    const startValue = prevValueRef.current;
    const diff = value - startValue;
    if (Math.abs(diff) < 0.001) {
      setDisplayValue(value);
      return;
    }

    let frameId: number;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + diff * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevValueRef.current = value;
        setDisplayValue(value);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <span className={`tabular-nums ${className}`}>{formatter(displayValue)}</span>;
}

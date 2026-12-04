'use client';

import { useCallback, useEffect, useRef } from 'react';

type Timer = ReturnType<typeof setTimeout>;

/**
 * Registers delayed callbacks and guarantees that none of them survive the
 * component that scheduled them. The returned function is stable across
 * renders, so it is safe to use from effects and interaction handlers.
 */
export function useManagedTimeouts() {
  const timersRef = useRef<Set<Timer>>(new Set());

  const clearAll = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current.clear();
  }, []);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timersRef.current.delete(timer);
      callback();
    }, delay);

    timersRef.current.add(timer);
    return timer;
  }, []);

  useEffect(() => clearAll, [clearAll]);

  return schedule;
}

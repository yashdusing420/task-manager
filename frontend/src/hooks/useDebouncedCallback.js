import { useCallback, useEffect, useRef } from 'react';

// Runs the callback only after calls have stopped for the given delay.
export function useDebouncedCallback(callback, delay) {
  const timer = useRef(null);
  const latest = useRef(callback);

  useEffect(() => {
    latest.current = callback;
  });

  const cancel = useCallback(() => clearTimeout(timer.current), []);

  const run = useCallback(
    (...args) => {
      cancel();
      timer.current = setTimeout(() => latest.current(...args), delay);
    },
    [cancel, delay],
  );

  useEffect(() => cancel, [cancel]);

  return [run, cancel];
}

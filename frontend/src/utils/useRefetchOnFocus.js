import { useEffect, useRef } from 'react';

export function useRefetchOnFocus(callback) {
  const savedCallback = useRef(callback);
  const lastRunRef = useRef(0);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const run = () => {
      const now = Date.now();
      if (now - lastRunRef.current < 400) return;
      lastRunRef.current = now;
      savedCallback.current();
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        run();
      }
    };

    window.addEventListener('focus', run);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('focus', run);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}

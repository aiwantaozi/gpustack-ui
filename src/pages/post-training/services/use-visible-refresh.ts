import { useMemoizedFn } from 'ahooks';
import { useEffect, useRef } from 'react';

export default function useVisibleRefresh(
  key: string | number,
  load: (signal: AbortSignal) => Promise<void>,
  pollInterval: number | false = 5000
) {
  const active = useRef<AbortController>();
  const start = useMemoizedFn(async (replace: boolean) => {
    if (active.current && !replace) return;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    try {
      await load(controller.signal);
    } finally {
      if (active.current === controller) active.current = undefined;
    }
  });

  const cancel = () => {
    active.current?.abort();
    active.current = undefined;
  };

  const refreshVisible = () => {
    if (document.visibilityState !== 'hidden') void start(false);
  };

  useEffect(() => {
    void start(true);
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      cancel();
      document.removeEventListener('visibilitychange', refreshVisible);
    };
  }, [key]);

  useEffect(() => {
    if (pollInterval === false) return;
    const timer = window.setInterval(refreshVisible, pollInterval);
    return () => window.clearInterval(timer);
  }, [key, pollInterval]);

  return { reload: () => start(true), cancel };
}

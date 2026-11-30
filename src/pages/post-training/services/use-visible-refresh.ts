import { useMemoizedFn } from 'ahooks';
import { useEffect, useRef } from 'react';

export default function useVisibleRefresh(
  key: string | number,
  load: (signal: AbortSignal) => Promise<void>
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

  useEffect(() => {
    const refreshVisible = () => {
      if (document.visibilityState !== 'hidden') void start(false);
    };

    void start(true);
    const timer = window.setInterval(refreshVisible, 5000);
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      cancel();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshVisible);
    };
  }, [key]);

  return { reload: () => start(true), cancel };
}

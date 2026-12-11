import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import useVisibleRefresh from '../use-visible-refresh';

test('visible refresh switches polling cadence and cleans up on unmount', async (t) => {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
  Object.defineProperties(globalThis, {
    window: { configurable: true, value: dom.window },
    document: { configurable: true, value: dom.window.document },
    IS_REACT_ACT_ENVIRONMENT: { configurable: true, value: true }
  });
  // JSDOM backs each window interval with a Node timeout.
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const requests: { signal: AbortSignal; finish: () => void }[] = [];
  const load = (signal: AbortSignal) =>
    new Promise<void>((finish) => {
      requests.push({ signal, finish });
      signal.addEventListener('abort', () => finish(), { once: true });
    });
  let refresh!: ReturnType<typeof useVisibleRefresh>;
  function Harness({ interval }: { interval: number | false }) {
    refresh = useVisibleRefresh('candidate', load, interval);
    return null;
  }

  const root = createRoot(document.getElementById('root')!);
  const render = (interval: number | false) =>
    act(async () => root.render(createElement(Harness, { interval })));
  const tick = (milliseconds: number) =>
    act(async () => t.mock.timers.tick(milliseconds));
  const show = () =>
    act(async () => {
      document.dispatchEvent(new dom.window.Event('visibilitychange'));
    });
  try {
    await render(false);
    assert.equal(requests.length, 1);
    await act(async () => requests[0].finish());
    await tick(6000);
    assert.equal(requests.length, 1);

    await render(3000);
    await tick(2999);
    assert.equal(requests.length, 1);
    await tick(1);
    assert.equal(requests.length, 2);
    await tick(3000);
    assert.equal(requests.length, 2);

    await render(5000);
    assert.equal(requests[1].signal.aborted, false);
    await act(async () => requests[1].finish());
    await tick(4999);
    assert.equal(requests.length, 2);
    await tick(1);
    assert.equal(requests.length, 3);
    await act(async () => requests[2].finish());

    await render(false);
    await tick(6000);
    assert.equal(requests.length, 3);

    await act(async () => {
      void refresh.reload();
    });
    assert.equal(requests.length, 4);
    await act(async () => requests[3].finish());
    await show();
    assert.equal(requests.length, 5);

    await render(3000);
    await act(async () => root.render(null));
    assert.equal(requests[4].signal.aborted, true);
    await tick(6000);
    await show();
    assert.equal(requests.length, 5);
  } finally {
    await act(async () => root.unmount());
    dom.window.close();
  }
});

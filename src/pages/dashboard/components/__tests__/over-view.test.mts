import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createElement, Fragment, type PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const passthrough = ({ children }: PropsWithChildren) =>
  createElement(Fragment, null, children);

mock.module('antd', {
  namedExports: { Card: passthrough, Col: passthrough, Row: passthrough }
});
mock.module('@umijs/max', {
  namedExports: {
    getIntl: () => undefined,
    Link: ({ to, children }: PropsWithChildren<{ to: string }>) =>
      createElement('a', { href: to }, children),
    useIntl: () => ({ formatMessage: ({ id }: { id: string }) => id })
  }
});

test('resource counts link to their available management pages', async () => {
  const { default: Overview } = await import('../over-view');
  const dom = new JSDOM(renderToStaticMarkup(createElement(Overview)));
  try {
    const links = Array.from(
      dom.window.document.querySelectorAll('a'),
      (link) => [link.textContent, link.getAttribute('href')]
    );
    assert.deepEqual(links, [
      ['dashboard.clusters—', '/resources/clusters/list'],
      ['dashboard.workers—', '/resources/workers'],
      ['dashboard.totalgpus—', '/resources/gpus'],
      ['dashboard.deployments—', '/models/deployments'],
      ['models.form.replicas—', '/models/deployments']
    ]);
  } finally {
    dom.window.close();
  }
});
mock.module(new URL('../../styles/index.less', import.meta.url).href, {
  defaultExport: {}
});
mock.module(new URL('../over-view.less', import.meta.url).href, {
  defaultExport: { value: 'resource-total' }
});

test('resource totals distinguish unavailable counts from zero', async () => {
  const { default: Overview } = await import('../over-view');
  const { DashboardContext } = await import('../../config/dashboard-context');

  const resourceTotals = (node: Parameters<typeof renderToStaticMarkup>[0]) => {
    const dom = new JSDOM(renderToStaticMarkup(node));
    const totals = Array.from(
      dom.window.document.querySelectorAll('.resource-total'),
      (node) => node.textContent
    );
    dom.window.close();
    return totals;
  };

  assert.deepEqual(resourceTotals(createElement(Overview)), [
    '—',
    '—',
    '—',
    '—',
    '—'
  ]);
  assert.deepEqual(
    resourceTotals(
      createElement(
        DashboardContext.Provider,
        {
          value: {
            fetchData: async () => {},
            resource_counts: {
              worker_count: 0,
              gpu_count: 0,
              model_count: 2,
              model_instance_count: 2
            },
            system_load: {
              current: { cpu: 0, ram: 0, gpu: 0, vram: 0 },
              history: { cpu: [], ram: [], gpu: [], vram: [] }
            },
            model_usage: {
              api_request_history: [],
              completion_token_history: [],
              prompt_token_history: [],
              top_users: []
            },
            active_models: []
          }
        },
        createElement(Overview)
      )
    ),
    ['—', '0', '0', '2', '2']
  );
});

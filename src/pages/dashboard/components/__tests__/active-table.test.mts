import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createElement, Fragment, type PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const passthrough = ({ children }: PropsWithChildren) =>
  createElement(Fragment, null, children);

mock.module('@gpustack/core-ui', {
  namedExports: { AutoTooltip: passthrough, PageTools: () => null }
});
mock.module('@umijs/max', {
  namedExports: {
    getIntl: () => undefined,
    Link: ({ to, children }: PropsWithChildren<{ to: string }>) =>
      createElement('a', { href: to }, children),
    useIntl: () => ({ formatMessage: ({ id }: { id: string }) => id })
  }
});
mock.module('@/pages/llmodels/config', {
  namedExports: {
    modelCategoriesMap: {
      llm: 'llm',
      embedding: 'embedding',
      reranker: 'reranker'
    }
  }
});
mock.module('@/utils', { namedExports: { convertFileSize: () => '0' } });
mock.module(new URL('../active-table.module.less', import.meta.url).href, {
  defaultExport: {}
});

test('active deployment links use only valid local deployment IDs', async () => {
  const { default: ActiveTable } = await import('../active-table');
  const { DashboardContext } = await import('../../config/dashboard-context');
  const value = {
    active_models: [
      { id: 42, name: 'live model', instance_count: 2, token_count: 0 },
      { name: 'older payload', instance_count: 1, token_count: 0 },
      { name: 'invalid local ID', id: 0, instance_count: 1, token_count: 0 },
      {
        provider_id: 7,
        provider_name: 'provider',
        name: 'external model',
        instance_count: 0,
        token_count: 32
      }
    ]
  } as React.ContextType<typeof DashboardContext>;
  const dom = new JSDOM(
    renderToStaticMarkup(
      createElement(
        DashboardContext.Provider,
        { value },
        createElement(ActiveTable)
      )
    )
  );
  try {
    const names = Array.from(
      dom.window.document.querySelectorAll('tbody tr'),
      (row) => {
        const cell = row.querySelector('td');
        return [
          cell?.textContent,
          cell?.querySelector('a')?.getAttribute('href') ?? null
        ];
      }
    );
    assert.deepEqual(names, [
      ['live model', '/models/deployments/detail?id=42'],
      ['older payload', null],
      ['invalid local ID', null],
      ['provider/external model', null]
    ]);
  } finally {
    dom.window.close();
  }
});

import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { after, mock, test } from 'node:test';
import { act, createElement, forwardRef } from 'react';

const require = createRequire(import.meta.url);
const { default: en } = require('../../../locales/en-US/backends.ts');
const { default: zh } = require('../../../locales/zh-CN/backends.ts');
const { default: enNoResult } = require('../../../locales/en-US/no-result.ts');
const { default: zhNoResult } = require('../../../locales/zh-CN/no-result.ts');

const empty = () => null;
const childrenOnly = ({ children }: any) => children;
let isAdmin = true;
let language: 'en' | 'zh' = 'en';
let filterProps: any;
let emptyProps: any;
let capturedTableFetchOptions: any;
const queryParams = {
  page: 2,
  name: 'llama',
  backend_source: 'community',
  backend_kind: 'engine'
};
const refresh = mock.fn();
const changeQuery = mock.fn();
const fetchData = mock.fn();
const queryBackendsListMock = mock.fn(async () => ({ items: [] }));
const saveScroll = mock.fn();
const restoreScroll = mock.fn();
mock.module('@umijs/max', {
  namedExports: {
    useIntl: () => ({
      formatMessage: ({ id }: { id: string }) =>
        (language === 'en'
          ? { ...en, ...enNoResult }
          : { ...zh, ...zhNoResult })[id] || id
    })
  }
});
mock.module('@ant-design/icons', {
  namedExports: {
    PlusOutlined: () => createElement('svg', { 'data-icon': 'plus' })
  }
});
mock.module('antd', {
  namedExports: {
    App: { useApp: () => ({ message: { error: empty } }) },
    Button: ({ children, icon, type, onClick }: any) =>
      createElement('button', { onClick, 'data-type': type }, icon, children),
    Space: childrenOnly,
    Tabs: ({ items, activeKey, onChange }: any) =>
      createElement(
        'div',
        { role: 'tablist', 'data-active-tab': activeKey },
        items.map((item: any) =>
          createElement(
            'button',
            {
              key: item.key,
              role: 'tab',
              'aria-selected': String(activeKey === item.key),
              'data-tab-key': item.key,
              onClick: () => onChange?.(item.key)
            },
            item.label
          )
        )
      )
  }
});
mock.module('@gpustack/core-ui', {
  namedExports: {
    IconFont: ({ type }: any) => createElement('svg', { 'data-icon': type }),
    useBodyScroll: () => ({
      saveScrollHeight: saveScroll,
      restoreScrollHeight: restoreScroll
    }),
    DeleteModal: forwardRef(empty),
    InfiniteScrollerProvider: childrenOnly,
    FilterBar: (props: any) => {
      filterProps = props;
      return createElement('div', { 'data-toolbar': true }, props.right);
    },
    // Filtering and visibility belong to the shared NoResult. Capture the
    // page's CTA binding without substituting its filtering behavior.
    NoResult: (props: any) => {
      emptyProps = props;
      return null;
    }
  }
});
const moduleMock = (path: string, exports: any) =>
  mock.module(new URL(path, import.meta.url).href, exports);
moduleMock('../../_components/source-config/index.tsx', {
  namedExports: { useSourceConfigVisible: () => isAdmin }
});
moduleMock('../components/backend-source-entry.tsx', {
  defaultExport: ({ onSaved }: any) =>
    createElement('button', { onClick: onSaved }, 'sources')
});
moduleMock('../../../hooks/use-table-fetch.ts', {
  defaultExport: (options: any) => {
    capturedTableFetchOptions = options;
    return {
      dataSource: { dataList: [], loading: false, loadend: true },
      queryParams,
      modalRef: { current: null },
      handleQueryChange: changeQuery,
      fetchData,
      handleDelete: empty,
      handleSearch: refresh,
      handleNameChange: empty
    };
  }
});
moduleMock('../apis/index.ts', {
  namedExports: {
    INFERENCE_BACKEND_API: '/inference-backends',
    queryBackendsList: queryBackendsListMock,
    createBackend: empty,
    createBackendFromYAML: empty,
    deleteBackend: empty,
    updateBackend: empty,
    updateBackendFromYAML: empty
  }
});
moduleMock('../config/index.ts', {
  namedExports: {
    backendSourceOptions: [],
    BackendSourceValueMap: { BUILTIN: 'built_in', COMMUNITY: 'community' },
    json2Yaml: empty,
    yaml2Json: empty
  }
});
moduleMock('../hooks/use-export-yaml.ts', {
  defaultExport: () => ({ exportYAML: empty })
});
moduleMock('../services/use-enable-backend.ts', {
  defaultExport: () => ({ handleEnableBackend: empty })
});
moduleMock('../../_components/page-box.tsx', { defaultExport: childrenOnly });
moduleMock('../components/backend-list.tsx', { defaultExport: empty });
moduleMock('../components/version-info-modal.tsx', { defaultExport: empty });
moduleMock('../components/add-modal.tsx', {
  defaultExport: ({ open, title, onClose, action, backendKind }: any) =>
    open
      ? createElement(
          'section',
          { 'data-custom': action, 'data-backend-kind': backendKind },
          title,
          createElement('button', { onClick: onClose }, 'close custom')
        )
      : null
});
moduleMock('../community/add-community-modal.tsx', {
  defaultExport: ({ open, onClose, onRefresh }: any) =>
    open
      ? createElement(
          'section',
          { 'data-community': true },
          createElement('button', { onClick: onClose }, 'close market'),
          createElement('button', { onClick: onRefresh }, 'refresh market')
        )
      : null
});

const dom = new JSDOM('<!doctype html><div id="root"></div>');
Object.defineProperties(globalThis, {
  window: { configurable: true, value: dom.window },
  document: { configurable: true, value: dom.window.document },
  navigator: { configurable: true, value: dom.window.navigator },
  IS_REACT_ACT_ENVIRONMENT: { configurable: true, value: true }
});
after(() => dom.window.close());
const { createRoot } = await import('react-dom/client');
const { default: BackendList } = await import('../index.tsx');

function button(label: string): HTMLButtonElement {
  const result = [...document.querySelectorAll('button')].find(
    (item) => item.textContent === label
  );
  assert.ok(result, `Missing button: ${label}`);
  return result;
}
const click = async (label: string) => {
  await act(async () => button(label).click());
};
async function mount(t: any) {
  saveScroll.mock.resetCalls();
  restoreScroll.mock.resetCalls();
  refresh.mock.resetCalls();
  changeQuery.mock.resetCalls();
  fetchData.mock.resetCalls();
  queryBackendsListMock.mock.resetCalls();
  const root = createRoot(document.getElementById('root')!);
  t.after(async () => {
    await act(async () => root.unmount());
  });
  await act(async () => root.render(createElement(BackendList)));
  return root;
}

for (const [locale, marketplace, addEngine, browse, routerTab, addRouter] of [
  [
    'en',
    'Marketplace',
    'Add Engine',
    'Browse Marketplace',
    'PD Routers',
    'Add PD Router'
  ],
  [
    'zh',
    '社区市场',
    '添加推理引擎',
    '浏览社区市场',
    'PD 路由器',
    '添加 PD 路由器'
  ]
] as const) {
  test(`${locale}: marketplace and add open their drawers in one click`, async (t) => {
    language = locale;
    isAdmin = true;
    await mount(t);
    assert.equal(button(marketplace).dataset.type, undefined);
    assert.equal(button(addEngine).dataset.type, 'primary');
    assert.ok(button(marketplace).querySelector('[data-icon="icon-public"]'));
    assert.equal(document.querySelector('[data-community]'), null);
    assert.equal(document.querySelector('[data-custom]'), null);

    await click(marketplace);
    assert.ok(document.querySelector('[data-community]'));
    assert.equal(document.querySelector('[data-custom]'), null);
    assert.equal(saveScroll.mock.callCount(), 1);
    await click('close market');
    assert.equal(restoreScroll.mock.callCount(), 1);

    await click(addEngine);
    assert.ok(document.querySelector('[data-custom="create"]'));
    assert.equal(
      document.querySelector('[data-custom]')!.getAttribute('data-backend-kind'),
      'engine'
    );
    assert.ok(
      document.querySelector('[data-custom]')!.textContent!.includes(addEngine)
    );
    assert.equal(document.querySelector('[data-community]'), null);
    assert.equal(saveScroll.mock.callCount(), 2);
    await click('close custom');
    assert.equal(restoreScroll.mock.callCount(), 2);

    assert.equal(emptyProps.buttonText, browse);
    assert.equal(emptyProps.buttonIcon.props.type, 'icon-public');
    assert.equal('backend_kind' in emptyProps.filters, false);
    await act(async () => emptyProps.onClick());
    assert.ok(document.querySelector('[data-community]'));
    await click('close market');

    // Switch to PD Routers tab: Marketplace hides, Add PD Router opens router mode
    await click(routerTab);
    assert.equal(changeQuery.mock.callCount(), 1);
    assert.deepEqual(changeQuery.mock.calls[0].arguments[0], {
      backend_kind: 'router',
      page: 1
    });
    assert.equal(
      [...document.querySelectorAll('[data-toolbar] button')].some(
        (item) => item.textContent === marketplace
      ),
      false
    );
    assert.equal(button(addRouter).dataset.type, 'primary');
    await click(addRouter);
    assert.equal(
      document.querySelector('[data-custom]')!.getAttribute('data-backend-kind'),
      'router'
    );
    assert.ok(
      document.querySelector('[data-custom]')!.textContent!.includes(addRouter)
    );
    await click('close custom');

    assert.equal(emptyProps.buttonText, addRouter);
    await act(async () => emptyProps.onClick());
    assert.equal(
      document.querySelector('[data-custom]')!.getAttribute('data-backend-kind'),
      'router'
    );
  });
}

test('tab switching passes backend_kind and group_router_families to queryBackendsList', async (t) => {
  language = 'en';
  isAdmin = true;
  await mount(t);
  assert.deepEqual(capturedTableFetchOptions.defaultQueryParams, {
    perPage: 24,
    backend_kind: 'engine'
  });

  await capturedTableFetchOptions.fetchAPI({ page: 1, backend_kind: 'engine' });
  assert.deepEqual(queryBackendsListMock.mock.calls[0].arguments[0], {
    page: 1,
    backend_kind: 'engine',
    group_router_families: false
  });

  await capturedTableFetchOptions.fetchAPI({ page: 1, backend_kind: 'router' });
  assert.deepEqual(queryBackendsListMock.mock.calls[1].arguments[0], {
    page: 1,
    backend_kind: 'router',
    group_router_families: true
  });

  await click('PD Routers');
  await click('Inference Engines');
  assert.deepEqual(
    changeQuery.mock.calls.map((c: any) => c.arguments[0]),
    [
      { backend_kind: 'router', page: 1 },
      { backend_kind: 'engine', page: 1 }
    ]
  );
});

test('source settings remain admin-only and both direct actions stay visible', async (t) => {
  language = 'en';
  isAdmin = false;
  const root = await mount(t);
  assert.deepEqual(
    [...document.querySelectorAll('[data-toolbar] button')].map(
      (item) => item.textContent
    ),
    ['Marketplace', 'Add Engine']
  );
  isAdmin = true;
  await act(async () => root.render(createElement(BackendList)));
  await click('sources');
  assert.equal(refresh.mock.callCount(), 1);
});

test('market refresh and close preserve the page query and scroll lifecycle', async (t) => {
  language = 'en';
  isAdmin = true;
  await mount(t);
  const filters = structuredClone(emptyProps.filters);
  await click('Marketplace');
  await click('refresh market');
  assert.equal(refresh.mock.callCount(), 1);
  await click('close market');
  assert.deepEqual(emptyProps.filters, filters);
  assert.equal(changeQuery.mock.callCount(), 0);
  assert.equal(fetchData.mock.callCount(), 0);
  assert.equal(saveScroll.mock.callCount(), 1);
  assert.equal(restoreScroll.mock.callCount(), 1);
});

test('toolbar allows wrapping while keeping the action group right-aligned', async (t) => {
  await mount(t);
  assert.equal(filterProps.styles.root.flexWrap, 'wrap');
  assert.equal(filterProps.styles.right.marginInlineStart, 'auto');
  assert.equal(filterProps.styles.right.flexShrink, 0);
});

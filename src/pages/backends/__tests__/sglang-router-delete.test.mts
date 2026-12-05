import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { after, mock, test } from 'node:test';
import { act, createElement, forwardRef } from 'react';

const empty = () => null;
const childrenOnly = ({ children }: any) => children;
let capturedOnSelect: ((item: any) => Promise<void>) | undefined;
const handleDeleteMock = mock.fn();
const queryBackendsListMock = mock.fn(async () => ({ items: [] }));

mock.module('@umijs/max', {
  namedExports: {
    useIntl: () => ({
      formatMessage: ({ id }: { id: string }) => id
    })
  }
});
mock.module('@ant-design/icons', {
  namedExports: { PlusOutlined: empty }
});
mock.module('antd', {
  namedExports: {
    App: { useApp: () => ({ message: { error: empty } }) },
    Button: ({ children, onClick }: any) =>
      createElement('button', { onClick }, children),
    Space: childrenOnly,
    Tabs: empty
  }
});
mock.module('@gpustack/core-ui', {
  namedExports: {
    IconFont: empty,
    useBodyScroll: () => ({
      saveScrollHeight: empty,
      restoreScrollHeight: empty
    }),
    DeleteModal: forwardRef(empty),
    InfiniteScrollerProvider: childrenOnly,
    FilterBar: empty,
    NoResult: empty
  }
});

const moduleMock = (path: string, exports: any) =>
  mock.module(new URL(path, import.meta.url).href, exports);

moduleMock('../../../hooks/use-table-fetch.ts', {
  defaultExport: () => ({
    dataSource: { dataList: [], loading: false, loadend: true },
    queryParams: { page: 1, perPage: 24 },
    modalRef: { current: null },
    handleQueryChange: empty,
    fetchData: empty,
    handleDelete: handleDeleteMock,
    handleSearch: empty,
    handleNameChange: empty
  })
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
moduleMock('../components/right-actions.tsx', { defaultExport: empty });
moduleMock('../components/backend-list.tsx', {
  defaultExport: ({ onSelect }: any) => {
    capturedOnSelect = onSelect;
    return null;
  }
});
moduleMock('../components/version-info-modal.tsx', { defaultExport: empty });
moduleMock('../components/add-modal.tsx', { defaultExport: empty });
moduleMock('../community/add-community-modal.tsx', { defaultExport: empty });

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/'
});
for (const key of ['window', 'document', 'HTMLElement', 'Node'] as const) {
  Object.defineProperty(globalThis, key, {
    value: dom.window[key],
    configurable: true,
    writable: true
  });
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const { createRoot } = await import('react-dom/client');
const { default: BackendList } = await import('../index.tsx');

const container = document.createElement('div');
document.body.appendChild(container);
const root = createRoot(container);

after(() => {
  act(() => root.unmount());
  dom.window.close();
});

test('BackendList deletes Org-scoped SGLang Router program rows directly and refuses global rows', async () => {
  act(() => {
    root.render(createElement(BackendList));
  });
  assert.ok(capturedOnSelect);

  const virtualCard: any = {
    id: null,
    backend_name: 'SGLang Router',
    backend_kind: 'router',
    is_built_in: true,
    backend_source: 'built_in',
    owner_principal_id: null,
    router_programs: [
      {
        id: 201,
        owner_principal_id: 9,
        backend_name: 'sgl-router',
        versions: []
      },
      {
        id: 12,
        owner_principal_id: null,
        backend_name: 'SGLang Model Gateway',
        versions: []
      }
    ]
  };

  handleDeleteMock.mock.resetCalls();
  queryBackendsListMock.mock.resetCalls();

  // Attempting to delete the global program does nothing
  await capturedOnSelect({
    action: 'delete',
    data: virtualCard,
    program: 'SGLang Model Gateway'
  });
  assert.equal(handleDeleteMock.mock.callCount(), 0);
  assert.equal(queryBackendsListMock.mock.callCount(), 0);

  // Deleting the Org-overridden program targets its Org row id directly
  await capturedOnSelect({
    action: 'delete',
    data: virtualCard,
    program: 'sgl-router'
  });
  assert.equal(queryBackendsListMock.mock.callCount(), 0);
  assert.equal(handleDeleteMock.mock.callCount(), 1);
  const [rowArg, optionsArg] = handleDeleteMock.mock.calls[0].arguments;
  assert.equal(rowArg.id, 201);
  assert.equal(rowArg.owner_principal_id, 9);
  assert.equal(rowArg.backend_name, 'sgl-router');
  assert.equal(rowArg.name, 'sgl-router');
  assert.deepEqual(optionsArg, { name: 'sgl-router' });

  // Card with Org overrides on both programs targets each program's Org row id
  const bothOverriddenCard: any = {
    ...virtualCard,
    router_programs: [
      {
        id: 201,
        owner_principal_id: 9,
        backend_name: 'sgl-router',
        versions: []
      },
      {
        id: 202,
        owner_principal_id: 9,
        backend_name: 'SGLang Model Gateway',
        versions: []
      }
    ]
  };
  handleDeleteMock.mock.resetCalls();
  await capturedOnSelect({
    action: 'delete',
    data: bothOverriddenCard,
    program: 'SGLang Model Gateway'
  });
  assert.equal(handleDeleteMock.mock.callCount(), 1);
  assert.equal(handleDeleteMock.mock.calls[0].arguments[0].id, 202);
  assert.equal(
    handleDeleteMock.mock.calls[0].arguments[0].backend_name,
    'SGLang Model Gateway'
  );
  assert.deepEqual(handleDeleteMock.mock.calls[0].arguments[1], {
    name: 'SGLang Model Gateway'
  });

  // Card with NO Org overrides never triggers handleDelete
  const globalOnlyCard: any = {
    ...virtualCard,
    router_programs: [
      {
        id: 11,
        owner_principal_id: null,
        backend_name: 'sgl-router',
        versions: []
      },
      {
        id: 12,
        owner_principal_id: null,
        backend_name: 'SGLang Model Gateway',
        versions: []
      }
    ]
  };
  handleDeleteMock.mock.resetCalls();
  await capturedOnSelect({
    action: 'delete',
    data: globalOnlyCard,
    program: 'sgl-router'
  });
  await capturedOnSelect({
    action: 'delete',
    data: globalOnlyCard,
    program: 'SGLang Model Gateway'
  });
  assert.equal(handleDeleteMock.mock.callCount(), 0);
});

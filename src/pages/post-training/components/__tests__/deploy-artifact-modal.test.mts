import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { after, mock, test, type TestContext } from 'node:test';
import { act, createElement } from 'react';
import type { TrainingDeploymentReadiness } from '../../config/types';

const dom = new JSDOM('<div id="root"></div>');
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  Element: dom.window.Element,
  HTMLElement: dom.window.HTMLElement,
  SVGElement: dom.window.SVGElement,
  ShadowRoot: dom.window.ShadowRoot,
  getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
  IS_REACT_ACT_ENVIRONMENT: true
});
dom.window.matchMedia = (media) => ({
  media,
  matches: false,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false
});
after(() => dom.window.close());

const ready: TrainingDeploymentReadiness = {
  deployable: true,
  reason: null,
  default_name: 'post-training-7-1',
  cluster_id: 8,
  cluster_name: 'Training cluster',
  base_model: '/mounted/models/base/snapshot-1',
  backend: 'vLLM'
};
const deployed = {
  model_id: 21,
  model_name: ready.default_name,
  route_name: `${ready.default_name}:trained`
};
let readiness = ready;
let submit = async () => deployed;
const request = mock.fn(async (_url: string, options: { method: string }) =>
  options.method === 'GET' ? readiness : submit()
);

mock.module('@umijs/max', {
  namedExports: {
    request,
    useIntl: () => ({ formatMessage: ({ id }: { id: string }) => id }),
    Link: ({ to, children }: any) => createElement('a', { href: to }, children)
  }
});
mock.module('@gpustack/core-ui', {
  namedExports: {
    FormDrawer: ({ title, children, footer }: any) =>
      createElement('section', { role: 'dialog' }, title, children, footer),
    ModalFooter: ({ onOk, okText, okBtnProps }: any) =>
      createElement('button', { onClick: onOk, ...okBtnProps }, okText),
    useAppUtils: () => ({ getRuleMessage: () => 'Name required' }),
    useSubmitLock: () => ({
      loading: false,
      guard: (callback: () => void) => callback(),
      run: async (callback: () => Promise<void>) => callback()
    })
  }
});

// Match the test runner's import condition to the tslib helpers ahooks uses.
const require = createRequire(import.meta.url);
const requireAhooks = createRequire(require.resolve('ahooks/package.json'));
const tslib = requireAhooks('tslib/tslib.js');
mock.module(requireAhooks.resolve('tslib'), {
  namedExports: tslib,
  defaultExport: tslib
});

const { createRoot } = await import('react-dom/client');
const { default: DeployArtifactModal } =
  await import('../deploy-artifact-modal');
const button = (label: string) =>
  [...document.querySelectorAll('button')].find(
    (element) => element.textContent === label
  )!;
const deploy = () => button('models.button.deploy');

const mount = async (t: TestContext) => {
  request.mock.resetCalls();
  const root = createRoot(document.getElementById('root')!);
  t.after(() => act(async () => root.unmount()));
  await act(async () =>
    root.render(createElement(DeployArtifactModal, { jobId: 7, onClose() {} }))
  );
};

test('a readiness blocker disables Deploy and displays the compatibility reason', async (t) => {
  readiness = {
    ...ready,
    deployable: false,
    reason:
      'The exact Hugging Face revision is unavailable on the shared mount.'
  };
  await mount(t);
  assert.match(document.body.textContent!, /exact Hugging Face revision/);
  assert.equal(deploy().disabled, true);
  await act(async () => deploy().click());
  assert.deepEqual(
    request.mock.calls.map(({ arguments: [, options] }) => options.method),
    ['GET']
  );
});

test('a ready artifact shows its fixed runtime and links the created deployment and child route', async (t) => {
  readiness = ready;
  submit = async () => deployed;
  await mount(t);
  assert.equal(
    (document.querySelector('#name') as HTMLInputElement).value,
    ready.default_name
  );
  for (const value of [ready.base_model, ready.cluster_name, ready.backend]) {
    assert.ok(document.body.textContent?.includes(value!));
  }
  const memory = document.querySelector(
    '#gpu_memory_utilization'
  ) as HTMLInputElement;
  assert.equal(memory.getAttribute('aria-valuemin'), '0.05');
  assert.equal(memory.getAttribute('aria-valuemax'), '0.95');
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      dom.window.HTMLInputElement.prototype,
      'value'
    )!.set!.call(memory, '0.35');
    memory.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });
  await act(async () => deploy().click());
  assert.equal(
    document.querySelector('a')?.getAttribute('href'),
    '/models/deployments/detail?id=21'
  );
  assert.equal(
    document.querySelector('code')?.textContent,
    deployed.route_name
  );
  assert.deepEqual(request.mock.calls[1].arguments[1], {
    method: 'POST',
    skipErrorHandler: true,
    data: { name: ready.default_name, gpu_memory_utilization: 0.35 }
  });
});

test('a create conflict displays the backend reason and keeps the form open', async (t) => {
  readiness = ready;
  submit = async () => {
    throw {
      isAxiosError: true,
      response: {
        status: 409,
        data: { message: 'The mounted adapter changed.' }
      }
    };
  };
  await mount(t);
  await act(async () => deploy().click());
  assert.match(document.body.textContent!, /The mounted adapter changed\./);
  assert.equal(deploy().disabled, false);
  assert.ok(document.querySelector('#name'));
});

import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { mock, test, type TestContext } from 'node:test';
import { act, createElement, useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PDResolvedPlan } from '../../apis/pd-deployments';
import type { PDPlanCommit } from '../../config/types';
import type { PDPlanReview } from '../pd-deployment-preview';

let legacy = false;
let recipeItems:
  | {
      mode: string;
      topology: 'pd' | 'epd';
      router: string;
      revisions: {
        revision: number;
        status: 'active' | 'archived';
        features: Record<string, unknown>;
        requires?: Record<string, string>;
      }[];
    }[]
  | undefined;
mock.module('antd-style', {
  namedExports: { createStyles: () => () => ({ styles: {} }) }
});
const pending: {
  signal: AbortSignal;
  data: unknown;
  resolve: (value: unknown) => void;
  reject: (error: unknown) => void;
}[] = [];
mock.module('@gpustack/core-ui', {
  namedExports: {
    LabelInfo: ({ label }: { label: string }) =>
      createElement('span', null, label),
    Select: ({
      value,
      onChange,
      options,
      disabled,
      'aria-label': label
    }: any) =>
      createElement(
        'select',
        {
          role: 'combobox',
          'aria-label': label,
          value,
          disabled,
          onChange: (event: any) =>
            onChange(
              options.find(
                (item: any) => String(item.value) === event.target.value
              )?.value
            )
        },
        options.map((item: any) =>
          createElement(
            'option',
            {
              key: item.value,
              value: item.value,
              disabled: item.disabled
            },
            item.label
          )
        )
      )
  }
});
mock.module('@umijs/max', {
  namedExports: {
    useIntl: () => ({
      formatMessage: (
        { id }: { id: string },
        values?: Record<string, unknown>
      ) =>
        values
          ? `${id}(${Object.entries(values)
              .map(([k, v]) => `${k}=${v}`)
              .join(',')})`
          : id
    }),
    request: (
      path: string,
      options: { signal: AbortSignal; data: unknown }
    ) => {
      if (path === '/pd-recipes') {
        if (legacy) return Promise.reject({ response: { status: 404 } });
        return Promise.resolve({
          items: recipeItems ?? [
            { mode, topology: 'pd', router: 'vLLM Router', revisions: [] },
            { mode, topology: 'epd', router: 'vLLM Router', revisions: [] }
          ],
          facets: {}
        });
      }
      return new Promise((resolve, reject) =>
        pending.push({
          signal: options.signal,
          data: options.data,
          resolve,
          reject
        })
      );
    }
  }
});

const dom = new JSDOM('<div id="root"></div>');
Object.defineProperties(globalThis, {
  window: { configurable: true, value: dom.window },
  document: { configurable: true, value: dom.window.document },
  navigator: { configurable: true, value: dom.window.navigator },
  getComputedStyle: { configurable: true, value: dom.window.getComputedStyle },
  HTMLElement: { configurable: true, value: dom.window.HTMLElement },
  Element: { configurable: true, value: dom.window.Element },
  SVGElement: { configurable: true, value: dom.window.SVGElement },
  ShadowRoot: { configurable: true, value: dom.window.ShadowRoot },
  IS_REACT_ACT_ENVIRONMENT: { configurable: true, value: true }
});
dom.window.matchMedia = (media) => ({
  matches: false,
  media,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false
});

const { Form } = await import('antd');
const { pdPreviewTokenExpired } =
  await import('../../utils/pd-write-intent.ts');
const { default: PDDeploymentPreview } =
  await import('../pd-deployment-preview.tsx');

for (const path of [
  '../gather-locality.tsx',
  '../roles/role-form.tsx',
  '../roles/router-form.tsx'
]) {
  mock.module(path, { defaultExport: () => null });
}
mock.module('../roles/kv-conductor-form.tsx', {
  defaultExport: ({ index }: { index: number }) =>
    createElement(
      Form.Item,
      { name: ['roles', index, 'worker_selector', 'zone'] },
      createElement('input', { 'aria-label': 'Conductor worker label' })
    )
});
const { default: Roles } = await import('../roles/index.tsx');

const container = document.getElementById('root')!;
const mode = 'vllm-nixl';
const commitContext = {
  expected_saved_revision: null,
  expected_running_revision: null,
  expected_target_revision: null
};

const waitForPreview = (context: TestContext, ms = 250) =>
  act(async () => context.mock.timers.tick(ms));

const compatible = (token: string) => ({
  status: 'satisfied',
  plan: { mode, topology: 'pd', recipe_revision: 1, roles: {} },
  candidates: [],
  reasons: [],
  preview_token: token,
  commit_context: commitContext
});

test('preview expiry tolerates a partial commit and checks signed-token prefixes', () => {
  const past = Math.floor(Date.now() / 1000) - 1;
  const future = past + 3600;
  assert.equal(pdPreviewTokenExpired(), false);
  assert.equal(pdPreviewTokenExpired(commitContext as PDPlanCommit), false);
  assert.equal(
    pdPreviewTokenExpired({ ...commitContext, preview_token: `${past}.sig` }),
    true
  );
  assert.equal(
    pdPreviewTokenExpired({ ...commitContext, preview_token: `${future}.sig` }),
    false
  );
});

async function mount(
  expectedSavedRevision?: number,
  evaluationContainer?: HTMLElement | null,
  deferInitialPreview?: boolean
) {
  const root = createRoot(container);
  const planUpdate = mock.fn();
  const catalogUpdate = mock.fn();
  const saveReviewRef: { current: PDPlanReview | null } = { current: null };
  const topologyChange = mock.fn((topology: string) => ({
    topology,
    roles: form.getFieldValue('roles').map(({ name }: { name: string }) => name)
  }));
  let form: any;
  function Fixture() {
    return createElement(
      Form,
      {
        ref: (instance: any) => {
          form = instance;
        },
        initialValues: {
          name: 'test-model',
          backend: 'vLLM',
          cluster_id: 1,
          source: 'local_path',
          local_path: '/models/text',
          disaggregation: { mode },
          roles: [{ name: 'prefill' }, { name: 'decode' }, { name: 'router' }]
        }
      },
      createElement(PDDeploymentPreview, {
        buildDraft: () => ({
          deployment: form?.getFieldsValue(true) ?? {
            cluster_id: 1,
            disaggregation: { mode }
          }
        }),
        deferInitialPreview,
        evaluationContainer,
        onPlanChange: planUpdate,
        onRouterFamiliesChange: catalogUpdate,
        expectedSavedRevision,
        saveReviewRef,
        onTopologyChange: topologyChange
      })
    );
  }
  await act(async () => root.render(createElement(Fixture)));
  return {
    form,
    planUpdate,
    saveReviewRef,
    topologyChange,
    unmount: () => act(async () => root.unmount())
  };
}

test('Save cannot use a compatible result for inputs edited during preflight', async () => {
  const { form, planUpdate, saveReviewRef, unmount } = await mount();
  try {
    let saveReview: ReturnType<PDPlanReview['reviewForSave']> | undefined;
    await act(async () => {
      saveReview = saveReviewRef.current!.reviewForSave();
    });
    const first = pending[0];
    assert.equal(first.signal.aborted, false);
    await act(async () => form.setFieldValue('backend_version', '0.30.0'));
    assert.equal(first.signal.aborted, true);
    await act(async () =>
      first.resolve({
        status: 'satisfied',
        plan: { mode, topology: 'pd', recipe_revision: 1, roles: {} },
        reasons: [{ code: 'old', message: 'stale result' }],
        candidates: [],
        preview_token: 'stale-token',
        commit_context: {
          expected_saved_revision: null,
          expected_running_revision: null,
          expected_target_revision: null
        }
      })
    );
    assert.deepEqual(await saveReview, { handled: true });
    assert.doesNotMatch(container.textContent!, /stale result/);
    assert.equal(form.getFieldValue('backend_version'), '0.30.0');
    assert.equal(planUpdate.mock.calls.at(-1)?.arguments[0], undefined);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('automatic preview coalesces fast edits and ignores a late stale response', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  try {
    await waitForPreview(context);
    const initial = pending[0];
    assert.ok(initial);
    assert.doesNotMatch(container.textContent!, /preview\.checkAgain/);

    await act(async () => form.setFieldValue('cluster_id', 2));
    assert.equal(initial.signal.aborted, true);
    await waitForPreview(context, 150);
    await act(async () => {
      form.setFieldValue('backend_version', '0.33.0');
      form.setFieldValue(['roles', 2, 'backend'], 'vLLM Router');
      form.setFieldValue(['roles', 2, 'backend_version'], '0.1.17');
    });
    await waitForPreview(context, 249);
    assert.equal(pending.length, 1);

    await waitForPreview(context, 1);
    assert.equal(pending.length, 2);
    const latest = pending[1];
    const { deployment } = latest.data as any;
    assert.equal(deployment.cluster_id, 2);
    assert.equal(deployment.backend_version, '0.33.0');
    assert.equal(deployment.roles[2].backend_version, '0.1.17');
    await act(async () => latest.resolve(compatible('latest-token')));
    assert.equal(
      container.querySelector('[role="status"]')?.getAttribute('data-status'),
      'success'
    );
    await act(async () =>
      initial.resolve({
        status: 'mismatch',
        reasons: [{ code: 'old', message: 'stale result' }],
        candidates: []
      })
    );
    assert.equal(
      container.querySelector('[role="status"]')?.getAttribute('data-status'),
      'success'
    );
    assert.doesNotMatch(
      container.textContent!,
      /stale result|preview\.checkAgain/
    );
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('automatic preview waits until the selected model source is complete', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  try {
    await act(async () => form.setFieldValue('local_path', ' '));
    await waitForPreview(context);
    assert.equal(pending.length, 0);
    await act(async () => form.setFieldValue('local_path', '/models/image'));
    await waitForPreview(context);
    assert.equal(pending.length, 1);
    assert.equal(
      (pending[0].data as any).deployment.local_path,
      '/models/image'
    );
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Save shares the automatic check already running for the current draft', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { saveReviewRef, unmount } = await mount();
  try {
    await waitForPreview(context);
    assert.equal(pending.length, 1);
    let saving!: ReturnType<PDPlanReview['reviewForSave']>;
    await act(async () => {
      saving = saveReviewRef.current!.reviewForSave();
    });
    assert.equal(pending.length, 1);
    assert.equal(pending[0].signal.aborted, false);
    await act(async () => pending[0].resolve(compatible('shared-token')));
    assert.deepEqual(await saving, {
      handled: true,
      commit: { ...commitContext, preview_token: 'shared-token' }
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Save renews an expired compatibility token for the current draft', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { saveReviewRef, unmount } = await mount();
  try {
    await waitForPreview(context);
    await act(async () => pending[0].resolve(compatible('1.expired-token')));
    let saving!: ReturnType<PDPlanReview['reviewForSave']>;
    await act(async () => {
      saving = saveReviewRef.current!.reviewForSave();
    });
    assert.equal(pending.length, 2);
    await act(async () => pending[1].resolve(compatible('renewed-token')));
    assert.deepEqual(await saving, {
      handled: true,
      commit: { ...commitContext, preview_token: 'renewed-token' }
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('edit Save refreshes running and target revisions without changing the saved head', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { saveReviewRef, unmount } = await mount(4);
  try {
    await waitForPreview(context);
    await act(async () =>
      pending[0].resolve({
        ...compatible('starting-token'),
        commit_context: {
          ...commitContext,
          expected_saved_revision: 4,
          expected_target_revision: 4
        }
      })
    );
    let saving!: ReturnType<PDPlanReview['reviewForSave']>;
    await act(async () => {
      saving = saveReviewRef.current!.reviewForSave();
    });
    assert.equal(pending.length, 2);
    const running = {
      ...commitContext,
      expected_saved_revision: 4,
      expected_running_revision: 4
    };
    await act(async () =>
      pending[1].resolve({
        ...compatible('running-token'),
        commit_context: running
      })
    );
    assert.deepEqual(await saving, {
      handled: true,
      commit: { ...running, preview_token: 'running-token' }
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('edit Save refuses a preview for a newer saved deployment revision', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { saveReviewRef, unmount } = await mount(4);
  try {
    let saving!: ReturnType<PDPlanReview['reviewForSave']>;
    await act(async () => {
      saving = saveReviewRef.current!.reviewForSave();
    });
    await act(async () =>
      pending[0].resolve({
        ...compatible('concurrent-token'),
        commit_context: { ...commitContext, expected_saved_revision: 5 }
      })
    );
    assert.deepEqual(await saving, { handled: true });
    assert.match(container.textContent!, /preview\.savedRevisionChanged/);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

for (const warningChanged of [false, true]) {
  test(`edit Save commits with ${warningChanged ? 'changed' : 'unchanged'} warnings`, async (context) => {
    context.mock.timers.enable({ apis: ['setTimeout'] });
    const { saveReviewRef, unmount } = await mount(4);
    const starting = {
      ...compatible('starting-confirmed'),
      status: 'needs_confirmation',
      can_commit: true,
      reasons: [
        {
          code: 'connector_dependency_unconfirmed',
          message: 'Check dependency'
        }
      ],
      commit_context: {
        ...commitContext,
        expected_saved_revision: 4,
        expected_target_revision: 4
      }
    };
    try {
      await waitForPreview(context);
      await act(async () => pending[0].resolve(starting));
      let saving!: ReturnType<PDPlanReview['reviewForSave']>;
      await act(async () => {
        saving = saveReviewRef.current!.reviewForSave();
      });
      const running = {
        ...commitContext,
        expected_saved_revision: 4,
        expected_running_revision: 4
      };
      await act(async () =>
        pending[1].resolve({
          ...starting,
          reasons: warningChanged
            ? [
                {
                  code: 'router_declared_version_mismatch',
                  message: 'New warning'
                }
              ]
            : starting.reasons,
          commit_context: running,
          preview_token: 'refreshed-confirmed'
        })
      );
      const decision = await saving;
      assert.deepEqual(decision.commit, {
        ...running,
        preview_token: 'refreshed-confirmed'
      });
      assert.equal(
        decision.warning,
        warningChanged ? 'New warning' : undefined
      );
      if (warningChanged) assert.match(container.textContent!, /New warning/);
      assert.equal(document.querySelector('[role="dialog"]'), null);
    } finally {
      await unmount();
      pending.length = 0;
    }
  });
}

test('Retry is shown only after a compatibility request fails', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { unmount } = await mount();
  const retry = () =>
    [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'common.button.retry'
    );
  try {
    assert.equal(retry(), undefined);
    await waitForPreview(context);
    await act(async () =>
      pending[0].reject(new Error('connection interrupted'))
    );
    assert.ok(retry());
    await act(async () => retry()!.click());
    assert.equal(pending.length, 2);
    await act(async () => pending[1].resolve(compatible('retry-token')));
    assert.equal(
      container.querySelector('[role="status"]')?.getAttribute('data-status'),
      'success'
    );
    assert.equal(retry(), undefined);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Recipe Revision dropdown is omitted from the PD form while topology and KV routing remain', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  try {
    await waitForPreview(context);
    await act(async () => pending[0].resolve(compatible('layout-token')));
    assert.equal(
      container.querySelector('[aria-label$=".preview.revision"]'),
      null
    );
    const controls = Array.from(
      container.querySelectorAll(
        '[aria-label$=".preview.topology"], [aria-label$=".preview.kvEvents"]'
      ),
      (item) => item.getAttribute('aria-label')?.split('.').at(-1)
    );
    assert.deepEqual(controls, ['topology', 'kvEvents']);
    assert.equal(
      form.getFieldValue(['disaggregation', 'recipe_revision']),
      undefined
    );
    assert.doesNotMatch(container.textContent || '', /pd\.recipeRevision/);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Configuration Evaluation renders into evaluationContainer instead of the form body', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const footerSlot = document.createElement('div');
  document.body.appendChild(footerSlot);
  const { unmount } = await mount(undefined, footerSlot);
  try {
    await waitForPreview(context);
    assert.match(footerSlot.textContent || '', /preview\.checking/);
    assert.doesNotMatch(container.textContent || '', /preview\.checking/);
    await act(async () => pending[0].resolve(compatible('portal-token')));
    assert.match(footerSlot.textContent || '', /preview\.title/);
    assert.equal(
      footerSlot.querySelector('[role="status"]')?.getAttribute('data-status'),
      'success'
    );
    assert.doesNotMatch(footerSlot.textContent || '', /pd\.recipeRevision/);
    assert.doesNotMatch(container.textContent || '', /preview\.title/);
    const detailButton = [...footerSlot.querySelectorAll('button')].find(
      (button) => button.textContent?.includes('common.button.detail')
    )!;
    assert.ok(detailButton);
    await act(async () => detailButton.click());
    const detail = document.querySelector('[role="dialog"]')!;
    assert.match(detail.textContent || '', /preview\.revision/);
    const closeCard = footerSlot.querySelector(
      'button[aria-label="common.button.close"]'
    ) as HTMLButtonElement | null;
    assert.ok(closeCard);
    await act(async () => closeCard!.click());
    assert.equal(footerSlot.querySelector('[role="status"]'), null);
  } finally {
    await unmount();
    footerSlot.remove();
    pending.length = 0;
  }
});

test('a negative image-input detection leaves E/P/D and Encoder selected', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, topologyChange, unmount } = await mount();
  const topology = () =>
    container.querySelector<HTMLSelectElement>(
      '[aria-label$=".preview.topology"]'
    )!;
  try {
    const control = topology();
    assert.equal(
      control.querySelector<HTMLOptionElement>('[value="epd"]')!.disabled,
      false
    );
    await act(async () => {
      control.value = 'epd';
      control.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    assert.equal(form.getFieldValue(['disaggregation', 'topology']), 'epd');
    assert.deepEqual(topologyChange.mock.calls[0]?.result, {
      topology: 'epd',
      roles: ['prefill', 'decode', 'router', 'encoder']
    });
    await waitForPreview(context);
    assert.equal(
      (pending[0].data as any).deployment.disaggregation.topology,
      'epd'
    );
    await act(async () =>
      pending[0].resolve({
        status: 'satisfied',
        plan: { mode, topology: 'epd', recipe_revision: 1, roles: {} },
        candidates: [],
        reasons: [
          {
            code: 'image_input_unsupported',
            message: 'Image detection warning'
          }
        ]
      })
    );
    assert.equal(form.getFieldValue(['disaggregation', 'topology']), 'epd');
    assert.equal(
      topology().querySelector<HTMLOptionElement>('[value="epd"]')!.disabled,
      false
    );
    await act(async () => {
      const control = topology();
      control.value = 'pd';
      control.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    assert.deepEqual(topologyChange.mock.calls[1]?.result, {
      topology: 'pd',
      roles: ['prefill', 'decode', 'router']
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('a transport without a published E/P/D recipe still disables the option', async () => {
  const { form, unmount } = await mount();
  try {
    await act(async () =>
      form.setFieldValue('disaggregation', { mode: 'vllm-mooncake' })
    );
    const epd = container.querySelector<HTMLOptionElement>(
      '[aria-label$=".preview.topology"] [value="epd"]'
    )!;
    assert.equal(epd.disabled, true);
  } finally {
    await unmount();
  }
});

test('KV event preview reports Router versions and Conductor presence without exposing recipe revisions', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  const toggle = container.querySelector<HTMLButtonElement>(
    '[aria-label$=".preview.kvEvents"]'
  )!;
  const response = (version: string, conductor = false) => ({
    status: 'satisfied',
    plan: {
      mode,
      topology: 'pd',
      recipe_revision: version === '0.1.15' ? 1 : 2,
      roles: {
        router: {
          backend: 'vLLM Router',
          backend_version: version,
          image_name:
            version === '0.1.15' ? 'example/runner:1' : 'example/router:1',
          image_source: version === '0.1.15' ? 'engine' : 'recipe'
        },
        ...(conductor ? { kv_conductor: {} } : {})
      }
    },
    reasons: [],
    candidates: [
      {
        router: 'vLLM Router',
        recipe_revision: 1,
        status: 'mismatch',
        role_versions: {},
        reasons: [
          {
            code: 'feature_unavailable',
            message: 'Older revision is unavailable.'
          }
        ]
      }
    ]
  });
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
  const action = (name: string) =>
    [...dialog().querySelectorAll('button')].find((button) =>
      button.textContent?.replace(/\s/g, '').includes(name)
    )!;
  try {
    await act(async () => toggle.click());
    await act(async () => {
      pending[0].resolve(response('0.1.15'));
      pending[1].resolve(response('0.1.17'));
    });
    assert.match(
      dialog().textContent!,
      /0\.1\.15 · .*runnerImage → .*0\.1\.17 · .*standaloneImage/
    );
    assert.doesNotMatch(dialog().textContent!, /Older revision is unavailable/);
    assert.doesNotMatch(dialog().textContent!, /pd\.recipeRevision/);
    assert.match(
      dialog().textContent!,
      /preview\.conductorAbsent → .*preview\.conductorAbsent/
    );
    await act(async () => action('Cancel').click());
    assert.equal(form.getFieldValue(['disaggregation', 'features']), undefined);

    const calls = pending.length;
    await act(async () => toggle.click());
    await act(async () => pending[calls].resolve(response('0.1.17', true)));
    assert.match(
      dialog().textContent!,
      /preview\.conductorAbsent → .*preview\.conductorIncluded/
    );
    await act(async () => action('OK').click());
    assert.deepEqual(form.getFieldValue(['disaggregation', 'features']), [
      'kv_event_routing'
    ]);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Save commits directly for mismatch with can_commit true and fallback plan, while blocking plan null', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, saveReviewRef, unmount } = await mount();
  try {
    await waitForPreview(context);
    await act(async () =>
      pending[0].resolve({
        status: 'mismatch',
        can_commit: true,
        plan: { mode, topology: 'pd', recipe_revision: 2, roles: {} },
        candidates: [],
        reasons: [
          {
            code: 'version_mismatch',
            role: 'prefill',
            message: 'Engine version conflicts with router.'
          }
        ],
        preview_token: 'fallback-token',
        commit_context: commitContext
      })
    );
    assert.equal(
      container.querySelector('[role="status"]')?.getAttribute('data-status'),
      'warning'
    );
    assert.match(
      container.textContent!,
      /Engine version conflicts with router\./
    );
    const allowed = await saveReviewRef.current!.reviewForSave();
    assert.deepEqual(allowed.commit, {
      ...commitContext,
      preview_token: 'fallback-token'
    });

    await act(async () => form.setFieldValue('backend_version', '0.1.0'));
    await waitForPreview(context);
    await act(async () =>
      pending[1].resolve({
        status: 'mismatch',
        can_commit: false,
        plan: null,
        candidates: [],
        reasons: [
          {
            code: 'missing_image',
            role: 'prefill',
            message: 'No runnable image found.'
          }
        ]
      })
    );
    assert.equal(
      container.querySelector('[role="status"]')?.getAttribute('data-status'),
      'error'
    );
    assert.match(container.textContent!, /No runnable image found\./);
    const blocked = await saveReviewRef.current!.reviewForSave();
    assert.equal(blocked.commit, undefined);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('changing topology selects its first role without keeping a shared tab', async () => {
  const root = createRoot(container);
  const pd = ['prefill', 'decode', 'router'].map((name) => ({ name }));
  const epd = [...pd, { name: 'encoder' }];
  const role = (name: string) =>
    [
      ...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')
    ].find((input) =>
      input.closest('label')?.textContent?.includes(`models.form.roles.${name}`)
    )!;

  let form: ReturnType<typeof Form.useForm>[0];
  function RoleTabs() {
    [form] = Form.useForm();
    return createElement(
      Form,
      { form, initialValues: { roles: pd } },
      createElement(Roles, { enabled: true, modeName: mode })
    );
  }
  try {
    await act(async () => root.render(createElement(RoleTabs)));
    assert.equal(role('prefill').checked, true);
    await act(async () => role('decode').click());
    assert.equal(role('decode').checked, true);
    await act(async () => form.setFieldValue('roles', epd));
    assert.equal(role('encoder').checked, true);
    await act(async () => role('router').click());
    assert.equal(role('router').checked, true);
    await act(async () => form.setFieldValue('roles', pd));
    assert.equal(role('prefill').checked, true);
  } finally {
    await act(async () => root.unmount());
  }
});

test('Motor KV Events keep the editable Conductor draft across preview failure and remove it on disable', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const root = createRoot(container);
  const roleNames = ['prefill', 'decode', 'router'];
  const transport = 'vllm-ascend-mooncake';
  const router = {
    backend: 'MindIE-Motor Coordinator',
    backend_version: '3.3.0'
  };
  const conductor = {
    backend: 'KV Conductor',
    backend_version: '0.1.0',
    image_name: 'example/mindie-motor:3.3.0'
  };
  const response = (features: string[]) => ({
    status: 'satisfied',
    plan: {
      mode: transport,
      topology: 'pd',
      router: 'MindIE-Motor',
      recipe_revision: 1,
      features,
      roles: {
        router,
        ...(features.length ? { 'kv-conductor': conductor } : {})
      }
    },
    reasons: [],
    candidates: []
  });
  const noop = () => {};
  let form: ReturnType<typeof Form.useForm>[0];
  function MotorDeploymentForm() {
    [form] = Form.useForm();
    const [previewPlan, setPreviewPlan] = useState<PDResolvedPlan>();
    return createElement(
      Form,
      {
        form,
        initialValues: {
          name: 'test-model',
          backend: 'vLLM',
          cluster_id: 1,
          source: 'local_path',
          local_path: '/models/text',
          disaggregation: { mode: transport },
          roles: roleNames.map((name) => ({ name }))
        }
      },
      createElement(Roles, {
        enabled: true,
        modeName: transport,
        previewPlan,
        pdBody: createElement(PDDeploymentPreview, {
          buildDraft: () => ({ deployment: form.getFieldsValue(true) }),
          onPlanChange: setPreviewPlan,
          onRouterFamiliesChange: noop
        })
      })
    );
  }
  const conductorTab = () =>
    [
      ...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')
    ].find((radio) =>
      radio
        .closest('label')
        ?.textContent?.includes('models.form.roles.kvConductor')
    );
  const toggle = () =>
    container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    )!;
  const confirm = () =>
    [
      ...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')
    ].find((button) => button.textContent?.replace(/\s/g, '') === 'OK')!;
  try {
    await act(async () => root.render(createElement(MotorDeploymentForm)));
    await waitForPreview(context);
    await act(async () => pending[0].resolve(response([])));
    assert.equal(conductorTab(), undefined);

    await act(async () => toggle().click());
    await act(async () =>
      pending.at(-1)!.resolve(response(['kv_event_routing']))
    );
    assert.equal(conductorTab(), undefined);
    await act(async () => confirm().click());
    assert.ok(conductorTab());
    await act(async () => conductorTab()!.click());
    const worker = () =>
      container.querySelector<HTMLInputElement>(
        'input[aria-label="Conductor worker label"]'
      );
    assert.ok(worker());
    await act(async () =>
      form.setFieldValue(['roles', 3, 'worker_selector', 'zone'], 'rack-a')
    );
    await waitForPreview(context);
    const edited = pending.at(-1)!;
    assert.deepEqual(
      (
        edited.data as {
          deployment: { roles: { name: string; worker_selector?: object }[] };
        }
      ).deployment.roles.find(({ name }) => name === 'kv-conductor')
        ?.worker_selector,
      { zone: 'rack-a' }
    );
    await act(async () =>
      edited.reject(new Error('temporary preview failure'))
    );
    assert.ok(conductorTab());
    assert.equal(worker()?.value, 'rack-a');

    await act(async () => toggle().click());
    assert.equal(conductorTab(), undefined);
    await waitForPreview(context);
    const request = pending.at(-1)!;
    assert.deepEqual(
      (
        request.data as { deployment: { roles: { name: string }[] } }
      ).deployment.roles.map(({ name }) => name),
      roleNames
    );
    await act(async () => request.resolve(response([])));
    assert.equal(conductorTab(), undefined);
    assert.equal(worker(), null);
  } finally {
    await act(async () => root.unmount());
    pending.length = 0;
  }
});

test('a v1 server skips v2 topology and feature controls', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  legacy = true;
  const { form, unmount } = await mount();
  try {
    assert.equal(
      container.querySelector('[aria-label$=".preview.topology"]'),
      null
    );
    assert.equal(
      container.querySelector('[aria-label$=".preview.kvEvents"]'),
      null
    );
    assert.deepEqual(form.getFieldValue('disaggregation'), { mode });
    await waitForPreview(context);
    assert.equal(pending.length, 0);
  } finally {
    await unmount();
    legacy = false;
  }
});

test('the result keeps scoped related tests in details until opened', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  const response = {
    status: 'satisfied',
    plan: {
      mode,
      topology: 'pd',
      recipe_revision: 2,
      roles: { router: { command_source: 'recipe' } },
      mode_spec: {
        kv_lease: { connector: 'nixl' },
        router: { membership_update: 'dynamic' }
      }
    },
    candidates: [],
    reasons: []
  };
  try {
    await waitForPreview(context);
    await act(async () => pending[0].resolve(response));
    assert.doesNotMatch(container.textContent || '', /preview\.relatedTests/);
    const firstDetailButton = [...container.querySelectorAll('button')].find(
      (button) => button.textContent?.includes('common.button.detail')
    )!;
    await act(async () => firstDetailButton.click());
    const initialDetails = document.querySelector('[role="dialog"]')!;
    const connector = [...initialDetails.querySelectorAll('dt')].find((term) =>
      term.textContent?.endsWith('.preview.recipeConnector')
    );
    assert.equal(connector?.nextElementSibling?.textContent, 'nixl');
    assert.match(initialDetails.textContent!, /preview\.source\.recipe/);
    assert.match(initialDetails.textContent!, /preview\.membership\.dynamic/);
    assert.doesNotMatch(
      initialDetails.textContent!,
      /preview\.noRelatedTests|preview\.relatedTests/
    );

    await act(async () => form.setFieldValue('backend_version', '0.32.0'));
    await waitForPreview(context);
    await act(async () =>
      pending[1].resolve({
        ...response,
        related_verifications: [
          {
            recipe_revision: 2,
            platform: 'linux/amd64',
            model: 'Qwen3 fixture',
            results: ['Gateway inference passed in the recorded test.']
          },
          {
            recipe_revision: null,
            platform: 'linux/arm64',
            model: 'Hybrid fixture',
            outcome: 'failed',
            results: ['KV transfer failed in the recorded test.']
          }
        ]
      })
    );
    assert.doesNotMatch(
      container.textContent || '',
      /preview\.relatedTests|Qwen3 fixture/
    );
    const detailButton = [...container.querySelectorAll('button')].find(
      (button) => button.textContent?.includes('common.button.detail')
    )!;
    await act(async () => detailButton.click());
    const detail = document.querySelector('[role="dialog"]')!;
    assert.match(detail.textContent || '', /preview\.relatedTests/);
    assert.doesNotMatch(detail.textContent || '', /preview\.noRelatedTests/);
    assert.match(detail.textContent || '', /pd\.recipeRevision/);
    assert.match(detail.textContent || '', /linux\/amd64/);
    assert.match(detail.textContent || '', /Qwen3 fixture/);
    assert.match(
      detail.textContent || '',
      /Gateway inference passed in the recorded test\./
    );
    const failedTest = [...detail.querySelectorAll('li')].find(
      (result) =>
        result.textContent === 'KV transfer failed in the recorded test.'
    );
    assert.match(
      failedTest?.parentElement?.parentElement?.textContent || '',
      /preview\.relatedTestFailed/
    );
    assert.doesNotMatch(
      failedTest?.parentElement?.parentElement?.textContent || '',
      /pd\.recipeRevision/
    );
    assert.equal(
      detail.textContent?.match(/preview\.relatedTestFailed/g)?.length,
      1
    );
    await act(async () => form.setFieldValue('backend_version', '0.30.0'));
    assert.equal(document.querySelector('[role="dialog"]'), null);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Save commits a preview with displayed warnings without a Confirm plan button', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, saveReviewRef, unmount } = await mount();
  const expected = {
    expected_saved_revision: null,
    expected_running_revision: null,
    expected_target_revision: null
  };
  const confirm = () =>
    [...container.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('.preview.confirmPlan')
    );
  try {
    await waitForPreview(context);
    const result = {
      plan: { mode, topology: 'pd', recipe_revision: 1, roles: {} },
      candidates: [],
      reasons: [],
      preview_token: 'fixture-token',
      commit_context: expected
    };
    await act(async () =>
      pending[0].resolve({ ...result, status: 'needs_confirmation' })
    );
    assert.equal(confirm(), undefined);
    assert.equal(
      (await saveReviewRef.current!.reviewForSave()).commit,
      undefined
    );

    await act(async () => form.setFieldValue('backend_version', '0.32.0'));
    await waitForPreview(context);
    await act(async () =>
      pending[1].resolve({
        ...result,
        status: 'needs_confirmation',
        can_commit: true,
        reasons: [
          {
            code: 'connector_dependency_unconfirmed',
            message: 'Confirm that the image provides the NIXL package.'
          }
        ]
      })
    );
    assert.equal(confirm(), undefined);
    assert.deepEqual((await saveReviewRef.current!.reviewForSave()).commit, {
      ...expected,
      preview_token: 'fixture-token'
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('Save commits on the first click when preview discovers a verification warning', async () => {
  const { saveReviewRef, unmount } = await mount();
  try {
    let saving!: ReturnType<PDPlanReview['reviewForSave']>;
    await act(async () => {
      saving = saveReviewRef.current!.reviewForSave();
    });
    await act(async () =>
      pending[0].resolve({
        ...compatible('warning-token'),
        status: 'needs_confirmation',
        can_commit: true,
        reasons: [
          { code: 'image_digest_unconfirmed', message: 'Check image digest' }
        ]
      })
    );
    assert.deepEqual((await saving).commit, {
      ...commitContext,
      preview_token: 'warning-token'
    });
    assert.doesNotMatch(container.textContent!, /Check image digest/);
    assert.equal(document.querySelector('[role="dialog"]'), null);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

for (const code of ['image_input_unconfirmed', 'image_input_unsupported']) {
  test(`Save retains image-input advisory ${code} without demanding confirmation`, async (context) => {
    context.mock.timers.enable({ apis: ['setTimeout'] });
    const { form, saveReviewRef, unmount } = await mount();
    try {
      await act(async () =>
        form.setFieldValue('disaggregation', { mode, topology: 'epd' })
      );
      await waitForPreview(context);
      await act(async () =>
        pending[0].resolve({
          status: 'satisfied',
          plan: { mode, topology: 'epd', recipe_revision: 1, roles: {} },
          candidates: [],
          reasons: [{ code, message: 'Confirm image input.' }],
          preview_token: 'fixture-advisory-token',
          commit_context: {
            expected_saved_revision: null,
            expected_running_revision: null,
            expected_target_revision: null
          }
        })
      );
      assert.match(
        container.textContent || '',
        code === 'image_input_unsupported'
          ? /preview\.epdImageUnsupported/
          : /Confirm image input/
      );
      const confirm = [...container.querySelectorAll('button')].find((button) =>
        button.textContent?.includes('.preview.confirmImagePlan')
      );
      assert.equal(confirm, undefined);
      assert.deepEqual((await saveReviewRef.current!.reviewForSave()).commit, {
        ...commitContext,
        preview_token: 'fixture-advisory-token'
      });
    } finally {
      await unmount();
      pending.length = 0;
    }
  });
}

test('KV event preview attributes a Prefill capability failure to the configuration', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  const toggle = container.querySelector<HTMLButtonElement>(
    '[aria-label$=".preview.kvEvents"]'
  )!;
  try {
    await act(async () => toggle.click());
    await act(async () => {
      pending[0].resolve({ status: 'satisfied', candidates: [], reasons: [] });
      pending[1].resolve({
        status: 'mismatch',
        reasons: [
          {
            code: 'feature_capability_unavailable',
            role: 'prefill',
            setting: 'kv_event_routing',
            message: 'Prefill image cannot publish and expose KV events.'
          }
        ],
        candidates: []
      });
    });
    const dialog = document.querySelector('[role="dialog"]')!;
    assert.match(dialog.textContent!, /preview\.mismatch/);
    assert.match(dialog.textContent!, /preview\.kvEventsPrefillRequired/);
    assert.doesNotMatch(dialog.textContent!, /routerUnavailable/);
    const ok = [...dialog.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'OK'
    );
    assert.equal(ok?.disabled, true);
    assert.equal(form.getFieldValue(['disaggregation', 'features']), undefined);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('KV event preview explains that the selected E/P/D recipe lacks the feature', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  try {
    await act(async () =>
      form.setFieldValue('disaggregation', {
        mode,
        topology: 'epd',
        recipe_revision: 1
      })
    );
    const toggle = container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    )!;
    await act(async () => toggle.click());
    await act(async () => {
      pending[0].resolve({ status: 'satisfied', candidates: [], reasons: [] });
      pending[1].resolve({
        status: 'mismatch',
        reasons: [
          {
            code: 'feature_unavailable',
            role: 'router',
            setting: 'features',
            message:
              "Features are unavailable in this recipe revision: ['kv_event_routing']."
          }
        ],
        candidates: []
      });
    });
    const dialog = document.querySelector('[role="dialog"]')!;
    assert.match(dialog.textContent!, /preview\.kvEventsRecipeUnavailable/);
    assert.doesNotMatch(
      dialog.textContent!,
      /routerUnavailable|kv_event_routing/
    );
    const ok = [...dialog.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'OK'
    );
    assert.equal(ok?.disabled, true);
    assert.deepEqual(form.getFieldValue('disaggregation'), {
      mode,
      topology: 'epd',
      recipe_revision: 1
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('the KV switch uses catalog features for the selected topology and revision', async () => {
  const transport = 'vllm-ascend-mooncake';
  const feature = { kv_event_routing: {} };
  const active = 'active' as const;
  recipeItems = [
    {
      mode: transport,
      topology: 'pd',
      router: 'vLLM Router',
      revisions: [
        { revision: 1, status: active, features: {} },
        { revision: 2, status: active, features: feature }
      ]
    },
    {
      mode: transport,
      topology: 'epd',
      router: 'vLLM Router',
      revisions: [
        { revision: 1, status: active, features: {} },
        { revision: 2, status: 'archived', features: feature }
      ]
    }
  ];
  const { form, unmount } = await mount();
  const toggle = () =>
    container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    )!;
  const select = (topology: 'epd' | 'pd', revision?: number, enabled = false) =>
    act(async () =>
      form.setFieldValue('disaggregation', {
        mode: transport,
        topology,
        recipe_revision: revision,
        features: enabled ? ['kv_event_routing'] : []
      })
    );
  try {
    await select('epd');
    assert.equal(toggle(), null);
    assert.doesNotMatch(
      container.textContent!,
      /preview\.kvEventsTopologyUnavailable|preview\.kvEventsRecipeUnavailable/
    );

    await select('pd');
    assert.equal(toggle().disabled, false);
    assert.doesNotMatch(
      container.textContent!,
      /preview\.kvEventsTopologyUnavailable/
    );

    await select('pd', 1);
    assert.equal(toggle(), null);
    assert.doesNotMatch(
      container.textContent!,
      /preview\.kvEventsRecipeUnavailable/
    );

    await select('pd', 1, true);
    assert.equal(toggle().disabled, false);
    await act(async () => toggle().click());
    assert.deepEqual(form.getFieldValue(['disaggregation', 'features']), []);
    assert.equal(toggle(), null);
  } finally {
    await unmount();
    recipeItems = undefined;
    pending.length = 0;
  }
});

test('automatic preview waits for a non-empty deployment name', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  try {
    await act(async () => form.setFieldValue('name', '   '));
    await waitForPreview(context);
    assert.equal(pending.length, 0);
    await act(async () => form.setFieldValue('name', 'named-model'));
    await waitForPreview(context);
    assert.equal(pending.length, 1);
    assert.equal((pending[0].data as any).deployment.name, 'named-model');
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('switching topology from pd to epd clears unsupported kv_event_routing', async () => {
  const { form, unmount } = await mount();
  try {
    await act(async () =>
      form.setFieldValue('disaggregation', {
        mode,
        topology: 'pd',
        recipe_revision: 2,
        features: ['kv_event_routing']
      })
    );
    const control = container.querySelector<HTMLSelectElement>(
      '[aria-label$=".preview.topology"]'
    )!;
    await act(async () => {
      control.value = 'epd';
      control.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    assert.deepEqual(form.getFieldValue('disaggregation'), {
      mode,
      topology: 'epd',
      recipe_revision: null,
      features: []
    });
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('a supported E/P/D recipe keeps KV event routing across the topology switch', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  recipeItems = [
    {
      mode,
      topology: 'epd',
      router: 'vLLM Router',
      revisions: [
        { revision: 1, status: 'active', features: {} },
        { revision: 2, status: 'active', features: { kv_event_routing: {} } }
      ]
    }
  ];
  const { form, unmount } = await mount();
  try {
    await act(async () =>
      form.setFieldValue('disaggregation', {
        mode,
        topology: 'pd',
        features: ['kv_event_routing']
      })
    );
    const topology = container.querySelector<HTMLSelectElement>(
      '[aria-label$=".preview.topology"]'
    )!;
    await act(async () => {
      topology.value = 'epd';
      topology.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    const intent = {
      mode,
      topology: 'epd',
      recipe_revision: null,
      features: ['kv_event_routing']
    };
    assert.deepEqual(form.getFieldValue('disaggregation'), intent);
    const toggle = container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    )!;
    assert.equal(toggle.disabled, false);
    assert.equal(toggle.getAttribute('aria-checked'), 'true');
    await waitForPreview(context);
    assert.deepEqual(
      (pending.at(-1)!.data as any).deployment.disaggregation,
      intent
    );
  } finally {
    await unmount();
    recipeItems = undefined;
    pending.length = 0;
  }
});

test('KV event switch modal explains Router switch to MindIE-Motor, hides manifest digest noise, and groups real warnings', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { unmount } = await mount();
  const toggle = container.querySelector<HTMLButtonElement>(
    '[aria-label$=".preview.kvEvents"]'
  )!;
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
  try {
    await act(async () => toggle.click());
    await act(async () => {
      pending[0].resolve({
        status: 'needs_confirmation',
        can_commit: true,
        plan: {
          mode: 'vllm-ascend-mooncake',
          topology: 'pd',
          router: 'vLLM Router',
          recipe_revision: 1,
          roles: {
            router: {
              backend: 'vLLM Router',
              backend_version: '0.1.17',
              image_name: 'example/vllm-router:0.1.17',
              image_source: 'recipe'
            }
          }
        },
        candidates: [],
        reasons: [
          {
            code: 'image_identity_unconfirmed',
            role: 'prefill',
            message:
              'The image reference has no confirmed platform manifest digest.'
          }
        ]
      });
      pending[1].resolve({
        status: 'needs_confirmation',
        can_commit: true,
        plan: {
          mode: 'vllm-ascend-mooncake',
          topology: 'pd',
          router: 'MindIE-Motor',
          recipe_revision: 2,
          roles: {
            router: {
              backend: 'MindIE-Motor',
              backend_version: '3.3.0',
              image_name: 'example/mindie-motor:3.3.0',
              image_source: 'recipe'
            },
            kv_conductor: {
              backend: 'KV Conductor',
              backend_version: '3.3.0'
            }
          }
        },
        candidates: [],
        reasons: [
          {
            code: 'image_identity_unconfirmed',
            role: 'prefill',
            message:
              'The image reference has no confirmed platform manifest digest.'
          },
          {
            code: 'image_identity_unconfirmed',
            role: 'decode',
            message:
              'The image reference has no confirmed platform manifest digest.'
          },
          {
            code: 'version_unconfirmed',
            role: 'decode',
            message: 'Raw decode custom image message.'
          },
          {
            code: 'version_unconfirmed',
            role: 'prefill',
            message: 'Raw prefill custom image message.'
          },
          {
            code: 'version_unconfirmed',
            role: 'prefill',
            message: 'Raw prefill custom image message.'
          }
        ]
      });
    });

    const modalText = dialog().textContent!;
    assert.match(
      modalText,
      /preview\.kvEventsProposalRouterAndConductor\(fromRouter=vLLM Router,toRouter=MindIE-Motor Coordinator\)/
    );
    assert.match(
      modalText,
      /vLLM Router · 0\.1\.17 · .*standaloneImage → MindIE-Motor Coordinator · 3\.3\.0 · .*standaloneImage/
    );
    assert.match(
      modalText,
      /preview\.conductorAbsent → .*preview\.conductorIncluded/
    );
    assert.doesNotMatch(modalText, /confirmed platform manifest digest/);
    assert.match(
      modalText,
      /models\.form\.roles\.prefill, models\.form\.roles\.decode · models\.form\.pd\.preview\.versionUnconfirmed/
    );
    assert.equal(modalText.match(/preview\.versionUnconfirmed/g)?.length, 1);
    assert.doesNotMatch(
      modalText,
      /(?<!roles\.)\b(?:prefill|decode) ·|Raw prefill|Raw decode/
    );
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('mismatch card hides manifest digest noise inline while keeping it in View details', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { unmount } = await mount();
  try {
    await waitForPreview(context);
    await act(async () =>
      pending[0].resolve({
        status: 'mismatch',
        can_commit: true,
        plan: {
          mode,
          topology: 'pd',
          router: 'MindIE-Motor',
          recipe_revision: 2,
          roles: {
            prefill: { backend: 'vLLM', backend_version: '0.11.0' },
            decode: { backend: 'vLLM', backend_version: '0.11.0' },
            router: { backend: 'MindIE-Motor', backend_version: '3.3.0' }
          }
        },
        candidates: [],
        reasons: [
          {
            code: 'image_identity_unconfirmed',
            role: 'prefill',
            message:
              'The image reference has no confirmed platform manifest digest.'
          },
          {
            code: 'version_mismatch',
            role: 'prefill',
            message: 'Engine version conflicts with router.'
          }
        ]
      })
    );

    assert.match(
      container.textContent!,
      /Engine version conflicts with router\./
    );
    assert.doesNotMatch(
      container.textContent!,
      /confirmed platform manifest digest/
    );

    const detailButton = [...container.querySelectorAll('button')].find(
      (button) => button.textContent?.includes('common.button.detail')
    )!;
    assert.ok(detailButton);
    await act(async () => detailButton.click());

    const detail = document.querySelector('[role="dialog"]')!;
    assert.match(detail.textContent!, /confirmed platform manifest digest/);
    assert.match(detail.textContent!, /Engine version conflicts with router\./);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('enabling KV Event Routing skips modal when Router and KV Conductor do not change', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount();
  const toggle = container.querySelector<HTMLButtonElement>(
    '[aria-label$=".preview.kvEvents"]'
  )!;
  const sglangPlan = {
    mode: 'sglang-nixl',
    topology: 'pd',
    router: 'sgl-router',
    recipe_revision: 3,
    roles: {
      prefill: { backend: 'SGLang', backend_version: '0.5.23' },
      decode: { backend: 'SGLang', backend_version: '0.5.23' },
      router: {
        backend: 'sgl-router',
        backend_version: '0.1.0',
        image_source: 'role_catalog'
      }
    }
  };
  try {
    await act(async () => toggle.click());
    await act(async () => {
      pending[0].resolve({
        status: 'satisfied',
        can_commit: true,
        plan: sglangPlan,
        candidates: [],
        reasons: []
      });
      pending[1].resolve({
        status: 'satisfied',
        can_commit: true,
        plan: { ...sglangPlan, features: ['kv_event_routing'] },
        candidates: [],
        reasons: []
      });
    });
    assert.equal(document.querySelector('[role="dialog"]'), null);
    assert.deepEqual(form.getFieldValue(['disaggregation', 'features']), [
      'kv_event_routing'
    ]);
    assert.equal(
      container.querySelector('[role="status"]')?.getAttribute('data-status'),
      'success'
    );
  } finally {
    await unmount();
    pending.length = 0;
  }
});

test('confirming Motor KV Events keeps previewPlan intact when kv-conductor is seeded and invalidates only on custom conductor image/command', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const root = createRoot(container);
  const roleNames = ['prefill', 'decode', 'router'];
  const transport = 'vllm-ascend-mooncake';
  const kvEventArgs = [
    '--block-size',
    '128',
    '--enable-prefix-caching',
    '--prefix-caching-hash-algo',
    'sha256_cbor',
    '--kv-events-config',
    '{"enable_kv_cache_events":true,"publisher":"zmq"}'
  ];
  const baseResponse = {
    status: 'satisfied',
    plan: {
      mode: transport,
      topology: 'pd',
      router: 'vLLM Router',
      recipe_revision: 1,
      features: [],
      roles: {
        prefill: { backend: 'vLLM', backend_version: '0.11.0', required_args: [] },
        decode: { backend: 'vLLM', backend_version: '0.11.0', required_args: [] },
        router: { backend: 'vLLM Router', backend_version: '0.1.17' }
      }
    },
    reasons: [],
    candidates: []
  };
  const kvEventsResponse = {
    status: 'satisfied',
    can_commit: true,
    plan: {
      mode: transport,
      topology: 'pd',
      router: 'MindIE-Motor',
      recipe_revision: 2,
      features: ['kv_event_routing'],
      mode_spec: {
        name: transport,
        roles: {
          prefill: {
            connector: {
              kv_connector: 'MooncakeConnectorStoreV1',
              kv_role: 'kv_producer'
            },
            args: kvEventArgs
          },
          decode: {
            connector: {
              kv_connector: 'MooncakeConnectorStoreV1',
              kv_role: 'kv_consumer'
            },
            args: kvEventArgs
          }
        }
      },
      roles: {
        prefill: {
          backend: 'vLLM',
          backend_version: '0.11.0',
          required_args: kvEventArgs,
          launch_preview: ['vllm', 'serve', ...kvEventArgs]
        },
        decode: {
          backend: 'vLLM',
          backend_version: '0.11.0',
          required_args: kvEventArgs,
          launch_preview: ['vllm', 'serve', ...kvEventArgs]
        },
        router: {
          backend: 'MindIE-Motor',
          backend_version: '3.3.0'
        },
        'kv-conductor': {
          image_name: 'example/mindie-motor:3.3.0',
          required_args: []
        }
      }
    },
    reasons: [],
    candidates: []
  };

  const planUpdates: (PDResolvedPlan | undefined)[] = [];
  const noop = () => {};
  let form!: ReturnType<typeof Form.useForm>[0];
  function MotorDeploymentForm() {
    [form] = Form.useForm();
    const [previewPlan, setPreviewPlan] = useState<PDResolvedPlan>();
    const handlePlanChange = useCallback((plan?: PDResolvedPlan) => {
      planUpdates.push(plan);
      setPreviewPlan(plan);
    }, []);
    return createElement(
      Form,
      {
        form,
        initialValues: {
          name: 'test-model',
          backend: 'vLLM',
          cluster_id: 1,
          source: 'local_path',
          local_path: '/models/text',
          disaggregation: { mode: transport },
          roles: roleNames.map((name) => ({ name }))
        }
      },
      createElement(Roles, {
        enabled: true,
        modeName: transport,
        previewPlan,
        pdBody: createElement(PDDeploymentPreview, {
          buildDraft: () => ({ deployment: form.getFieldsValue(true) }),
          onPlanChange: handlePlanChange,
          onRouterFamiliesChange: noop
        })
      })
    );
  }
  const toggle = () =>
    container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    )!;
  const confirm = () =>
    [
      ...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')
    ].find((button) => button.textContent?.replace(/\s/g, '') === 'OK')!;

  try {
    await act(async () => root.render(createElement(MotorDeploymentForm)));
    await waitForPreview(context);
    await act(async () => pending[0].resolve(baseResponse));

    await act(async () => toggle().click());
    await act(async () => pending.at(-1)!.resolve(kvEventsResponse));

    const updatesBeforeConfirm = planUpdates.length;
    await act(async () => confirm().click());

    // Roles' useLayoutEffect seeds kv-conductor into form.roles immediately.
    assert.deepEqual(
      form.getFieldValue('roles').map(({ name }: { name: string }) => name),
      ['prefill', 'decode', 'router', 'kv-conductor']
    );

    const updatesAfterConfirm = planUpdates.slice(updatesBeforeConfirm);
    assert.ok(updatesAfterConfirm.length >= 1);
    assert.ok(
      updatesAfterConfirm.every((plan) => plan !== undefined),
      'previewPlan must not drop to undefined when kv-conductor is seeded'
    );
    const activePlan = planUpdates.at(-1)!;
    assert.deepEqual(activePlan.features, ['kv_event_routing']);
    assert.deepEqual(activePlan.roles.prefill.required_args, kvEventArgs);

    // Customizing kv-conductor's image_name must invalidate the previous rolePlan.
    await act(async () =>
      form.setFieldValue(['roles', 3, 'image_name'], 'custom/conductor:dev')
    );
    assert.equal(planUpdates.at(-1), undefined);
  } finally {
    await act(async () => root.unmount());
    pending.length = 0;
  }
});

test('KV event switch hides when preview reports kv_event_routing unavailable, unless already enabled', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  recipeItems = [
    {
      mode,
      topology: 'pd',
      router: 'vLLM Router',
      revisions: [
        { revision: 1, status: 'active', features: {} },
        { revision: 2, status: 'active', features: { kv_event_routing: {} } }
      ]
    }
  ];
  const { form, unmount } = await mount();
  const toggle = () =>
    container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    );
  try {
    await waitForPreview(context);
    await act(async () =>
      pending.at(-1)!.resolve({
        ...compatible('token-no-kv'),
        available_features: []
      })
    );
    assert.equal(toggle(), null);

    // When backend reports kv_event_routing available, the switch renders.
    await act(async () => form.setFieldValue('backend_version', '0.32.0'));
    await waitForPreview(context);
    await act(async () =>
      pending.at(-1)!.resolve({
        ...compatible('token-with-kv'),
        available_features: ['kv_event_routing']
      })
    );
    assert.ok(toggle());

    // An already-enabled deployment keeps the switch visible so it can be turned off.
    await act(async () =>
      form.setFieldValue('disaggregation', {
        mode,
        topology: 'pd',
        features: ['kv_event_routing']
      })
    );
    await waitForPreview(context);
    await act(async () =>
      pending.at(-1)!.resolve({
        ...compatible('token-enabled-unavailable'),
        available_features: []
      })
    );
    assert.ok(toggle());
  } finally {
    await unmount();
    recipeItems = undefined;
    pending.length = 0;
  }
});

test('KV event switch hides when selected router has no kv_event_routing recipe', async () => {
  recipeItems = [
    {
      mode: 'vllm-ascend-mooncake',
      topology: 'pd',
      router: 'vLLM Router',
      revisions: [{ revision: 1, status: 'active', features: {} }]
    },
    {
      mode: 'vllm-ascend-mooncake',
      topology: 'pd',
      router: 'MindIE-Motor',
      revisions: [
        { revision: 1, status: 'active', features: { kv_event_routing: {} } }
      ]
    }
  ];
  const { form, unmount } = await mount();
  const toggle = () =>
    container.querySelector<HTMLButtonElement>(
      '[aria-label$=".preview.kvEvents"]'
    );
  try {
    await act(async () => {
      form.setFieldValue('disaggregation', {
        mode: 'vllm-ascend-mooncake',
        topology: 'pd'
      });
      form.setFieldValue('roles', [
        { name: 'prefill' },
        { name: 'decode' },
        { name: 'router', backend: 'vLLM Router' }
      ]);
    });
    assert.equal(toggle(), null);

    await act(async () => {
      form.setFieldValue('roles', [
        { name: 'prefill' },
        { name: 'decode' },
        { name: 'router', backend: 'MindIE-Motor' }
      ]);
    });
    assert.ok(toggle());
  } finally {
    await unmount();
    recipeItems = undefined;
    pending.length = 0;
  }
});

test('deferInitialPreview skips auto-evaluation on edit open and non-recipe edits until a PD recipe field changes', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const { form, unmount } = await mount(undefined, undefined, true);
  try {
    await waitForPreview(context, 500);
    assert.equal(
      pending.length,
      0,
      'opening Edit without changes must not call resolvePDDeployment'
    );
    assert.equal(
      Boolean(container.querySelector('[role="status"]')),
      false,
      'opening Edit without changes must not show checking or evaluation card'
    );

    // Non-recipe edits (description, replicas) must still not trigger auto-evaluation.
    await act(async () => {
      form.setFieldValue('description', 'updated note');
      form.setFieldValue('replicas', 2);
    });
    await waitForPreview(context, 500);
    assert.equal(
      pending.length,
      0,
      'editing non-PD-recipe fields must not trigger resolvePDDeployment'
    );
    assert.equal(Boolean(container.querySelector('[role="status"]')), false);

    // Changing a PD-recipe-relevant field (backend_version) triggers evaluation immediately.
    await act(async () => {
      form.setFieldValue('backend_version', '0.34.0');
    });
    await waitForPreview(context, 300);
    assert.equal(
      pending.length,
      1,
      'changing a PD-recipe-relevant field must trigger resolvePDDeployment'
    );
    await act(async () => {
      pending[0].resolve(compatible('tok-edit'));
    });
    assert.equal(Boolean(container.querySelector('[role="status"]')), true);
  } finally {
    await unmount();
    pending.length = 0;
  }
});

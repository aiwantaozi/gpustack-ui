import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { BackendVersionDefinition } from '../../config/types';

let watchedVersion: BackendVersionDefinition = {};
let watchedHealthCheckPath: string | undefined;
const setFieldValue = mock.fn();
const form = {
  getFieldValue: (path: string | (string | number)[]) => {
    if (path === 'version_configs') {
      return [watchedVersion];
    }
    const field = Array.isArray(path)
      ? (path[path.length - 1] as keyof BackendVersionDefinition)
      : (path as keyof BackendVersionDefinition);
    return watchedVersion[field];
  },
  getFieldsValue: () => ({ version_configs: [watchedVersion] }),
  resetFields: () => {},
  setFieldValue,
  setFieldsValue: () => {},
  submit: () => {},
  validateFields: () => Promise.resolve()
};

const box = ({ children }: any) => createElement('div', null, children);

mock.module('@umijs/max', {
  namedExports: {
    useIntl: () => ({
      formatMessage: ({ id }: any, values?: Record<string, string>) =>
        values?.content ? `${id}:${values.content}` : id
    })
  }
});
mock.module('@ant-design/icons', {
  namedExports: { MinusOutlined: box, PlusOutlined: box }
});
mock.module(new URL('../../config/index.ts', import.meta.url).href, {
  namedExports: {
    BackendSourceLabelMap: {},
    BackendSourceValueMap: {
      CUSTOM: 'custom',
      BUILTIN: 'built_in',
      COMMUNITY: 'community'
    },
    frameworks: [
      { label: 'CUDA', value: 'cuda' },
      { label: 'CPU', value: 'cpu' }
    ],
    getGpuColor: () => 'default',
    TagColorMap: {}
  }
});
mock.module('@gpustack/core-ui', {
  namedExports: {
    AutoTooltip: box,
    BaseSelect: box,
    CollapseContainer: ({ children }: any) => createElement('div', null, children),
    CopyButton: ({ children }: any) => createElement('button', null, children),
    Input: {
      Input: ({ label, trim, placeholder }: any) =>
        createElement('input', {
          'data-label': label,
          'data-trim': String(!!trim),
          placeholder
        }),
      TextArea: ({ label, placeholder }: any) =>
        createElement('textarea', {
          'data-label': label,
          placeholder
        })
    },
    LabelSelector: ({ label }: any) =>
      createElement('div', { 'data-label-selector': label }),
    ListInput: ({ label }: any) =>
      createElement('div', { 'data-list-input': label }),
    MetadataList: ({ label }: any) =>
      createElement('div', { 'data-metadata-list': label }),
    Select: ({ label }: any) =>
      createElement('div', { 'data-seal-select': label }),
    Textarea: ({ label, placeholder }: any) =>
      createElement('textarea', { 'data-label': label, placeholder }),
    ThemeTag: ({ children }: any) => createElement('span', null, children),
    useAppUtils: () => ({ getRuleMessage: () => 'required' })
  }
});
mock.module('antd', {
  namedExports: {
    Button: box,
    Collapse: ({ items, activeKey }: any) =>
      createElement(
        'div',
        { 'data-active-panels': (activeKey || []).join(',') },
        items.map(({ key, label, children }: any) =>
          createElement('section', { key, 'data-panel': key }, label, children)
        )
      ),
    Empty: box,
    Flex: box,
    Form: Object.assign(
      ({ children }: any) => createElement('form', null, children),
      {
        Item: ({ name, hidden, initialValue, children }: any) =>
          createElement(
            'div',
            {
              'data-field': Array.isArray(name) ? name.join('.') : name,
              'data-hidden': String(!!hidden),
              ...(initialValue !== undefined
                ? { 'data-initial-value': String(initialValue) }
                : {})
            },
            children
          ),
        List: ({ children }: any) =>
          children([{ key: 0, name: 0 }], { add: () => {}, remove: () => {} }),
        useForm: () => [form],
        useFormInstance: () => form,
        useWatch: (path: string | (string | number)[]) => {
          if (path === 'version_configs') return [watchedVersion];
          if (path === 'backend_source') return 'built_in';
          if (path === 'health_check_path') return watchedHealthCheckPath;
          if (Array.isArray(path) && path.length === 2) return watchedVersion;
          if (typeof path === 'function') return [];
          const field = Array.isArray(path)
            ? (path[path.length - 1] as keyof BackendVersionDefinition)
            : (path as keyof BackendVersionDefinition);
          return watchedVersion[field];
        }
      }
    ),
    Input: (props: any) => createElement('input', props),
    InputNumber: (props: any) => createElement('input', props),
    Select: box,
    Switch: ({ checked, 'aria-label': ariaLabel }: any) =>
      createElement('input', {
        type: 'checkbox',
        'aria-label': ariaLabel,
        defaultChecked: !!checked
      }),
    Tag: box,
    Typography: { Text: box }
  }
});
mock.module('antd-style', {
  namedExports: {
    createStyles: () => () => ({
      styles: {
        withRoleImages: '',
        roleImages: '',
        item: '',
        toggle: '',
        summary: '',
        flag: '',
        range: '',
        details: '',
        label: ''
      }
    })
  }
});

mock.module(new URL('../basic.tsx', import.meta.url).href, {
  defaultExport: () => createElement('div', { 'data-basic-form': 'true' })
});

const { FormContext } = await import('../../config/form-context.ts');
const { default: BackendForm, BuiltInKVConductorSummary } = await import(
  '../index.tsx'
);
const { default: VersionsForm } = await import('../versions-config.tsx');
const { default: VersionRouter } = await import('../version-router.tsx');
const { default: VersionRuntime } = await import('../version-runtime.tsx');
const { VersionItem } = await import('../version-info.tsx');

test('Engine create and edit hide VersionRouter and KV Conductor fields completely', () => {
  watchedVersion = {};
  for (const action of ['create', 'edit'] as const) {
    const html = renderToStaticMarkup(
      createElement(
        FormContext.Provider,
        {
          value: {
            action,
            backendSource: 'custom',
            showCustomSuffix: false,
            backendKind: 'engine'
          }
        },
        createElement(VersionsForm, { action })
      )
    );
    assert.match(html, /data-seal-select="backend\.framework"/);
    assert.doesNotMatch(html, /data-panel="router"/);
    assert.doesNotMatch(html, /data-panel="settings"/);
    assert.doesNotMatch(html, /kv_conductor|kvConductor/);
  }
});

test('PD Router create opens in Router mode with CPU default framework and PD Router settings', () => {
  watchedVersion = {
    custom_framework: 'cpu',
    pd_router: { compatible_with: null }
  } as any;
  const html = renderToStaticMarkup(
    createElement(
      FormContext.Provider,
      {
        value: {
          action: 'create',
          backendSource: 'custom',
          showCustomSuffix: false,
          backendKind: 'router'
        }
      },
      createElement(VersionsForm, { action: 'create' })
    )
  );
  assert.match(
    html,
    /data-field="0\.custom_framework" data-hidden="false" data-initial-value="cpu"/
  );
  assert.match(html, /data-active-panels="router"/);
  assert.match(html, /data-panel="router"/);
  assert.match(html, /data-field="0\.ports"/);
  assert.match(
    html,
    /data-label="backend\.router\.upstream" data-trim="true"/
  );
  assert.doesNotMatch(html, /kv_conductor|kvConductor/);
  assert.doesNotMatch(html, /vllm serve|model_path/);
});

test('VersionRuntime renders framework select without KV Conductor platform field', () => {
  const engineHtml = renderToStaticMarkup(
    createElement(VersionRuntime, {
      index: 0,
      isRouter: false,
      optionRender: () => null
    })
  );
  assert.match(engineHtml, /data-seal-select="backend\.framework"/);
  assert.doesNotMatch(engineHtml, /data-initial-value="cpu"/);
  assert.doesNotMatch(engineHtml, /kv_conductor|kvConductor/);

  const routerHtml = renderToStaticMarkup(
    createElement(VersionRuntime, {
      index: 0,
      isRouter: true,
      optionRender: () => null
    })
  );
  assert.match(
    routerHtml,
    /data-field="0\.custom_framework" data-hidden="false" data-initial-value="cpu"/
  );
});

test('VersionRouter renders compatibility directly without toggle switch and hides compatibility on built-in routers', () => {
  watchedVersion = {};
  watchedHealthCheckPath = '/v1/models';
  const customHtml = renderToStaticMarkup(
    createElement(VersionRouter, { index: 0, defaultOpenRouter: true })
  );
  assert.match(customHtml, /data-active-panels="router"/);
  assert.match(customHtml, /data-field="0\.ports"/);
  assert.match(customHtml, /data-panel="router"/);
  assert.match(customHtml, /backend\.router\.compatibility/);
  assert.match(customHtml, /placeholder="\/v1\/models"/);
  assert.doesNotMatch(customHtml, /type="checkbox"|backend\.router\.title/);
  assert.doesNotMatch(customHtml, /inheritedDefaults|kv_conductor|kvConductor/);

  const builtInHtml = renderToStaticMarkup(
    createElement(VersionRouter, {
      index: 0,
      builtInRouter: true,
      backendName: 'vLLM Router',
      defaultOpenRouter: true
    })
  );
  assert.match(builtInHtml, /data-field="0\.ports"/);
  assert.doesNotMatch(builtInHtml, /data-panel="router"/);
  assert.doesNotMatch(builtInHtml, /type="checkbox"|backend\.router\.title/);
  watchedHealthCheckPath = undefined;
});

test('VersionItem renders built-in router image name directly without KV Conductor platform', () => {
  const html = renderToStaticMarkup(
    createElement(VersionItem, {
      routerOnly: true,
      data: {
        version_no: '0.1.0',
        image_name: 'example/router:0.1.0',
        is_built_in: true,
        is_default: false,
        env: {},
        availableFrameworks: ['cpu']
      }
    })
  );
  assert.match(html, /example\/router:0\.1\.0/);
  assert.doesNotMatch(html, /kvConductor|data-kv-conductor/);
});

test('VersionItem displays bundled KV Conductor details on MindIE-Motor versions and shows overridden image only when distinct', () => {
  const builtInHtml = renderToStaticMarkup(
    createElement(VersionItem, {
      routerOnly: true,
      data: {
        version_no: '3.3.0',
        image_name: 'gpustack/mindie-motor:3.3.0',
        is_built_in: true,
        is_default: false,
        env: {},
        availableFrameworks: ['cpu'],
        kv_conductor: {
          version: '0.1.0',
          entrypoint: 'python3 -m motor.kv_conductor',
          default_backend_param: [
            '--pending-ttl-secs 60',
            '--stale-ttl-secs 300'
          ]
        }
      }
    })
  );
  assert.match(builtInHtml, /data-kv-conductor="true"/);
  assert.match(builtInHtml, /backend\.kvConductor\.title/);
  assert.match(builtInHtml, /0\.1\.0/);
  assert.match(builtInHtml, /python3 -m motor\.kv_conductor/);
  assert.match(
    builtInHtml,
    /--pending-ttl-secs 60 --stale-ttl-secs 300/
  );

  // Overridden image distinct from Coordinator is displayed.
  const customOverrideHtml = renderToStaticMarkup(
    createElement(VersionItem, {
      routerOnly: true,
      data: {
        version_no: '3.3.0-custom',
        image_name: 'custom/mindie-motor:3.3.0',
        is_built_in: false,
        is_default: false,
        env: {},
        availableFrameworks: ['cpu'],
        kv_conductor: {
          image_name: 'custom/kv-conductor:0.2.0',
          entrypoint: 'python3 -m motor.kv_conductor'
        }
      }
    })
  );
  assert.match(customOverrideHtml, /custom\/kv-conductor:0\.2\.0/);

  // Same image as Coordinator is not duplicated in KV Conductor summary.
  const sameImageHtml = renderToStaticMarkup(
    createElement(VersionItem, {
      routerOnly: true,
      data: {
        version_no: '3.3.0-custom',
        image_name: 'custom/mindie-motor:3.3.0',
        is_built_in: false,
        is_default: false,
        env: {},
        availableFrameworks: ['cpu'],
        kv_conductor: {
          image_name: 'custom/mindie-motor:3.3.0',
          entrypoint: 'python3 -m motor.kv_conductor'
        }
      }
    })
  );
  assert.equal(
    sameImageHtml.match(/custom\/mindie-motor:3\.3\.0/g)?.length,
    1
  );
});

test('MindIE-Motor edit form shows built-in KV Conductor summary and editable kv_conductor companion fields', () => {
  watchedVersion = {
    version_no: '3.3.0',
    image_name: 'custom/mindie-motor:3.3.0',
    kv_conductor: {
      image_name: 'custom/kv-conductor:0.2.0',
      entrypoint: 'python3 -m motor.kv_conductor'
    }
  } as any;
  const motorData = {
    id: 42,
    backend_name: 'MindIE-Motor',
    backend_kind: 'router',
    backend_source: 'built_in',
    is_built_in: true,
    icon: '',
    recommend_models: [],
    built_in_version_configs: {
      '3.3.0': {
        is_default: true,
        env: {},
        kv_conductor: {
          version: '0.1.0',
          entrypoint: 'python3 -m motor.kv_conductor',
          default_backend_param: [
            '--pending-ttl-secs 60',
            '--stale-ttl-secs 300'
          ]
        }
      }
    }
  } as any;

  const html = renderToStaticMarkup(
    createElement(BackendForm, {
      action: 'edit',
      backendKind: 'router',
      currentData: motorData,
      onFinish: () => {}
    })
  );

  // Built-in KV Conductor summary block
  assert.match(html, /data-motor-kv-conductor-summary="true"/);
  assert.match(html, /backend\.kvConductor\.bundled/);
  assert.match(html, /backend\.kvConductor\.summaryNote/);
  assert.match(html, /3\.3\.0/);
  assert.match(html, /0\.1\.0/);
  assert.match(html, /python3 -m motor\.kv_conductor/);
  assert.match(html, /--pending-ttl-secs 60 --stale-ttl-secs 300/);

  // Editable KV Conductor companion panel in custom version
  assert.match(html, /data-panel="kv_conductor"/);
  assert.match(html, /data-active-panels="kv_conductor"/);
  assert.match(html, /data-field="0\.kv_conductor\.image_name"/);
  assert.match(html, /placeholder="backend\.kvConductor\.imagePlaceholder"/);
  assert.match(html, /data-field="0\.kv_conductor\.entrypoint"/);
  assert.match(
    html,
    /placeholder="common\.help\.default:python3 -m motor\.kv_conductor"/
  );
  assert.match(html, /data-field="0\.kv_conductor\.run_command"/);
  assert.match(html, /data-field="0\.kv_conductor\.default_backend_param"/);
  assert.match(html, /data-field="0\.kv_conductor\.env"/);
});

test('Custom PD Router compatible with MindIE-Motor exposes KV Conductor panel, while non-Motor routers hide it completely', () => {
  // Custom PD Router targeting MindIE-Motor compatibility
  watchedVersion = {
    pd_router: { compatible_with: 'MindIE-Motor', upstream_version: '3.3.0' }
  };
  const compatHtml = renderToStaticMarkup(
    createElement(VersionRouter, { index: 0, defaultOpenRouter: true })
  );
  assert.match(compatHtml, /data-panel="kv_conductor"/);
  assert.match(compatHtml, /data-field="0\.kv_conductor\.image_name"/);

  // Non-Motor built-in routers (vLLM Router, SGLang Model Gateway) hide summary and panel
  watchedVersion = {};
  for (const backendName of ['vLLM Router', 'SGLang Model Gateway', 'vLLM']) {
    const isEngine = backendName === 'vLLM';
    const html = renderToStaticMarkup(
      createElement(BackendForm, {
        action: 'edit',
        backendKind: isEngine ? 'engine' : 'router',
        currentData: {
          id: 10,
          backend_name: backendName,
          backend_kind: isEngine ? 'engine' : 'router',
          backend_source: 'built_in',
          is_built_in: true,
          icon: '',
          recommend_models: [],
          built_in_version_configs: {
            '1.0.0': {
              is_default: true,
              env: {},
              kv_conductor: { version: '0.1.0' }
            }
          }
        } as any,
        onFinish: () => {}
      })
    );
    assert.doesNotMatch(html, /data-motor-kv-conductor-summary/);
    assert.doesNotMatch(html, /data-panel="kv_conductor"/);
    assert.doesNotMatch(html, /kv_conductor|kvConductor/);
  }

  // BuiltInKVConductorSummary handles AddModal's array-shaped built_in_version_configs
  const arraySummaryHtml = renderToStaticMarkup(
    createElement(BuiltInKVConductorSummary, {
      currentData: {
        backend_name: 'MindIE-Motor',
        built_in_version_configs: [
          {
            version_no: '3.3.0',
            is_default: true,
            env: {},
            kv_conductor: {
              version: '0.1.0',
              entrypoint: 'python3 -m motor.kv_conductor',
              default_backend_param: ['--pending-ttl-secs 60']
            }
          }
        ]
      } as any
    })
  );
  assert.match(arraySummaryHtml, /data-motor-kv-conductor-summary="true"/);
  assert.match(arraySummaryHtml, /0\.1\.0/);
  assert.match(arraySummaryHtml, /--pending-ttl-secs 60/);
});

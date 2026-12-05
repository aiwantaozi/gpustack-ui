import assert from 'node:assert/strict';
import test from 'node:test';
import {
  backendDefaultVersion,
  backendVersionFields,
  extractBuiltInKVConductors,
  newBackendVersion,
  normalizeCommonParameters,
  normalizeHealthCheckPath,
  normalizeMotorKVConductor,
  PORT_COUNT_TEMPLATE_REGEX,
  shiftCollapseKeysOnRemove,
  validateCommonParameterFlag
} from '../version-fields';

const catalog = { cpu: { is_default: true, env: {} } };
const custom = { version_no: 'cuda-custom', is_default: true, env: {} };

test('an untouched catalog default survives a community backend edit', () => {
  assert.equal(backendDefaultVersion([], 'cpu', catalog), 'cpu');
});

test('an edited custom default uses its stored version name', () => {
  assert.equal(backendDefaultVersion([custom], 'cpu', catalog), 'cuda-custom');
});

test('a cleared or removed default does not carry forward to a save', () => {
  assert.equal(backendDefaultVersion([], undefined, catalog), '');
  assert.equal(backendDefaultVersion([], 'cuda-custom', catalog), '');
});

test('common parameter flags validate against flag regex and trim cleanly', () => {
  assert.equal(validateCommonParameterFlag('--max-model-len'), null);
  assert.equal(validateCommonParameterFlag('  -p  '), null);
  assert.equal(validateCommonParameterFlag({ flag: ' --gpu_util ' }), null);
  assert.equal(validateCommonParameterFlag('   '), 'required');
  assert.equal(validateCommonParameterFlag({ flag: '' }), 'required');
  assert.equal(validateCommonParameterFlag('max-model-len'), 'invalid');
  assert.equal(validateCommonParameterFlag('--flag value'), 'invalid');
  assert.equal(validateCommonParameterFlag({ flag: '--flag=1' }), 'invalid');
  assert.deepEqual(
    normalizeCommonParameters([' --log-level ', { flag: ' --policy ' }]),
    ['--log-level', { flag: '--policy' }]
  );
});

test('port count template regex only allows valid dotted identifiers', () => {
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{gpu_count}}'), true);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{worker.gpu_count}}'), true);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{_a.b1}}'), true);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{ gpu_count }}'), false);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{1gpu}}'), false);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{worker..gpu}}'), false);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{worker.}}'), false);
  assert.equal(PORT_COUNT_TEMPLATE_REGEX.test('{{foo-bar}}'), false);
});

test('normalizeHealthCheckPath trims whitespace and maps blank strings to null', () => {
  assert.equal(normalizeHealthCheckPath(''), null);
  assert.equal(normalizeHealthCheckPath('   '), null);
  assert.equal(normalizeHealthCheckPath(' /health '), '/health');
});

test('newBackendVersion seeds CPU and pd_router defaults for custom PD routers only', () => {
  const engineVersion = newBackendVersion('engine');
  assert.equal(engineVersion.custom_framework, undefined);
  assert.equal(engineVersion.pd_router, undefined);

  const customRouterVersion = newBackendVersion('router');
  assert.equal(customRouterVersion.custom_framework, 'cpu');
  assert.deepEqual(customRouterVersion.pd_router, { compatible_with: null });

  const builtInRouterVersion = newBackendVersion('router', { isBuiltIn: true });
  assert.equal(builtInRouterVersion.custom_framework, 'cpu');
  assert.equal(builtInRouterVersion.pd_router, undefined);
});

test('backendVersionFields normalizes empty health check path and trims router fields', () => {
  assert.deepEqual(
    backendVersionFields({
      image_name: 'example/router:1',
      health_check_path: '   ',
      common_parameters: [' --log-level ', { flag: ' --port ' }],
      ports: [{ name: 'metrics', count: 1 }],
      pd_router: { compatible_with: 'vLLM Router', upstream_version: ' 0.3.2 ' }
    }),
    {
      image_name: 'example/router:1',
      health_check_path: null,
      common_parameters: ['--log-level', { flag: '--port' }],
      ports: [{ name: 'metrics', count: 1 }],
      pd_router: { compatible_with: 'vLLM Router', upstream_version: '0.3.2' }
    }
  );
});

test('shiftCollapseKeysOnRemove adjusts open indices safely when items are removed', () => {
  assert.deepEqual(
    [...shiftCollapseKeysOnRemove(new Set([0, 2]), 0)],
    [1]
  );
  assert.deepEqual(
    [...shiftCollapseKeysOnRemove(new Set([1]), 1)],
    []
  );
  assert.deepEqual(
    [...shiftCollapseKeysOnRemove(new Set([0, 1]), 2)],
    [0, 1]
  );
});

test('backendVersionFields trims kv_conductor and omits blank companion configs or empty sub-fields', () => {
  assert.deepEqual(
    backendVersionFields({
      image_name: 'custom/mindie-motor:3.3.0',
      kv_conductor: {
        version: ' 0.1.0 ',
        image_name: ' custom/kv-conductor:0.1.0 ',
        entrypoint: ' python3 -m motor.kv_conductor ',
        run_command: ' --host {{worker_ip}} --port {{port}} ',
        default_backend_param: [
          ' --pending-ttl-secs 60 ',
          '   ',
          '--stale-ttl-secs 300'
        ],
        env: { ' LOG_LEVEL ': 'DEBUG', '  ': 'ignored' }
      }
    }),
    {
      image_name: 'custom/mindie-motor:3.3.0',
      kv_conductor: {
        version: '0.1.0',
        image_name: 'custom/kv-conductor:0.1.0',
        entrypoint: 'python3 -m motor.kv_conductor',
        run_command: '--host {{worker_ip}} --port {{port}}',
        default_backend_param: [
          '--pending-ttl-secs 60',
          '--stale-ttl-secs 300'
        ],
        env: { LOG_LEVEL: 'DEBUG' }
      }
    }
  );

  // All-blank kv_conductor is omitted completely so an empty object is never sent.
  const cleaned = backendVersionFields({
    image_name: 'custom/mindie-motor:3.3.0',
    kv_conductor: {
      image_name: '   ',
      entrypoint: '',
      run_command: null,
      default_backend_param: ['   '],
      env: {}
    }
  });
  assert.deepEqual(cleaned, { image_name: 'custom/mindie-motor:3.3.0' });
  assert.equal('kv_conductor' in cleaned, false);

  // Empty default_backend_param and env are omitted when other fields are set.
  assert.deepEqual(
    normalizeMotorKVConductor({
      entrypoint: ' python3 -m motor.kv_conductor ',
      default_backend_param: [],
      env: {}
    }),
    { entrypoint: 'python3 -m motor.kv_conductor' }
  );
});

test('extractBuiltInKVConductors reads bundled KV Conductor entries from both map and array shapes', () => {
  const fromMap = extractBuiltInKVConductors({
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
  });
  assert.deepEqual(fromMap, [
    {
      version_no: '3.3.0',
      kv_conductor: {
        version: '0.1.0',
        entrypoint: 'python3 -m motor.kv_conductor',
        default_backend_param: [
          '--pending-ttl-secs 60',
          '--stale-ttl-secs 300'
        ]
      }
    }
  ]);

  const fromArray = extractBuiltInKVConductors([
    {
      version_no: '3.3.0',
      is_default: true,
      env: {},
      kv_conductor: {
        version: '0.1.0',
        entrypoint: 'python3 -m motor.kv_conductor'
      }
    }
  ]);
  assert.deepEqual(fromArray, [
    {
      version_no: '3.3.0',
      kv_conductor: {
        version: '0.1.0',
        entrypoint: 'python3 -m motor.kv_conductor'
      }
    }
  ]);
});

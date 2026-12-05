import assert from 'node:assert/strict';
import test from 'node:test';
import { generateGPUIds, generateGPUSelector } from '../../../utils';
import {
  isGPUDeploymentRole,
  pdEngineConfigs
} from '../../../utils/pd-role-backends';
import { parameterRows, updateDefaultSuppressions } from '../reseed-injection';
import {
  createDefaultRoles,
  isConductorCustomized,
  rolesFormToPayload,
  rolesForTopology,
  rolesSpecToForm,
  syncConductorRole
} from '../transform';

test('editing a prefilled parameter keeps its original position', () => {
  const defaults = ['--kv-transfer-config {"x":1}', '--policy cache_aware'];
  const edited = '--kv-transfer-config {"x":2}';
  assert.deepEqual(parameterRows(defaults, [edited, '--custom 1'], []), [
    edited,
    '--policy cache_aware',
    '--custom 1'
  ]);
  assert.deepEqual(parameterRows(defaults, [], ['--policy']), [defaults[0]]);
});

test('a saved connector opens as one editable row and keeps its wire argv', () => {
  const json = '{"kv_connector":"NixlConnector","kv_role":"kv_producer"}';
  const parameters = ['--kv-transfer-config', json, '--log-level info'];
  const [role] = rolesSpecToForm([
    { name: 'prefill', replicas: 1, backend_parameters: parameters }
  ]);
  assert.deepEqual(role.backend_parameters, [
    `--kv-transfer-config ${json}`,
    '--log-level info'
  ]);
  assert.deepEqual(
    rolesFormToPayload([role])?.[0].backend_parameters,
    parameters
  );
});

test('PD stays the default and changing topology keeps all other role drafts', () => {
  const pd = createDefaultRoles();
  assert.deepEqual(
    pd.map(({ name }) => name),
    ['prefill', 'decode', 'router']
  );
  pd[0].env = { USER: 'saved' };
  const epd = rolesForTopology(pd, 'epd');
  assert.deepEqual(
    epd.map(({ name }) => name),
    ['prefill', 'decode', 'router', 'encoder']
  );
  assert.equal(epd[0], pd[0]);
  assert.deepEqual(rolesForTopology(epd, 'pd'), pd);
  assert.deepEqual(
    pdEngineConfigs(epd, { backend: 'vLLM' }).map(({ name }) => name),
    ['prefill', 'decode', 'encoder']
  );
  assert.equal(isGPUDeploymentRole('kv-conductor'), false);
});

test('Motor KV Events seed one editable CPU role and remove it when disabled', () => {
  const roles = createDefaultRoles();
  roles[2].backend = 'MindIE-Motor';
  const intent = {
    mode: 'vllm-ascend-mooncake',
    features: ['kv_event_routing']
  };
  const withConductor = syncConductorRole(roles, intent);
  assert.deepEqual(
    withConductor.map((role) => role.name),
    ['prefill', 'decode', 'router', 'kv-conductor']
  );
  const conductor = withConductor.at(-1)!;
  assert.deepEqual(conductor.resources, { cpu: 1, memory: 512 * 1024 ** 2 });
  assert.equal(syncConductorRole(withConductor, intent), withConductor);
  assert.deepEqual(
    syncConductorRole(withConductor, { ...intent, features: [] }),
    roles
  );
  assert.deepEqual(
    syncConductorRole(roles, { ...intent, mode: 'vllm-nixl' }),
    roles
  );
});

test('Conductor round-trips isolated parameters, CPU memory, host selection, and omits backend/backend_version', () => {
  const [role] = rolesSpecToForm([
    {
      name: 'kv-conductor',
      replicas: 1,
      backend: 'KV Conductor',
      backend_version: '0.1.0',
      image_name: 'local/conductor:qa',
      run_command: '--port {{port}}',
      backend_parameters: ['--pending-ttl-secs 90'],
      env: { RUST_LOG: 'info' },
      resources: { cpu: 1, memory: 2 * 1024 ** 3 },
      worker_selector: { 'worker-name': 'cpu-worker' }
    }
  ]);
  const [payload] = rolesFormToPayload([role], {
    env: { RUST_LOG: 'info' },
    backend_parameters: ['--pending-ttl-secs 90']
  })!;
  assert.equal((role as { scheduleType?: string }).scheduleType, 'manual');
  assert.deepEqual(payload, {
    name: 'kv-conductor',
    replicas: 1,
    image_name: 'local/conductor:qa',
    run_command: '--port {{port}}',
    backend_parameters: ['--pending-ttl-secs 90'],
    env: { RUST_LOG: 'info' },
    resources: { memory: 2 * 1024 ** 3 },
    worker_selector: { 'worker-name': 'cpu-worker' }
  });
  assert.equal('backend' in payload, false);
  assert.equal('backend_version' in payload, false);
  assert.equal(
    isConductorCustomized({
      name: 'kv-conductor',
      replicas: 1,
      backend: 'KV Conductor',
      backend_version: '0.1.0'
    }),
    false
  );
  assert.equal(
    isConductorCustomized({
      name: 'kv-conductor',
      replicas: 1,
      image_name: 'local/conductor:qa'
    }),
    true
  );
});

test('optional defaults are suppressed by canonical flag or env key and survive form round trips', () => {
  assert.deepEqual(
    updateDefaultSuppressions(['--policy=rr'], ['--policy=rr'], [], [], true),
    ['--policy']
  );
  assert.deepEqual(
    updateDefaultSuppressions(
      ['--policy rr'],
      [],
      ['--policy cache'],
      ['--policy'],
      true
    ),
    []
  );
  assert.deepEqual(
    updateDefaultSuppressions(
      ['OPTIONAL_ENV'],
      ['OPTIONAL_ENV', 'REQUIRED'],
      [],
      [],
      false
    ),
    ['OPTIONAL_ENV']
  );
  const default_suppressions = {
    backend_parameters: ['--policy'],
    env: ['OPTIONAL_ENV']
  };
  const [role] = rolesSpecToForm([
    { name: 'router', replicas: 1, default_suppressions }
  ]);
  assert.deepEqual(
    rolesFormToPayload([role])?.[0].default_suppressions,
    default_suppressions
  );
});

test('a role speculative decoding override persists including disabled versus inherit', () => {
  const role = {
    name: 'prefill',
    replicas: 1,
    speculative_config: { enabled: false }
  };
  assert.deepEqual(
    rolesFormToPayload(rolesSpecToForm([role]))?.[0].speculative_config,
    { enabled: false }
  );
  assert.equal(
    rolesFormToPayload(rolesSpecToForm([{ name: 'decode', replicas: 1 }]))?.[0]
      .speculative_config,
    undefined
  );
});

test('a selector with null IDs keeps its per-replica GPU count', () => {
  const data = { gpu_selector: { gpu_ids: null, gpus_per_replica: 2 } };
  assert.deepEqual(generateGPUSelector(data, []), data);
  assert.deepEqual(generateGPUIds(data as any).gpu_selector, data.gpu_selector);
});

test('saving a role before GPU inventory loads keeps its flat GPU IDs', () => {
  const gpu_selector = {
    gpu_ids: ['worker-a:gpu:0', 'worker-b:gpu:1'],
    gpus_per_replica: 2
  };
  const roles = rolesSpecToForm(
    [{ name: 'prefill', replicas: 1, gpu_selector }],
    []
  );
  assert.deepEqual(rolesFormToPayload(roles)?.[0].gpu_selector, gpu_selector);
});

test('Auto router omits uncustomized kv-conductor, pins MindIE-Motor when customized, and non-Motor strips it', () => {
  const intent = {
    mode: 'vllm-ascend-mooncake',
    features: ['kv_event_routing']
  };
  const autoRoles = createDefaultRoles();
  const autoWithConductor = syncConductorRole(
    autoRoles,
    intent,
    'MindIE-Motor'
  );
  assert.ok(autoWithConductor.some(({ name }) => name === 'kv-conductor'));

  // Uncustomized kv-conductor with Auto router is omitted from outgoing payload.
  const autoPayload = rolesFormToPayload(autoWithConductor, {
    disaggregation: intent
  })!;
  assert.equal(
    autoPayload.some(({ name }) => name === 'kv-conductor'),
    false
  );
  assert.equal(
    autoPayload.find(({ name }) => name === 'router')?.backend,
    null
  );

  // Transient preview absence keeps the open kv-conductor tab without oscillating,
  // while resolving to a non-Motor router drops it.
  assert.equal(
    syncConductorRole(autoWithConductor, intent, undefined).some(
      ({ name }) => name === 'kv-conductor'
    ),
    true
  );
  assert.equal(
    syncConductorRole(autoWithConductor, intent, 'vLLM Router').some(
      ({ name }) => name === 'kv-conductor'
    ),
    false
  );

  // Customizing kv-conductor under Auto router includes it and pins MindIE-Motor.
  const customized = autoWithConductor.map((role) =>
    role.name === 'kv-conductor'
      ? { ...role, worker_selector: { zone: 'rack-a' } }
      : role
  );
  const customPayload = rolesFormToPayload(customized, {
    disaggregation: intent
  })!;
  assert.equal(
    customPayload.find(({ name }) => name === 'router')?.backend,
    'MindIE-Motor'
  );
  assert.deepEqual(
    customPayload.find(({ name }) => name === 'kv-conductor')?.worker_selector,
    { zone: 'rack-a' }
  );

  // Preview failure keeps a customized kv-conductor draft.
  assert.equal(
    syncConductorRole(customized, intent, undefined).some(
      ({ name }) => name === 'kv-conductor'
    ),
    true
  );

  // Explicit non-Motor router strips kv-conductor from both sync and payload.
  const vllmRouterRoles = customized.map((role) =>
    role.name === 'router' ? { ...role, backend: 'vLLM Router' } : role
  );
  assert.equal(
    syncConductorRole(vllmRouterRoles, intent, 'MindIE-Motor').some(
      ({ name }) => name === 'kv-conductor'
    ),
    false
  );
  assert.equal(
    rolesFormToPayload(vllmRouterRoles, { disaggregation: intent })!.some(
      ({ name }) => name === 'kv-conductor'
    ),
    false
  );
});

test('split-argv backend_parameters stay paired in rolesSpecToForm and parameterRows', () => {
  const [role] = rolesSpecToForm([
    { name: 'prefill', replicas: 1, backend_parameters: ['--block-size', '64'] }
  ]);
  assert.deepEqual(role.backend_parameters, ['--block-size 64']);
  assert.deepEqual(
    parameterRows(
      ['--block-size', '32', '--policy', 'rr'],
      ['--block-size', '64'],
      []
    ),
    ['--block-size 64', '--policy rr']
  );
  assert.deepEqual(
    parameterRows(['--policy rr'], ['--custom 1', '', '-'], []),
    ['--policy rr', '--custom 1', '', '-']
  );
});

test('empty default_suppressions are omitted from role payloads', () => {
  const emptySuppressions = { backend_parameters: [], env: [] };
  const payload = rolesFormToPayload(
    rolesSpecToForm([
      { name: 'router', replicas: 1, default_suppressions: emptySuppressions },
      {
        name: 'kv-conductor',
        replicas: 1,
        image_name: 'local/conductor:qa',
        default_suppressions: emptySuppressions
      }
    ])
  )!;
  assert.equal(payload[0].default_suppressions, undefined);
  assert.equal(payload[1].default_suppressions, undefined);
});

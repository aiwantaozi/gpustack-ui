import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBackendCardActions,
  canDeleteBackend,
  deletableRouterPrograms,
  findRouterProgramBackend,
  resolveBackendDeleteTarget,
  routerBackendUpdate,
  routerBackendYamlConfig
} from '../router-management';
import type { ListItem } from '../types';

const sampleCardActions = [
  { key: 'edit', label: 'common.button.edit' },
  { key: 'export', label: 'backend.export.yaml' },
  {
    key: 'delete',
    label: 'common.button.delete',
    danger: true,
    show: (record: any) => canDeleteBackend(record)
  }
];

function virtualSGLangRouterCard(
  programs: NonNullable<ListItem['router_programs']>
): ListItem {
  return {
    id: null,
    backend_name: 'SGLang Router',
    backend_kind: 'router',
    is_built_in: true,
    backend_source: 'built_in',
    owner_principal_id: null,
    router_programs: programs
  } as unknown as ListItem;
}

test('Router YAML targets a concrete backend and excludes managed or legacy versions', () => {
  const data = {
    id: 25,
    backend_name: 'SGLang Model Gateway',
    backend_kind: 'router',
    is_built_in: true,
    backend_source: 'built_in',
    description: 'Local defaults',
    default_backend_param: ['--policy cache_aware'],
    default_env: null,
    default_version: '0.3.2',
    built_in_version_configs: { '0.3.2': {} },
    version_configs: {
      legacy: { image_name: 'example/gateway:legacy' },
      'catalog-custom': { built_in_frameworks: ['cpu'] },
      'role-image-custom': {
        image_name: 'example/gateway:role',
        role_images: [{ image: 'example/gateway:role', platform: 'linux/amd64' }]
      },
      'test-custom': {
        image_name: 'example/gateway:test',
        run_command: null,
        ports: [{ name: 'metrics', count: 1 }]
      }
    }
  } as unknown as ListItem;

  assert.deepEqual(routerBackendYamlConfig(data), {
    backend_name: 'SGLang Model Gateway',
    description: 'Local defaults',
    default_backend_param: ['--policy cache_aware'],
    default_env: null,
    version_configs: {
      'test-custom': {
        image_name: 'example/gateway:test',
        ports: [{ name: 'metrics', count: 1 }]
      }
    }
  });
});

test('MindIE-Motor router update and YAML export preserve trimmed kv_conductor and omit blank ones', () => {
  const data = {
    id: 30,
    backend_name: 'MindIE-Motor',
    backend_kind: 'router',
    is_built_in: true,
    backend_source: 'built_in',
    description: 'MindIE-Motor router',
    default_backend_param: [],
    default_env: null,
    built_in_version_configs: {
      '3.3.0': {
        kv_conductor: {
          version: '0.1.0',
          entrypoint: 'python3 -m motor.kv_conductor',
          default_backend_param: [
            '--pending-ttl-secs 60',
            '--stale-ttl-secs 300'
          ]
        }
      }
    },
    version_configs: {
      '3.3.0-custom': {
        image_name: 'example/mindie-motor:3.3.0-custom',
        kv_conductor: {
          image_name: ' example/kv-conductor:0.2.0 ',
          entrypoint: ' python3 -m motor.kv_conductor ',
          default_backend_param: [' --pending-ttl-secs 30 '],
          env: {}
        }
      },
      '3.3.1-custom': {
        image_name: 'example/mindie-motor:3.3.1-custom',
        kv_conductor: {
          image_name: '   ',
          entrypoint: '',
          default_backend_param: [],
          env: {}
        }
      }
    }
  } as unknown as ListItem;

  const yamlConfig = routerBackendYamlConfig(data);
  assert.deepEqual(yamlConfig.version_configs, {
    '3.3.0-custom': {
      image_name: 'example/mindie-motor:3.3.0-custom',
      kv_conductor: {
        image_name: 'example/kv-conductor:0.2.0',
        entrypoint: 'python3 -m motor.kv_conductor',
        default_backend_param: ['--pending-ttl-secs 30']
      }
    },
    '3.3.1-custom': {
      image_name: 'example/mindie-motor:3.3.1-custom'
    }
  });

  const updatePayload = routerBackendUpdate(data);
  assert.deepEqual(updatePayload.version_configs, {
    '3.3.0-custom': {
      image_name: 'example/mindie-motor:3.3.0-custom',
      kv_conductor: {
        image_name: 'example/kv-conductor:0.2.0',
        entrypoint: 'python3 -m motor.kv_conductor',
        default_backend_param: ['--pending-ttl-secs 30']
      }
    },
    '3.3.1-custom': {
      image_name: 'example/mindie-motor:3.3.1-custom'
    }
  });
});

test('program actions target the platform row when several scopes are visible', () => {
  const global = {
    id: 25,
    backend_name: 'SGLang Model Gateway',
    backend_kind: 'router',
    is_built_in: true
  } as ListItem;
  const org = { ...global, id: 26, owner_principal_id: 1 };
  const unrelated = { ...global, id: 29, backend_name: 'sgl-router' };
  assert.equal(
    findRouterProgramBackend([org, unrelated, global], global.backend_name),
    global
  );
  assert.equal(
    findRouterProgramBackend([org, unrelated], global.backend_name),
    org
  );
  assert.equal(
    findRouterProgramBackend([unrelated], global.backend_name),
    undefined
  );
});

test('virtual SGLang Router card with no Org overrides cannot be deleted', () => {
  const card = virtualSGLangRouterCard([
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
  ]);

  assert.equal(canDeleteBackend(card), false);
  assert.deepEqual(deletableRouterPrograms(card), []);

  const actions = buildBackendCardActions(sampleCardActions, card);
  assert.deepEqual(
    actions.map((item) => item.key),
    ['edit', 'export']
  );

  assert.equal(resolveBackendDeleteTarget(card, 'sgl-router'), undefined);
  assert.equal(
    resolveBackendDeleteTarget(card, 'SGLang Model Gateway'),
    undefined
  );
  assert.equal(resolveBackendDeleteTarget(card), undefined);
});

test('virtual SGLang Router card with Org override on sgl-router only exposes and targets that Org row', () => {
  const card = virtualSGLangRouterCard([
    {
      id: 101,
      owner_principal_id: 5,
      backend_name: 'sgl-router',
      versions: []
    },
    {
      id: 12,
      owner_principal_id: null,
      backend_name: 'SGLang Model Gateway',
      versions: []
    }
  ]);

  assert.equal(canDeleteBackend(card), true);
  assert.deepEqual(
    deletableRouterPrograms(card).map((p) => ({
      id: p.id,
      owner_principal_id: p.owner_principal_id,
      backend_name: p.backend_name
    })),
    [{ id: 101, owner_principal_id: 5, backend_name: 'sgl-router' }]
  );

  const actions = buildBackendCardActions(sampleCardActions, card);
  assert.deepEqual(
    actions.map((item) => item.key),
    ['edit', 'export', 'delete']
  );
  const deleteAction = actions.find((item) => item.key === 'delete');
  assert.deepEqual(deleteAction?.children, [
    { key: 'delete/sgl-router', label: 'sgl-router', danger: true }
  ]);

  // Edit and export still list both programs
  const editAction = actions.find((item) => item.key === 'edit');
  assert.deepEqual(editAction?.children, [
    { key: 'edit/sgl-router', label: 'sgl-router' },
    { key: 'edit/SGLang Model Gateway', label: 'Model Gateway' }
  ]);

  // Deleting the overridden program targets the Org row id; global program is rejected
  assert.deepEqual(resolveBackendDeleteTarget(card, 'sgl-router'), {
    id: 101,
    backend_name: 'sgl-router',
    owner_principal_id: 5,
    backend_source: 'built_in',
    is_built_in: true,
    isPlatformCommunity: false
  });
  assert.equal(
    resolveBackendDeleteTarget(card, 'SGLang Model Gateway'),
    undefined
  );
});

test('virtual SGLang Router card with Org override on SGLang Model Gateway only exposes and targets that Org row', () => {
  const card = virtualSGLangRouterCard([
    {
      id: 11,
      owner_principal_id: null,
      backend_name: 'sgl-router',
      versions: []
    },
    {
      id: 102,
      owner_principal_id: 5,
      backend_name: 'SGLang Model Gateway',
      versions: []
    }
  ]);

  assert.equal(canDeleteBackend(card), true);
  const deleteAction = buildBackendCardActions(sampleCardActions, card).find(
    (item) => item.key === 'delete'
  );
  assert.deepEqual(deleteAction?.children, [
    {
      key: 'delete/SGLang Model Gateway',
      label: 'Model Gateway',
      danger: true
    }
  ]);

  assert.deepEqual(resolveBackendDeleteTarget(card, 'SGLang Model Gateway'), {
    id: 102,
    backend_name: 'SGLang Model Gateway',
    owner_principal_id: 5,
    backend_source: 'built_in',
    is_built_in: true,
    isPlatformCommunity: false
  });
  assert.equal(resolveBackendDeleteTarget(card, 'sgl-router'), undefined);
});

test('virtual SGLang Router card with Org overrides on both programs exposes both and targets each Org row id', () => {
  const card = virtualSGLangRouterCard([
    {
      id: 101,
      owner_principal_id: 5,
      backend_name: 'sgl-router',
      versions: []
    },
    {
      id: 102,
      owner_principal_id: 5,
      backend_name: 'SGLang Model Gateway',
      versions: []
    }
  ]);

  assert.equal(canDeleteBackend(card), true);
  const deleteAction = buildBackendCardActions(sampleCardActions, card).find(
    (item) => item.key === 'delete'
  );
  assert.deepEqual(deleteAction?.children, [
    { key: 'delete/sgl-router', label: 'sgl-router', danger: true },
    {
      key: 'delete/SGLang Model Gateway',
      label: 'Model Gateway',
      danger: true
    }
  ]);

  assert.equal(resolveBackendDeleteTarget(card, 'sgl-router')?.id, 101);
  assert.equal(
    resolveBackendDeleteTarget(card, 'SGLang Model Gateway')?.id,
    102
  );
  // Ambiguous delete without a program name does not guess
  assert.equal(resolveBackendDeleteTarget(card), undefined);
});

test('malformed program missing id and concrete global built-in rows are never deletable', () => {
  const missingIdCard = virtualSGLangRouterCard([
    {
      id: null,
      owner_principal_id: 5,
      backend_name: 'sgl-router',
      versions: []
    }
  ]);
  assert.equal(canDeleteBackend(missingIdCard), false);
  assert.equal(
    resolveBackendDeleteTarget(missingIdCard, 'sgl-router'),
    undefined
  );

  const globalBuiltIn = {
    id: 1,
    backend_name: 'vLLM',
    is_built_in: true,
    backend_source: 'built_in',
    owner_principal_id: null
  } as ListItem;
  assert.equal(canDeleteBackend(globalBuiltIn), false);
  assert.equal(resolveBackendDeleteTarget(globalBuiltIn), undefined);

  const orgBuiltIn = {
    ...globalBuiltIn,
    id: 51,
    owner_principal_id: 5
  } as ListItem;
  assert.equal(canDeleteBackend(orgBuiltIn), true);
  assert.deepEqual(resolveBackendDeleteTarget(orgBuiltIn), {
    id: 51,
    backend_name: 'vLLM',
    owner_principal_id: 5,
    backend_source: 'built_in',
    is_built_in: true,
    isPlatformCommunity: false
  });

  const platformCommunity = {
    id: 20,
    backend_name: 'Kokoro',
    is_built_in: false,
    backend_source: 'community',
    owner_principal_id: null
  } as ListItem;
  assert.equal(canDeleteBackend(platformCommunity), true);
  assert.equal(
    resolveBackendDeleteTarget(platformCommunity)?.isPlatformCommunity,
    true
  );

  const orgCommunity = {
    ...platformCommunity,
    id: 21,
    owner_principal_id: 5
  } as ListItem;
  assert.equal(
    resolveBackendDeleteTarget(orgCommunity)?.isPlatformCommunity,
    false
  );
});

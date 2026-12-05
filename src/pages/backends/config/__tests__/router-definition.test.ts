import assert from 'node:assert/strict';
import test from 'node:test';
import { routerBackendEditFields } from '../router-management';
import {
  backendYamlSchema,
  communityYamlSchema,
  routerYamlSchema
} from '../schema/backend-yaml';
import createSchema from '../schema/create.json';
import updateBuiltinSchema from '../schema/update-builtin.json';
import updateSchema from '../schema/update-custom.json';
import { backendVersionFields, commonParameterHints } from '../version-fields';

test('editing preserves version configuration used by Router candidates', () => {
  const definition = {
    image_name: 'registry.example/router:1',
    entrypoint: '/bin/router',
    ports: [{ name: 'prometheus', count: 1 }],
    capabilities: ['metrics', 'future_feature'],
    pd_router: { compatible_with: null },
    default_backend_param: [],
    common_parameters: ['--log-level', { flag: '--policy', options: ['rr'] }],
    health_check_path: '/health',
    bundles: { router: { version: '1' } }
  };
  assert.deepEqual(backendVersionFields(definition), definition);
});

test('both legacy and structured parameter hints are usable in deployment', () => {
  assert.deepEqual(
    commonParameterHints([
      '--log-level',
      { flag: '--policy', options: ['rr'] }
    ]),
    [
      { label: '--log-level', value: '--log-level' },
      {
        label: '--policy',
        value: '--policy',
        opts: [{ label: 'rr', value: 'rr' }]
      }
    ]
  );
});

test('create and update YAML accept router versions without duplicating inherited commands', () => {
  for (const raw of [createSchema, updateBuiltinSchema, updateSchema]) {
    const schema = backendYamlSchema(raw);
    const versions = schema.properties.version_configs.patternProperties;
    const version: any = Object.values(versions)[0];
    assert.deepEqual(version.required, ['image_name']);
    assert.deepEqual(
      version.properties.pd_router.properties.compatible_with.enum,
      [
        'vLLM Router',
        'SGLang Model Gateway',
        'sgl-router',
        'MindIE-Motor',
        null
      ]
    );
    assert.equal(
      version.properties.pd_router.properties.compatible_with.type[1],
      'null'
    );
    assert.equal(version.properties.pd_router.required, undefined);
    assert.deepEqual(version.properties.pd_router.if.required, [
      'compatible_with'
    ]);

    const portSchema = version.properties.ports.items.anyOf[1];
    assert.equal(portSchema.properties.count.anyOf[0].minimum, 1);
    const countPattern = new RegExp(portSchema.properties.count.anyOf[1].pattern);
    assert.equal(countPattern.test('{{gpu_count}}'), true);
    assert.equal(countPattern.test('{{worker.gpu_count}}'), true);
    assert.equal(countPattern.test('{{ gpu_count }}'), false);
    assert.equal(countPattern.test('{{123}}'), false);
    assert.equal(countPattern.test('{{a..b}}'), false);
    assert.deepEqual(portSchema.properties.inject_to.enum, [
      'env',
      'args',
      'files'
    ]);
    assert.deepEqual(portSchema.properties.scope.enum, ['instance', 'role']);

    assert.equal(
      schema.properties.common_parameters.items.anyOf[0].type,
      'string'
    );
    assert.deepEqual(schema.properties.default_env.type, ['object', 'null']);
    assert.deepEqual(schema.properties.default_backend_param.type, [
      'array',
      'null'
    ]);
    assert.deepEqual(version.properties.env.type, ['object', 'null']);
    if ('default_version' in schema.properties) {
      assert.deepEqual((schema.properties as any).default_version.type, [
        'string',
        'null'
      ]);
    }
  }
});

test('router YAML schema drops bundles, allows kv_conductor, and requires backend_name', () => {
  const builtin = backendYamlSchema(updateBuiltinSchema);
  const router = routerYamlSchema(builtin, routerBackendEditFields);
  assert.deepEqual(router.required, ['backend_name', 'version_configs']);
  const version: any = Object.values(
    router.properties.version_configs.patternProperties
  )[0];
  assert.equal('bundles' in version.properties, false);
  assert.deepEqual(version.properties.kv_conductor.type, ['object', 'null']);
  assert.equal(version.properties.kv_conductor.additionalProperties, false);
  assert.deepEqual(
    Object.keys(version.properties.kv_conductor.properties).sort(),
    [
      'default_backend_param',
      'entrypoint',
      'env',
      'image_name',
      'run_command',
      'version'
    ]
  );
});

test('community YAML schema enforces -custom version suffix while allowing default_version', () => {
  const builtin = backendYamlSchema(updateBuiltinSchema);
  const custom = backendYamlSchema(updateSchema);
  const community = communityYamlSchema(custom, builtin);
  assert.deepEqual(
    Object.keys(community.properties.version_configs.patternProperties),
    ['-custom$']
  );
  assert.deepEqual(community.properties.default_version.type, [
    'string',
    'null'
  ]);
});

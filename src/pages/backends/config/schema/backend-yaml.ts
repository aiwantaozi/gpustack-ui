const nullableString = { type: ['string', 'null'] };
const stringList = { type: ['array', 'null'], items: { type: 'string' } };
const envMap = {
  type: ['object', 'null'],
  additionalProperties: { type: 'string' }
};
const kvConductorSchema = {
  type: ['object', 'null'],
  properties: {
    version: nullableString,
    image_name: nullableString,
    entrypoint: nullableString,
    run_command: nullableString,
    default_backend_param: stringList,
    env: envMap
  },
  additionalProperties: false
};
const commonParameters = {
  type: ['array', 'null'],
  items: {
    anyOf: [
      { type: 'string' },
      {
        type: 'object',
        properties: {
          flag: { type: 'string', pattern: '^--?[\\w-]+$' },
          options: stringList,
          value_type: { enum: ['string', 'int', 'float', 'bool', null] },
          min: { type: ['number', 'null'] },
          max: { type: ['number', 'null'] },
          description: nullableString
        },
        required: ['flag'],
        additionalProperties: false
      }
    ]
  }
};

const versionFields = {
  entrypoint: nullableString,
  health_check_path: nullableString,
  default_backend_param: stringList,
  common_parameters: commonParameters,
  capabilities: stringList,
  bundles: { type: ['object', 'null'] },
  kv_conductor: kvConductorSchema,
  ports: {
    type: ['array', 'null'],
    items: {
      anyOf: [
        { type: 'string', minLength: 1 },
        {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1 },
            count: {
              anyOf: [
                { type: 'integer', minimum: 1 },
                {
                  type: 'string',
                  pattern:
                    '^\\{\\{[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)*\\}\\}$'
                }
              ]
            },
            inject_to: { type: 'string', enum: ['env', 'args', 'files'] },
            scope: { type: 'string', enum: ['instance', 'role'] }
          },
          required: ['name']
        }
      ]
    }
  },
  pd_router: {
    type: ['object', 'null'],
    properties: {
      compatible_with: {
        type: ['string', 'null'],
        enum: [
          'vLLM Router',
          'SGLang Model Gateway',
          'sgl-router',
          'MindIE-Motor',
          null
        ]
      },
      upstream_version: nullableString
    },
    additionalProperties: false,
    if: {
      type: 'object',
      required: ['compatible_with'],
      properties: { compatible_with: { type: 'string' } }
    },
    then: {
      required: ['upstream_version'],
      properties: { upstream_version: { type: 'string', minLength: 1 } }
    }
  }
};

type Versions = {
  patternProperties: Record<string, { properties: Record<string, unknown> }>;
};

function versionSchema(versions: Versions, builtIn = false) {
  return {
    ...versions,
    patternProperties: Object.fromEntries(
      Object.entries(versions.patternProperties).map(([pattern, version]) => [
        pattern,
        {
          ...version,
          required: builtIn ? [] : ['image_name'],
          properties: {
            ...version.properties,
            ...versionFields,
            ...(builtIn
              ? {
                  image_name: nullableString,
                  env: { type: ['object', 'null'] }
                }
              : {})
          }
        }
      ])
    )
  };
}

export function backendYamlSchema<
  T extends {
    properties: {
      version_configs: Versions;
      built_in_version_configs?: Versions;
    };
  }
>(schema: T) {
  const { version_configs, built_in_version_configs } = schema.properties;
  return {
    ...schema,
    properties: {
      ...schema.properties,
      default_entrypoint: nullableString,
      common_parameters: commonParameters,
      version_configs: versionSchema(version_configs),
      ...(built_in_version_configs
        ? {
            built_in_version_configs: versionSchema(
              built_in_version_configs,
              true
            )
          }
        : {})
    }
  };
}

export function routerYamlSchema<
  T extends {
    properties: Record<string, any> & {
      version_configs: Versions;
    };
  }
>(builtinSchema: T, routerFields: readonly string[]) {
  const pickedProperties = Object.fromEntries(
    routerFields
      .filter((field) => field in builtinSchema.properties)
      .map((field) => [field, builtinSchema.properties[field]])
  );
  const versionConfigs = {
    ...builtinSchema.properties.version_configs,
    patternProperties: Object.fromEntries(
      Object.entries(
        builtinSchema.properties.version_configs.patternProperties
      ).map(([pattern, version]) => {
        const { bundles: _bundles, ...restProperties } = version.properties;
        return [
          pattern,
          {
            ...version,
            properties: restProperties
          }
        ];
      })
    )
  };
  return {
    ...builtinSchema,
    required: ['backend_name', 'version_configs'],
    properties: {
      ...pickedProperties,
      backend_name: { type: 'string' },
      version_configs: versionConfigs
    }
  };
}

export function communityYamlSchema<
  TCustom extends { properties: Record<string, any> },
  TBuiltin extends { properties: { version_configs: Versions } }
>(customSchema: TCustom, builtinSchema: TBuiltin) {
  return {
    ...customSchema,
    required: ['version_configs'],
    properties: {
      ...customSchema.properties,
      version_configs: builtinSchema.properties.version_configs
    }
  };
}

import { pick } from 'lodash';
import type { BackendKind } from './backend-kind';
import type {
  CommonParameter,
  MotorKVConductorConfig,
  VersionConfigs
} from './types';

export const COMMON_PARAMETER_FLAG_REGEX = /^-{1,2}[\w-]+$/;

export const PORT_COUNT_TEMPLATE_REGEX =
  /^\{\{[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*\}\}$/;

export function validateCommonParameterFlag(
  item: CommonParameter | undefined
): 'required' | 'invalid' | null {
  const flag = (typeof item === 'string' ? item : item?.flag ?? '').trim();
  if (!flag) return 'required';
  if (!COMMON_PARAMETER_FLAG_REGEX.test(flag)) return 'invalid';
  return null;
}

export function normalizeCommonParameters(
  parameters: CommonParameter[]
): CommonParameter[];
export function normalizeCommonParameters(
  parameters?: CommonParameter[] | null
): CommonParameter[] | null | undefined;
export function normalizeCommonParameters(
  parameters?: CommonParameter[] | null
): CommonParameter[] | null | undefined {
  if (!parameters) return parameters;
  return parameters.map((item) =>
    typeof item === 'string' ? item.trim() : { ...item, flag: item.flag.trim() }
  );
}

export function normalizeHealthCheckPath(
  value?: string | null
): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function shiftCollapseKeysOnRemove(
  keys: Set<number | string>,
  removedIndex: number
): Set<number | string> {
  const next = new Set<number | string>();
  for (const key of keys) {
    if (typeof key === 'number') {
      if (key === removedIndex) continue;
      next.add(key > removedIndex ? key - 1 : key);
    } else {
      next.add(key);
    }
  }
  return next;
}

export const newBackendVersion = (
  kind: BackendKind = 'engine',
  options?: { isBuiltIn?: boolean }
): VersionConfigs => ({
  version_no: '',
  image_name: '',
  run_command: '',
  entrypoint: '',
  is_default: false,
  env: {},
  ...(kind === 'router'
    ? {
        custom_framework: 'cpu',
        ...(!options?.isBuiltIn ? { pd_router: { compatible_with: null } } : {})
      }
    : {})
});

export function normalizeMotorKVConductor(
  value?: MotorKVConductorConfig | null
): MotorKVConductorConfig | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const normalized: MotorKVConductorConfig = {};
  const version = typeof value.version === 'string' ? value.version.trim() : '';
  if (version) normalized.version = version;
  const imageName =
    typeof value.image_name === 'string' ? value.image_name.trim() : '';
  if (imageName) normalized.image_name = imageName;
  const entrypoint =
    typeof value.entrypoint === 'string' ? value.entrypoint.trim() : '';
  if (entrypoint) normalized.entrypoint = entrypoint;
  const runCommand =
    typeof value.run_command === 'string' ? value.run_command.trim() : '';
  if (runCommand) normalized.run_command = runCommand;
  if (Array.isArray(value.default_backend_param)) {
    const params = value.default_backend_param
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    if (params.length > 0) {
      normalized.default_backend_param = params;
    }
  }
  if (value.env && typeof value.env === 'object') {
    const envEntries = Object.entries(value.env)
      .map(([key, val]) => [key.trim(), val] as const)
      .filter(([key, val]) => key !== '' && val != null);
    if (envEntries.length > 0) {
      normalized.env = Object.fromEntries(
        envEntries.map(([key, val]) => [key, String(val)])
      );
    }
  }
  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export function extractBuiltInKVConductors(
  builtInVersions?: Record<string, VersionConfigs> | VersionConfigs[] | null
): Array<{ version_no: string; kv_conductor: MotorKVConductorConfig }> {
  if (!builtInVersions) return [];
  const entries: Array<[string, VersionConfigs]> = Array.isArray(
    builtInVersions
  )
    ? builtInVersions.map((version, idx) => [
        version.version_no || String(idx),
        version
      ])
    : Object.entries(builtInVersions);

  return entries.flatMap(([key, version]) => {
    const kvConductor = normalizeMotorKVConductor(version?.kv_conductor);
    if (!kvConductor) return [];
    return [
      {
        version_no: version.version_no || key,
        kv_conductor: kvConductor
      }
    ];
  });
}

export const backendVersionFields = (value?: Partial<VersionConfigs>) => {
  const fields = pick(value, [
    'image_name',
    'run_command',
    'custom_framework',
    'entrypoint',
    'env',
    'default_backend_param',
    'common_parameters',
    'health_check_path',
    'ports',
    'capabilities',
    'pd_router',
    'kv_conductor',
    'bundles'
  ]);
  if (typeof fields.health_check_path === 'string') {
    fields.health_check_path = normalizeHealthCheckPath(
      fields.health_check_path
    );
  }
  if (Array.isArray(fields.common_parameters)) {
    fields.common_parameters = normalizeCommonParameters(
      fields.common_parameters
    );
  }
  if (
    fields.pd_router &&
    typeof fields.pd_router.upstream_version === 'string'
  ) {
    fields.pd_router = {
      ...fields.pd_router,
      upstream_version: fields.pd_router.upstream_version.trim()
    };
  }
  if ('kv_conductor' in fields) {
    const kvConductor = normalizeMotorKVConductor(fields.kv_conductor);
    if (kvConductor) {
      fields.kv_conductor = kvConductor;
    } else {
      delete fields.kv_conductor;
    }
  }
  return fields;
};

export const commonParameterHints = (parameters?: CommonParameter[] | null) =>
  (parameters || []).map((parameter) =>
    typeof parameter === 'string'
      ? { label: parameter, value: parameter }
      : {
          label: parameter.flag,
          value: parameter.flag,
          opts: parameter.options?.map((value) => ({ label: value, value }))
        }
  );

// Editable defaults follow the version row when its name changes. Catalog
// versions only appear in the read-only version map and the default selector.
export const backendDefaultVersion = (
  versions: VersionConfigs[] | undefined,
  selectedVersion: string | undefined,
  catalogVersions: Record<string, VersionConfigs> | undefined
) => {
  const editableDefault = versions?.find((version) => version.is_default);
  if (editableDefault?.version_no) return editableDefault.version_no;
  return selectedVersion &&
    catalogVersions &&
    Object.hasOwn(catalogVersions, selectedVersion)
    ? selectedVersion
    : '';
};

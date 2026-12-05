import { isNil, mapValues, omitBy, pick, pickBy } from 'lodash';
import { isBuiltInRouter } from './backend-kind';
import { sglangRouterProgramLabel } from './sglang-router';
import type {
  FormData,
  ListItem,
  RouterProgram,
  VersionConfigs
} from './types';
import { backendVersionFields } from './version-fields';

export const routerBackendEditFields = [
  'backend_name',
  'description',
  'default_backend_param',
  'parameter_format',
  'common_parameters',
  'default_env',
  'version_configs'
] as const;

export function routerBackendUpdate(data: FormData) {
  const picked = pick(data, routerBackendEditFields);
  if (
    picked.version_configs &&
    !Array.isArray(picked.version_configs) &&
    typeof picked.version_configs === 'object'
  ) {
    picked.version_configs = mapValues(
      picked.version_configs as unknown as Record<string, VersionConfigs>,
      (version: VersionConfigs) => backendVersionFields(version)
    ) as unknown as FormData['version_configs'];
  }
  return picked;
}

export function editableRouterVersions(versions: FormData['version_configs']) {
  return pickBy(
    versions,
    (version: VersionConfigs, name: string) =>
      name.endsWith('-custom') &&
      version.built_in_frameworks == null &&
      version.bundles == null &&
      version.role_images == null &&
      version.source_name == null &&
      version.source_type == null
  );
}

export function routerBackendYamlConfig(data: FormData) {
  return {
    ...routerBackendUpdate(data),
    version_configs: mapValues(
      editableRouterVersions(data.version_configs),
      (version: VersionConfigs) => omitBy(backendVersionFields(version), isNil)
    )
  };
}

export function findRouterProgramBackend(items: ListItem[], name: string) {
  const matches = items.filter(
    (item) =>
      item.id != null && item.backend_name === name && isBuiltInRouter(item)
  );
  return matches.length === 1
    ? matches[0]
    : matches.find((item) => item.owner_principal_id == null);
}

export type OrgOwnedRouterProgram = RouterProgram & {
  id: number;
  owner_principal_id: number;
};

export function isOrgOwnedRouterProgram(
  program?: Pick<RouterProgram, 'id' | 'owner_principal_id'> | null
): program is OrgOwnedRouterProgram {
  return program?.id != null && program?.owner_principal_id != null;
}

export function deletableRouterPrograms(
  record?: Pick<ListItem, 'router_programs'> | null
): OrgOwnedRouterProgram[] {
  return (record?.router_programs ?? []).filter(isOrgOwnedRouterProgram);
}

export function canDeleteBackend(
  record?: Pick<
    ListItem,
    'id' | 'is_built_in' | 'owner_principal_id' | 'router_programs'
  > | null
): boolean {
  if (!record) return false;
  if (record.router_programs?.length) {
    return deletableRouterPrograms(record).length > 0;
  }
  return !record.is_built_in || record.owner_principal_id != null;
}

export interface BackendActionItem {
  key: string;
  danger?: boolean;
  show?: (record: any) => boolean;
  [key: string]: any;
}

export interface BackendActionChildItem {
  key: string;
  label: string;
  danger?: boolean;
}

export function buildBackendCardActions<T extends BackendActionItem>(
  actions: readonly T[],
  data: Pick<
    ListItem,
    'id' | 'is_built_in' | 'owner_principal_id' | 'router_programs'
  >
): (T & { children?: BackendActionChildItem[] })[] {
  return actions
    .filter((item) => !item.show || item.show(data))
    .flatMap((item) => {
      if (!data.router_programs?.length) {
        return [item];
      }
      const programs =
        item.key === 'delete'
          ? deletableRouterPrograms(data)
          : data.router_programs;
      if (!programs.length) {
        return [];
      }
      return [
        {
          ...item,
          children: programs.map(({ backend_name }) => ({
            key: `${item.key}/${backend_name}`,
            label: sglangRouterProgramLabel(backend_name),
            ...(item.danger ? { danger: true } : {})
          }))
        }
      ];
    });
}

export interface BackendDeleteTarget {
  id: number;
  backend_name: string;
  owner_principal_id?: number | null;
  backend_source?: string;
  is_built_in?: boolean;
  isPlatformCommunity: boolean;
}

export function resolveBackendDeleteTarget(
  data: Pick<
    ListItem,
    | 'id'
    | 'backend_name'
    | 'backend_source'
    | 'is_built_in'
    | 'owner_principal_id'
    | 'router_programs'
  >,
  programName?: string
): BackendDeleteTarget | undefined {
  if (data.router_programs?.length) {
    const deletable = deletableRouterPrograms(data);
    const target = programName
      ? deletable.find((program) => program.backend_name === programName)
      : deletable.length === 1
        ? deletable[0]
        : undefined;
    if (!target) {
      return undefined;
    }
    return {
      id: target.id,
      backend_name: target.backend_name,
      owner_principal_id: target.owner_principal_id,
      backend_source: data.backend_source,
      is_built_in: true,
      isPlatformCommunity: false
    };
  }

  if (data.id == null) {
    return undefined;
  }
  if (data.is_built_in && data.owner_principal_id == null) {
    return undefined;
  }

  return {
    id: data.id,
    backend_name: data.backend_name,
    owner_principal_id: data.owner_principal_id,
    backend_source: data.backend_source,
    is_built_in: data.is_built_in,
    isPlatformCommunity:
      data.backend_source === 'community' && data.owner_principal_id == null
  };
}

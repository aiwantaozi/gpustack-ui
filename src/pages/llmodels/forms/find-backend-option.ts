import { backendDisplayName } from '@/pages/backends/config/backend-kind';
import _ from 'lodash';
import type { BackendOption } from '../config/types';

/**
 * Find a backend definition by name, including concrete router programs nested
 * under a grouped family such as `SGLang Router` (`sgl-router`,
 * `SGLang Model Gateway`).
 */
export function findBackendOption(
  options: readonly BackendOption[] | undefined,
  name?: string | null
): BackendOption | undefined {
  if (!name || !options?.length) return undefined;
  const direct = options.find((item) => item.value === name);
  if (direct) return direct;
  for (const item of options) {
    const program = item.router_programs?.find(
      (entry) => entry.backend_name === name
    );
    if (!program) continue;
    const display = backendDisplayName(program.backend_name, item.backend_kind);
    return {
      ..._.omit(item, ['router_programs']),
      ...program,
      value: program.backend_name,
      label: display,
      title: display.replace(/-custom$/, ''),
      versions: (program.versions || []).map((vItem) => ({
        ...vItem,
        label: vItem.version,
        value: vItem.version,
        is_deprecated: vItem.is_deprecated,
        env: vItem.env || {},
        run_command: vItem.run_command,
        title: vItem.version.replace(/-custom$/, '')
      }))
    };
  }
  return undefined;
}

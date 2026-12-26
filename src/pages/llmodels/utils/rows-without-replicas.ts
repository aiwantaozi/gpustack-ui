/**
 * The table opens a row only above a non-empty list of instances. A row that
 * opens without replicas usually has none, so it gets a stand-in that is never
 * shown as an instance.
 */
const STAND_IN = '__standsInForInstances';

export const standInFor = (row: { id: number }) => ({
  id: `no-instance-${row.id}`,
  model_id: row.id,
  [STAND_IN]: true
});

export const isStandIn = (item: any): boolean => !!item?.[STAND_IN];

/** What a row that opens without replicas lists when it has no instance. */
export const instancesOrStandIn = (
  row: { id: number; replicas?: number },
  instances: any[],
  opensWithoutReplicas: (row: any) => boolean
): any[] =>
  instances.length || row.replicas || !opensWithoutReplicas(row)
    ? instances
    : [standInFor(row)];

/**
 * The instances the table watches, with a stand-in for each listed row that
 * opens without replicas and has no instance.
 */
export const withStandIns = (
  instances: any[],
  rows: { id: number; replicas?: number }[],
  opensWithoutReplicas: (row: any) => boolean
): any[] => {
  const owners = new Set(instances.map((item) => item.model_id));
  const standIns = rows
    .filter(
      (row) => !row.replicas && !owners.has(row.id) && opensWithoutReplicas(row)
    )
    .map(standInFor);
  return standIns.length ? [...instances, ...standIns] : instances;
};

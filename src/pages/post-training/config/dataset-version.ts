import { isAxiosError } from 'axios';
import { maxDatasetBytes } from './dataset-import';
import type {
  DatasetSplit,
  DatasetStorage,
  DatasetVersion,
  DatasetVersionSplitName,
  TrainingDataset,
  TrainingJob
} from './types';

export const datasetSplits: DatasetSplit[] = [
  'rows',
  'validation_rows',
  'evaluation_rows'
];

/** Row-field split names mapped to the names the versioned endpoints use. */
export const versionSplitNames: Record<DatasetSplit, DatasetVersionSplitName> =
  {
    rows: 'train',
    validation_rows: 'validation',
    evaluation_rows: 'evaluation'
  };

export const inlineStorage: DatasetStorage = {
  backend: 'inline',
  max_bytes: maxDatasetBytes
};

/**
 * Reads `GET /post-training/storage`. Anything unexpected, including an older
 * server without the endpoint, keeps the inline behavior.
 */
export function normalizeDatasetStorage(value: unknown): DatasetStorage {
  const data = value as Partial<DatasetStorage> | null | undefined;
  if (
    data?.backend === 's3' &&
    typeof data.max_bytes === 'number' &&
    Number.isFinite(data.max_bytes) &&
    data.max_bytes > 0
  ) {
    return { backend: 's3', max_bytes: data.max_bytes };
  }
  return inlineStorage;
}

export const usesObjectStorage = (storage?: DatasetStorage) =>
  storage?.backend === 's3';

/** Per-split byte limit for files the browser sends. */
export const splitUploadLimit = (storage?: DatasetStorage) =>
  usesObjectStorage(storage) ? storage!.max_bytes : maxDatasetBytes;

/** An inline dataset created before versioning reads as a read-only v1. */
export function legacyDatasetVersion(dataset: TrainingDataset): DatasetVersion {
  const counts: Record<DatasetSplit, number> = {
    rows: dataset.row_count,
    validation_rows: dataset.validation_row_count,
    evaluation_rows: dataset.evaluation_row_count
  };
  return {
    id: null,
    dataset_id: dataset.id,
    version: 1,
    storage: 'inline',
    state: 'ready',
    splits: Object.fromEntries(
      datasetSplits
        .filter((split) => counts[split] > 0)
        .map((split) => [
          versionSplitNames[split],
          { sha256: '', size_bytes: 0, row_count: counts[split] }
        ])
    ),
    created_at: dataset.created_at
  };
}

/** Newest first; an empty list falls back to the legacy v1. */
export function datasetVersionList(
  versions: DatasetVersion[] | undefined,
  dataset: TrainingDataset
): DatasetVersion[] {
  if (!versions?.length) return [legacyDatasetVersion(dataset)];
  return [...versions].sort((left, right) => right.version - left.version);
}

export const isReadOnlyVersion = (version: DatasetVersion) =>
  version.storage === 'inline';

export const readyVersions = (versions: DatasetVersion[]) =>
  versions.filter(({ state }) => state === 'ready');

/** The server's latest pointer when it is ready, else the highest ready version. */
export function latestReadyVersion(
  versions: DatasetVersion[],
  latestVersionId?: number | null
): DatasetVersion | undefined {
  const ready = readyVersions(versions);
  return (
    (latestVersionId != null
      ? ready.find(({ id }) => id === latestVersionId)
      : undefined) ??
    ready.reduce<DatasetVersion | undefined>(
      (best, version) =>
        !best || version.version > best.version ? version : best,
      undefined
    )
  );
}

export const versionKey = (version: Pick<DatasetVersion, 'version'>) =>
  version.version;

/**
 * Version a new or copied job starts with. A copied job keeps its version
 * while that version is still ready; otherwise the latest ready one is used and
 * `unavailable` tells the form to warn.
 */
export function initialJobVersion(
  versions: DatasetVersion[],
  latestVersionId?: number | null,
  preferredId?: number | null
): { version?: DatasetVersion; unavailable: boolean } {
  const latest = latestReadyVersion(versions, latestVersionId);
  if (preferredId == null) return { version: latest, unavailable: false };
  const preferred = readyVersions(versions).find(
    ({ id }) => id === preferredId
  );
  return preferred
    ? { version: preferred, unavailable: false }
    : { version: latest, unavailable: true };
}

/** Job payload field; the virtual inline v1 has no id and is omitted. */
export const datasetVersionPayload = (
  version?: Pick<DatasetVersion, 'id'>
): { dataset_version_id?: number } =>
  version?.id == null ? {} : { dataset_version_id: version.id };

/** Version number shown on a job; legacy inline jobs read the implicit v1. */
export function jobDatasetVersion(
  job: Pick<TrainingJob, 'dataset_version' | 'dataset_version_id'>
): number | undefined {
  if (job.dataset_version != null) return job.dataset_version;
  return job.dataset_version_id == null ? 1 : undefined;
}

export const shortSha256 = (sha256: string) => sha256.slice(0, 12);

export function versionSplitRows(
  version: DatasetVersion | undefined,
  split: DatasetSplit
) {
  return version?.splits[versionSplitNames[split]]?.row_count ?? 0;
}

/**
 * A 409 from a version or dataset delete names the jobs or evaluations still
 * using it; that reason is shown as-is. Other failures use `fallback`.
 */
export function datasetDeleteError(
  error: unknown,
  fallback: string
): { conflict: boolean; message: string } {
  const response = isAxiosError(error) ? error.response : undefined;
  const data = response?.data;
  const reason = data?.message ?? data?.error?.message ?? data?.detail;
  const message = typeof reason === 'string' && reason.trim() ? reason : '';
  if (response?.status === 409) {
    return { conflict: true, message: message || fallback };
  }
  return {
    conflict: false,
    message: response && response.status < 500 && message ? message : fallback
  };
}

/** DeleteModal renders its name as HTML; dataset names are user text. */
export const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ]!
  );

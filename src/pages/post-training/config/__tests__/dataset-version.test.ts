import { AxiosError, type AxiosResponse } from 'axios';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  datasetDeleteError,
  datasetVersionList,
  datasetVersionPayload,
  escapeHtml,
  initialJobVersion,
  inlineStorage,
  jobDatasetVersion,
  latestReadyVersion,
  normalizeDatasetStorage,
  splitUploadLimit,
  usesObjectStorage
} from '../dataset-version';
import type { DatasetVersion, TrainingDataset } from '../types';

const dataset: TrainingDataset = {
  id: 7,
  name: 'support',
  row_count: 12,
  validation_row_count: 0,
  evaluation_row_count: 30,
  created_at: '2026-12-01T00:00:00Z'
};

const version = (
  id: number,
  number: number,
  state: DatasetVersion['state'] = 'ready'
): DatasetVersion => ({
  id,
  dataset_id: 7,
  version: number,
  storage: 's3',
  state,
  splits: {
    train: { sha256: 'a'.repeat(64), size_bytes: 2048, row_count: 100 }
  },
  created_at: '2026-12-02T00:00:00Z'
});

const httpError = (status: number, data: unknown) =>
  new AxiosError('failed', String(status), undefined, undefined, {
    status,
    data
  } as AxiosResponse);

test('storage capability falls back to inline unless the server reports s3', () => {
  assert.deepEqual(
    normalizeDatasetStorage({ backend: 's3', max_bytes: 1073741824 }),
    { backend: 's3', max_bytes: 1073741824 }
  );
  assert.equal(normalizeDatasetStorage({ backend: 'inline' }), inlineStorage);
  assert.equal(normalizeDatasetStorage({ backend: 's3' }), inlineStorage);
  assert.equal(normalizeDatasetStorage(undefined), inlineStorage);
  assert.equal(usesObjectStorage(inlineStorage), false);
  assert.equal(splitUploadLimit(inlineStorage), 1024 * 1024);
  assert.equal(
    splitUploadLimit({ backend: 's3', max_bytes: 5 * 1024 ** 3 }),
    5 * 1024 ** 3
  );
});

test('an inline dataset without versions reads as a read-only v1', () => {
  const [legacy] = datasetVersionList([], dataset);
  assert.equal(legacy.id, null);
  assert.equal(legacy.version, 1);
  assert.equal(legacy.storage, 'inline');
  assert.deepEqual(Object.keys(legacy.splits), ['train', 'evaluation']);
  assert.equal(legacy.splits.evaluation?.row_count, 30);
  // The virtual v1 has no id, so a job leaves the version to the server.
  assert.deepEqual(datasetVersionPayload(legacy), {});
});

test('the default version is the latest ready one, newest first', () => {
  const list = datasetVersionList(
    [version(11, 1), version(13, 3, 'deleted'), version(12, 2)],
    dataset
  );
  assert.deepEqual(
    list.map(({ version }) => version),
    [3, 2, 1]
  );
  assert.equal(latestReadyVersion(list)?.version, 2);
  // The server's latest pointer wins while it is ready.
  assert.equal(latestReadyVersion(list, 11)?.version, 1);
  assert.equal(latestReadyVersion(list, 13)?.version, 2);
  assert.deepEqual(initialJobVersion(list, null), {
    version: list[1],
    unavailable: false
  });
  assert.deepEqual(datasetVersionPayload(list[1]), { dataset_version_id: 12 });
});

test('a copied job keeps its version while it is still ready', () => {
  const list = [version(11, 1), version(12, 2), version(13, 3, 'deleted')];
  const kept = initialJobVersion(list, 12, 11);
  assert.equal(kept.version?.id, 11);
  assert.equal(kept.unavailable, false);
  const replaced = initialJobVersion(list, 12, 13);
  assert.equal(replaced.version?.id, 12);
  assert.equal(replaced.unavailable, true);
});

test('job detail shows the recorded version, v1 for legacy inline jobs', () => {
  assert.equal(
    jobDatasetVersion({ dataset_version: 4, dataset_version_id: 9 }),
    4
  );
  assert.equal(jobDatasetVersion({ dataset_version_id: null }), 1);
  assert.equal(jobDatasetVersion({ dataset_version_id: 9 }), undefined);
});

test('a 409 delete shows the server reason; other failures fall back', () => {
  assert.deepEqual(
    datasetDeleteError(
      httpError(409, { message: 'Version 2 is used by running job #14.' }),
      'Could not delete.'
    ),
    { conflict: true, message: 'Version 2 is used by running job #14.' }
  );
  assert.deepEqual(
    datasetDeleteError(httpError(409, { detail: '' }), 'Could not delete.'),
    { conflict: true, message: 'Could not delete.' }
  );
  assert.deepEqual(
    datasetDeleteError(
      httpError(500, { message: 'Traceback' }),
      'Could not delete.'
    ),
    { conflict: false, message: 'Could not delete.' }
  );
  assert.deepEqual(
    datasetDeleteError(new Error('offline'), 'Could not delete.'),
    { conflict: false, message: 'Could not delete.' }
  );
});

test('delete confirmation names are escaped for the HTML message', () => {
  assert.equal(
    escapeHtml(`<b>"a" & 'b'</b>`),
    '&lt;b&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/b&gt;'
  );
});

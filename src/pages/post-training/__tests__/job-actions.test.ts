import assert from 'node:assert/strict';
import test from 'node:test';
import {
  jobActions,
  trainingJobEvaluationPath,
  trainingJobPath
} from '../config/job-actions';
import type { TrainingJob, TrainingState } from '../config/types';

const job = (state: TrainingState, fields: Partial<TrainingJob> = {}) =>
  ({ id: 7, dataset_id: 14, state, ...fields }) as TrainingJob;

test('job actions follow the current attempt state and available outputs', () => {
  const common = ['logs', 'copy', 'evaluate'];
  for (const state of ['queued', 'claimed', 'running'] as const) {
    assert.deepEqual(jobActions(job(state)), [...common, 'cancel']);
  }
  for (const state of ['failed', 'cancelled'] as const) {
    assert.deepEqual(jobActions(job(state)), common);
    assert.deepEqual(jobActions(job(state, { checkpoint: 'saved' })), [
      ...common,
      'resume'
    ]);
  }
  assert.deepEqual(
    jobActions(job('cancelling', { checkpoint: 'saved' })),
    common
  );
  assert.deepEqual(jobActions(job('succeeded')), common);
  assert.deepEqual(jobActions(job('succeeded', { artifact: 'adapter.zip' })), [
    'deploy',
    'download',
    ...common
  ]);
});

test('admins can force cancel attempts that a worker may have abandoned', () => {
  const common = ['logs', 'copy', 'evaluate'];
  for (const state of ['claimed', 'running'] as const) {
    assert.deepEqual(jobActions(job(state), true), [
      ...common,
      'cancel',
      'forceCancel'
    ]);
  }
  assert.deepEqual(jobActions(job('cancelling'), true), [
    ...common,
    'forceCancel'
  ]);
  assert.deepEqual(jobActions(job('cancelling')), common);
  assert.deepEqual(jobActions(job('queued'), true), [...common, 'cancel']);
  assert.deepEqual(jobActions(job('failed'), true), common);
});

test('the logs action opens the logs tab and retains the visible search', () => {
  const route = new URL(
    trainingJobPath(7, '中文 & DPO #2', 'logs'),
    'https://example.test'
  );
  assert.equal(route.pathname, '/models/post-training/7');
  assert.equal(route.searchParams.get('tab'), 'logs');
  assert.equal(route.searchParams.get('backSearch'), '中文 & DPO #2');
  assert.equal(trainingJobPath(7, ''), '/models/post-training/7');
});

test('evaluation only receives available job artifacts and evaluation rows', () => {
  assert.equal(
    trainingJobEvaluationPath(job('running', { artifact: 'stale.zip' })),
    '/models/evaluations/create'
  );
  assert.equal(
    trainingJobEvaluationPath(
      job('succeeded', { artifact: 'adapter.zip', evaluation_row_count: 20 })
    ),
    '/models/evaluations/create?job_id=7&dataset_id=14'
  );
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluationPath, evaluationsListPath } from '..';
import { evaluationTaskActions } from '../task-actions';

const custom = {
  mode: 'custom',
  case_count: 7,
  completed_cases: 0,
  state: 'queued'
} as const;

test('active evaluations expose logs and cancellation, and evidence after progress', () => {
  assert.deepEqual(evaluationTaskActions(custom), ['logs', 'cancel']);
  assert.deepEqual(
    evaluationTaskActions({ ...custom, state: 'running', completed_cases: 1 }),
    ['logs', 'download', 'cancel']
  );
});

test('completed custom tasks expose reuse and download, and failed tasks retain partial evidence', () => {
  const completed = { ...custom, state: 'succeeded', completed_cases: 7 };
  assert.deepEqual(evaluationTaskActions(completed), [
    'logs',
    'reuse',
    'download'
  ]);
  assert.deepEqual(evaluationTaskActions({ ...completed, mode: 'baseline' }), [
    'logs',
    'download'
  ]);
  assert.deepEqual(evaluationTaskActions({ ...completed, state: 'failed' }), [
    'logs',
    'download'
  ]);
});

test('log deep links retain the search and page for the return path', () => {
  const query = { search: ' QA + 林 ', page: 2 };
  const url = new URL(evaluationPath(8, query, 'logs'), 'http://localhost');
  assert.equal(url.pathname, '/models/evaluations/8');
  assert.equal(url.searchParams.get('tab'), 'logs');
  assert.equal(url.searchParams.get('backSearch'), query.search);
  assert.equal(url.searchParams.get('backPage'), '2');
  assert.equal(
    evaluationsListPath(query),
    '/models/evaluations?search=+QA+%2B+%E6%9E%97+&page=2'
  );
  assert.equal(
    evaluationsListPath({ search: '', page: 1 }),
    '/models/evaluations'
  );
});

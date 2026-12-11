import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canChangeCandidate,
  isCandidateComparisonActive
} from '../candidate-run';
import type { CandidateAction, CandidateComparisonRun } from '../types';

const comparisonRun = (
  state: CandidateComparisonRun['state']
): CandidateComparisonRun => ({
  id: 1,
  stage: 'baseline',
  state,
  completed_cases: 0,
  case_count: 100,
  error: null,
  created_at: '2026-12-09T00:00:00Z',
  updated_at: '2026-12-09T00:00:00Z'
});

const evaluated = {
  state: 'evaluated' as const,
  baseline_evaluated: true,
  baseline_ready: true,
  ready: true,
  can_publish: true,
  can_rollback: false,
  route_version: 'route-version'
};
const published = {
  ...evaluated,
  state: 'published' as const,
  can_rollback: true
};

test('only queued and running comparisons are active', () => {
  assert.equal(isCandidateComparisonActive(comparisonRun('queued')), true);
  assert.equal(isCandidateComparisonActive(comparisonRun('running')), true);
  for (const run of [
    undefined,
    null,
    comparisonRun('succeeded'),
    comparisonRun('failed'),
    comparisonRun('cancelled')
  ]) {
    assert.equal(isCandidateComparisonActive(run), false);
  }
});

test('active comparisons block comparison and release actions', () => {
  const actions: CandidateAction[] = ['baseline', 'candidate', 'publish'];
  for (const state of ['queued', 'running'] as const) {
    const comparison_run = comparisonRun(state);
    for (const action of actions) {
      assert.equal(
        canChangeCandidate({ ...evaluated, comparison_run }, action),
        false
      );
    }
    assert.equal(
      canChangeCandidate({ ...published, comparison_run }, 'rollback'),
      false
    );
  }
});

test('terminal comparisons restore otherwise eligible actions', () => {
  for (const state of ['succeeded', 'failed', 'cancelled'] as const) {
    const comparison_run = comparisonRun(state);
    const candidate = { ...evaluated, comparison_run };
    assert.equal(canChangeCandidate(candidate, 'baseline'), true);
    assert.equal(canChangeCandidate(candidate, 'candidate'), true);
    assert.equal(canChangeCandidate(candidate, 'publish'), true);
    assert.equal(
      canChangeCandidate({ ...published, comparison_run }, 'rollback'),
      true
    );
  }
});

test('actions still require the corresponding candidate state and readiness', () => {
  assert.equal(canChangeCandidate(undefined, 'baseline'), false);
  const bound = {
    ...evaluated,
    state: 'bound' as const,
    baseline_evaluated: false
  };
  assert.equal(canChangeCandidate(bound, 'baseline'), true);
  assert.equal(canChangeCandidate(bound, 'candidate'), false);
  assert.equal(canChangeCandidate(bound, 'publish'), false);
  assert.equal(
    canChangeCandidate({ ...bound, baseline_ready: false }, 'baseline'),
    false
  );
  assert.equal(
    canChangeCandidate({ ...evaluated, ready: false }, 'candidate'),
    false
  );
  assert.equal(canChangeCandidate(published, 'candidate'), false);
  assert.equal(
    canChangeCandidate({ ...evaluated, can_publish: false }, 'publish'),
    false
  );
  assert.equal(
    canChangeCandidate({ ...evaluated, route_version: null }, 'publish'),
    false
  );
  assert.equal(
    canChangeCandidate({ ...published, can_rollback: false }, 'rollback'),
    false
  );
  assert.equal(
    canChangeCandidate({ ...published, route_version: null }, 'rollback'),
    false
  );
});

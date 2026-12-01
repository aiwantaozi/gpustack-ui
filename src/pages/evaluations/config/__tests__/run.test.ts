import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildEvaluationInput,
  canReuseResponses,
  estimateBenchmarkCases
} from '../run';
import type { FormData, ListItem } from '../types';

const requestBody = (values: FormData) =>
  JSON.parse(JSON.stringify(buildEvaluationInput(values)));

const judge = {
  name: 'Reference fidelity',
  model_id: 12,
  prompt: 'Compare {{output}} with {{reference}}.',
  min_score: 0,
  max_score: 5,
  pass_threshold: 3
};

test('baseline payload keeps sampling and omits custom dataset and scorers', () => {
  assert.deepEqual(
    requestBody({
      name: '  Public run ',
      mode: 'baseline',
      model_id: 4,
      baseline_model_id: 5,
      benchmark_ids: ['math'],
      dataset_id: 8,
      scorers: ['text'],
      judge,
      sample_percent: 20,
      seed: 0
    }),
    {
      name: 'Public run',
      mode: 'baseline',
      model_id: 4,
      baseline_model_id: 5,
      benchmark_ids: ['math'],
      sample_percent: 20,
      seed: 0
    }
  );
});

test('custom payload keeps all selected scorers and omits benchmark settings', () => {
  assert.deepEqual(
    requestBody({
      name: 'Custom run',
      mode: 'custom',
      model_id: 4,
      dataset_id: 8,
      scorers: ['text', 'json'],
      benchmark_ids: ['math'],
      sample_percent: 20,
      seed: 0,
      temperature: 0
    }),
    {
      name: 'Custom run',
      mode: 'custom',
      model_id: 4,
      dataset_id: 8,
      scorers: ['text', 'json'],
      temperature: 0
    }
  );
});

test('benchmark estimate rounds each selected suite independently', () => {
  assert.equal(
    estimateBenchmarkCases(
      [
        { id: 'math', count: 4 },
        { id: 'language', count: 6 },
        { id: 'coding', count: 100 }
      ],
      ['math', 'language'],
      20
    ),
    3
  );
});

test('a judge-only custom task sends the judge and an empty rule list', () => {
  assert.deepEqual(
    requestBody({
      name: 'Judge only',
      mode: 'custom',
      model_id: 4,
      dataset_id: 8,
      scorers: [],
      judge
    }),
    {
      name: 'Judge only',
      mode: 'custom',
      model_id: 4,
      dataset_id: 8,
      scorers: [],
      judge
    }
  );
});

test('custom tasks can combine a judge with multiple rule scorers', () => {
  const body = requestBody({
    name: 'Combined scoring',
    mode: 'custom',
    model_id: 4,
    dataset_id: 8,
    scorers: ['text', 'numeric'],
    judge
  });
  assert.deepEqual(body.scorers, ['text', 'numeric']);
  assert.deepEqual(body.judge, judge);
});

test('rescoring submits the source and scoring choices without generation options', () => {
  const body = buildEvaluationInput(
    {
      name: ' Rescore ',
      mode: 'custom',
      model_id: 4,
      baseline_model_id: 5,
      dataset_id: 8,
      system_prompt: 'frozen',
      temperature: 1,
      concurrency: 3,
      scorers: ['numeric'],
      judge
    },
    27
  );
  assert.deepEqual(JSON.parse(JSON.stringify(body)), {
    name: 'Rescore',
    mode: 'custom',
    source_task_id: 27,
    concurrency: 3,
    scorers: ['numeric'],
    judge
  });
});

test('the report offers rescoring for successful custom runs with saved cases', () => {
  const source: ListItem = {
    id: 27,
    name: 'Source',
    mode: 'custom',
    state: 'succeeded',
    model_id: 4,
    case_count: 2,
    completed_cases: 2,
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z'
  };
  assert.equal(canReuseResponses(source), true);
  assert.equal(canReuseResponses({ ...source, mode: 'baseline' }), false);
  assert.equal(canReuseResponses({ ...source, state: 'cancelled' }), false);
  assert.equal(canReuseResponses({ ...source, state: 'failed' }), false);
  assert.equal(canReuseResponses({ ...source, completed_cases: 1 }), false);
  assert.equal(
    canReuseResponses({ ...source, completed_cases: 0, case_count: 0 }),
    false
  );
});

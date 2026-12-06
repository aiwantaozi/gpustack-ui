import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  armCoverage,
  armErrorCounts,
  buildComparisonRows,
  buildMetricRows,
  formatPValue,
  formatPercent,
  isIncompleteSuccess,
  isIncompleteSummary,
  isLegacyArm,
  isLegacySummary,
  isLowCoverage
} from '../summary';
import type { MetricComparison, ModelSummary } from '../types';

const legacyArm: ModelSummary = {
  model_id: 1,
  scored_cases: 8,
  error_cases: 2,
  scores: { accuracy: 0.75 },
  score_counts: { accuracy: 8 }
};

const arm: ModelSummary = {
  model_id: 1,
  scored_cases: 8,
  error_cases: 2,
  scores: { accuracy: 0.75 },
  score_counts: { accuracy: 8 },
  planned_cases: 10,
  coverage: 0.8,
  error_counts: { timeout: 1, inference_error: 1, unscored: 0, judge_error: 0 },
  primary_scores: { accuracy: 0.6 },
  planned_counts: { accuracy: 10 },
  metric_coverage: { accuracy: 0.8 }
};

test('legacy summary degrades to valid-only numbers without coverage', () => {
  const summary = { models: [legacyArm], suites: [], paired_cases: 0 };
  assert.equal(isLegacySummary(summary), true);
  assert.equal(isLegacySummary(null), false);
  assert.equal(isLegacySummary({ ...summary, planned_cases: 10 }), false);
  assert.equal(isLegacyArm(legacyArm), true);
  assert.equal(armCoverage(legacyArm), null);
  assert.equal(isLowCoverage(legacyArm, 0.9), false);
  assert.deepEqual(armErrorCounts(legacyArm), {
    timeout: 0,
    inference_error: 0,
    unscored: 0,
    judge_error: 0
  });
  assert.deepEqual(buildMetricRows(legacyArm), [
    {
      metric: 'accuracy',
      primary: null,
      validOnly: 0.75,
      scored: 8,
      planned: null,
      coverage: null
    }
  ]);
});

test('metric rows keep primary and valid-only means apart', () => {
  assert.deepEqual(buildMetricRows(arm), [
    {
      metric: 'accuracy',
      primary: 0.6,
      validOnly: 0.75,
      scored: 8,
      planned: 10,
      coverage: 0.8
    }
  ]);
  assert.deepEqual(
    buildMetricRows({
      ...arm,
      primary_scores: { accuracy: 0.6, judge_pass: 0 },
      metric_coverage: undefined
    }).map(({ metric, coverage, validOnly }) => ({
      metric,
      coverage,
      validOnly
    })),
    [
      { metric: 'accuracy', coverage: 0.8, validOnly: 0.75 },
      { metric: 'judge_pass', coverage: null, validOnly: null }
    ]
  );
});

test('incomplete detection only flags explicit incomplete summaries', () => {
  assert.equal(isIncompleteSummary({ incomplete: true }), true);
  assert.equal(isIncompleteSummary({ incomplete: false }), false);
  assert.equal(isIncompleteSummary(undefined), false);
  assert.equal(
    isIncompleteSuccess({ state: 'succeeded', summary: { incomplete: true } }),
    true
  );
  assert.equal(
    isIncompleteSuccess({ state: 'failed', summary: { incomplete: true } }),
    false
  );
  assert.equal(
    isIncompleteSuccess({ state: 'succeeded', summary: null }),
    false
  );
});

test('low coverage checks the arm and each metric against the threshold', () => {
  assert.equal(armCoverage(arm), 0.8);
  assert.equal(armCoverage({ ...arm, coverage: undefined }), 0.8);
  assert.equal(isLowCoverage(arm, 0.9), true);
  assert.equal(isLowCoverage(arm, 0.8), false);
  assert.equal(isLowCoverage(arm, undefined), false);
  assert.equal(
    isLowCoverage(
      {
        ...arm,
        coverage: 1,
        metric_coverage: { accuracy: 1, judge_pass: 0.5 }
      },
      0.9
    ),
    true
  );
});

test('coverage and p values format with explicit fallbacks', () => {
  assert.equal(formatPercent(0.925), '92.5%');
  assert.equal(formatPercent(1), '100%');
  assert.equal(formatPercent(0.12345, 'en-US', 2), '12.35%');
  assert.equal(formatPercent(null), '—');
  assert.equal(formatPercent(Number.NaN), '—');
  assert.equal(formatPValue(0.04213), '0.0421');
  assert.equal(formatPValue(0.0001), '< 0.001');
  assert.equal(formatPValue(null), '—');
});

const comparison = (
  overrides: Partial<MetricComparison>
): MetricComparison => ({
  metric: 'accuracy',
  kind: 'binary',
  method: 'mcnemar_exact_newcombe',
  paired_cases: 90,
  baseline_mean: 0.6,
  candidate_mean: 0.67,
  diff: 0.07,
  ci95: [-0.012, 0.153],
  p_value: 0.031,
  wins: 12,
  losses: 6,
  ties: 72,
  ...overrides
});

test('comparison rows report binary differences in percentage points', () => {
  assert.deepEqual(buildComparisonRows([comparison({})]), [
    {
      metric: 'accuracy',
      kind: 'binary',
      method: 'mcnemar_exact_newcombe',
      unit: 'pp',
      pairedCases: 90,
      baselineMean: 0.6,
      candidateMean: 0.67,
      diff: 7,
      ci95: [-1.2, 15.3],
      pValue: 0.031,
      signTestPValue: null,
      wins: 12,
      losses: 6,
      ties: 72
    }
  ]);
});

test('comparison rows keep continuous values and nulls, skip instruction-level metrics', () => {
  const rows = buildComparisonRows([
    comparison({
      metric: 'judge_score',
      kind: 'continuous',
      method: 'paired_bootstrap',
      paired_cases: 0,
      baseline_mean: null,
      candidate_mean: null,
      diff: null,
      ci95: null,
      p_value: null,
      sign_test_p_value: null,
      wins: 0,
      losses: 0,
      ties: 0
    }),
    comparison({ metric: 'instruction_level_strict_accuracy' }),
    comparison({
      metric: 'numeric',
      kind: 'continuous',
      method: 'paired_bootstrap',
      diff: 0.25,
      ci95: [0.1, 0.4],
      sign_test_p_value: 0.2
    })
  ]);
  assert.deepEqual(
    rows.map(({ metric, unit, diff, ci95, pValue, signTestPValue }) => ({
      metric,
      unit,
      diff,
      ci95,
      pValue,
      signTestPValue
    })),
    [
      {
        metric: 'judge_score',
        unit: 'value',
        diff: null,
        ci95: null,
        pValue: null,
        signTestPValue: null
      },
      {
        metric: 'numeric',
        unit: 'value',
        diff: 0.25,
        ci95: [0.1, 0.4],
        pValue: 0.031,
        signTestPValue: 0.2
      }
    ]
  );
  assert.deepEqual(buildComparisonRows(undefined), []);
});

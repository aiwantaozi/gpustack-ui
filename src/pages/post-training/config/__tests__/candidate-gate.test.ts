import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  candidateGateStats,
  formatPercent,
  formatPoints,
  formatPValue,
  gateHelpValues,
  gateReasonText
} from '../candidate-gate';
import type { CandidateComparison } from '../types';

const legacy: CandidateComparison = {
  evaluated: 40,
  baseline_correct: 20,
  candidate_correct: 24,
  minimum_cases: 30,
  passed: false,
  critical_regressions: 1
};

test('a comparison recorded before the McNemar gate leaves every statistic empty', () => {
  assert.deepEqual(candidateGateStats(legacy), {
    evaluated: 40,
    paired: undefined,
    b: undefined,
    c: undefined,
    pValue: undefined,
    diff: undefined,
    ciLow: undefined,
    ciHigh: undefined,
    invalid: undefined,
    invalidRatio: undefined,
    minimumPairs: 30,
    alpha: undefined,
    maxInvalidRatio: undefined,
    reasons: []
  });
});

test('a McNemar comparison formats p, the signed difference, its CI and the thresholds', () => {
  const stats = candidateGateStats({
    ...legacy,
    passed: true,
    policy: 'mcnemar_exact_v1',
    paired: 38,
    invalid: 2,
    invalid_ratio: 2 / 40,
    b: 2,
    c: 11,
    p_value: 0.011230468,
    diff: 0.2368,
    ci95: [-0.0004, 0.41],
    alpha: 0.05,
    max_invalid_ratio: 0.1,
    reasons: []
  });
  assert.equal(stats.paired, 38);
  assert.equal(stats.pValue, '0.0112');
  assert.equal(stats.diff, '+23.7');
  assert.equal(stats.ciLow, '0');
  assert.equal(stats.ciHigh, '+41');
  assert.equal(stats.invalidRatio, '5%');
  assert.equal(stats.alpha, '0.05');
  assert.equal(stats.maxInvalidRatio, '10%');
});

test('formatters reject missing values and keep tiny p-values readable', () => {
  assert.equal(formatPValue(null), undefined);
  assert.equal(formatPValue(Number.NaN), undefined);
  assert.equal(formatPValue(0.00001), '< 0.001');
  assert.equal(formatPValue(1), '1');
  assert.equal(formatPoints(-0.125), '-12.5');
  assert.equal(formatPoints(undefined), undefined);
  assert.equal(formatPercent(0.0667), '6.7%');
});

test('known reason codes map to locale ids with formatted values', () => {
  assert.deepEqual(
    gateReasonText({
      code: 'invalid_ratio',
      message: '5 of 40 cases could not be scored',
      params: { invalid: 5, evaluated: 40, ratio: 0.125, max_ratio: 0.1 }
    }),
    {
      id: 'postTraining.candidate.gate.reason.invalid_ratio',
      values: { invalid: 5, evaluated: 40, ratio: '12.5%', maxRatio: '10%' }
    }
  );
  assert.deepEqual(
    gateReasonText({
      code: 'not_significant',
      message: 'not significant',
      params: { p_value: 0.0898, alpha: 0.05 }
    }),
    {
      id: 'postTraining.candidate.gate.reason.not_significant',
      values: { pValue: '0.0898', alpha: '0.05' }
    }
  );
});

test('unknown codes and incomplete params fall back to the server message', () => {
  assert.deepEqual(
    gateReasonText({ code: 'future_rule', message: 'Server text', params: {} }),
    { text: 'Server text' }
  );
  assert.deepEqual(
    gateReasonText({
      code: 'not_better',
      message: 'Candidate is not better',
      params: { b: 3, c: null }
    }),
    { text: 'Candidate is not better' }
  );
});

test('the rule description prefers server thresholds and falls back to defaults', () => {
  assert.deepEqual(
    gateHelpValues({
      enabled: true,
      minimum_cases: 30,
      gate: {
        minimum_pairs: 50,
        alpha: 0.01,
        max_invalid_ratio: 0.2,
        policy: 'mcnemar_exact_v1'
      }
    }),
    { count: 50, alpha: '0.01', invalid: '20%' }
  );
  assert.deepEqual(gateHelpValues({ enabled: true, minimum_cases: 30 }), {
    count: 30,
    alpha: '0.05',
    invalid: '10%'
  });
});

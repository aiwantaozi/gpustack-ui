import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mock, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CandidateComparison } from '../../config/types';

const require = createRequire(import.meta.url);
const {
  default: messages
} = require('../../../../locales/en-US/post-training.ts');
const { createIntl } = require(
  require.resolve('react-intl', {
    paths: [require.resolve('@umijs/plugins/package.json')]
  })
);
const intl = createIntl({ locale: 'en-US', messages });
mock.module('@umijs/max', { namedExports: { useIntl: () => intl } });

const { default: CandidateGateDetails, CandidateGateReasons } =
  await import('../candidate-gate.tsx');
const details = (comparison: CandidateComparison) =>
  renderToStaticMarkup(createElement(CandidateGateDetails, { comparison }));
const reasons = (comparison: CandidateComparison) =>
  renderToStaticMarkup(createElement(CandidateGateReasons, { comparison }));

const legacy: CandidateComparison = {
  evaluated: 40,
  baseline_correct: 20,
  candidate_correct: 24,
  minimum_cases: 30,
  passed: false
};

test('a legacy comparison renders placeholders instead of statistics', () => {
  const html = details(legacy);
  assert.match(html, /Paired valid cases \(n\)/);
  assert.equal(html.match(/—/g)?.length, 7);
  assert.match(html, /n ≥ 30 · p &lt; — · unscorable ≤ —/);
  assert.equal(reasons(legacy), '');
});

test('a McNemar comparison shows n, b/c, p, the difference with CI and localized reasons', () => {
  const comparison: CandidateComparison = {
    ...legacy,
    paired: 36,
    invalid: 4,
    invalid_ratio: 0.1,
    b: 5,
    c: 9,
    p_value: 0.212,
    diff: 0.1111,
    ci95: [-0.05, 0.27],
    alpha: 0.05,
    max_invalid_ratio: 0.1,
    reasons: [
      {
        code: 'not_significant',
        message: 'p=0.212 is not below 0.05',
        params: { p_value: 0.212, alpha: 0.05 }
      },
      { code: 'future_rule', message: 'Server-only rule', params: {} }
    ]
  };
  const html = details(comparison);
  assert.match(html, /36 of 40/);
  assert.match(html, /5 \/ 9/);
  assert.match(html, /0\.212/);
  assert.match(html, /\+11\.1 pp \(95% CI -5 to \+27 pp\)/);
  assert.match(html, /4 \(10%\)/);
  assert.match(html, /n ≥ 30 · p &lt; 0\.05 · unscorable ≤ 10%/);
  const reasonHtml = reasons(comparison);
  assert.match(
    reasonHtml,
    /The improvement is not significant: McNemar p = 0\.212, which must be below 0\.05\./
  );
  assert.match(reasonHtml, /Server-only rule/);
});

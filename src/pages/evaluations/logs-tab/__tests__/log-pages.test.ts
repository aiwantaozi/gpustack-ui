import assert from 'node:assert/strict';
import test from 'node:test';
import type { EvaluationLogPage } from '../../config/types';
import { mergeLogPage } from '../log-pages';

function page(ids: number[], next_before: number | null): EvaluationLogPage {
  return {
    items: ids.map((id) => ({
      id,
      created_at: '2026-12-01T12:00:00Z',
      level: 'info',
      event: 'batch_completed',
      details: {}
    })),
    next_before
  };
}

test('refresh preserves earlier pages and deduplicates overlapping entries', () => {
  const latest = mergeLogPage(undefined, page([30, 40], 30));
  const withHistory = mergeLogPage(latest, page([10, 20], null), 30);
  const refreshed = mergeLogPage(withHistory, page([40, 50], 40));

  assert.deepEqual(
    refreshed.items.map(({ id }) => id),
    [10, 20, 30, 40, 50]
  );
  assert.equal(refreshed.nextBefore, undefined);
});

test('load earlier bridges an unseen interval before continuing older history', () => {
  const initial = mergeLogPage(undefined, page([30, 40], 30));
  const refreshed = mergeLogPage(initial, page([70, 80], 70));

  assert.equal(refreshed.nextBefore, 70);

  const bridged = mergeLogPage(refreshed, page([40, 50, 60], 40), 70);
  assert.deepEqual(
    bridged.items.map(({ id }) => id),
    [30, 40, 50, 60, 70, 80]
  );
  assert.equal(bridged.nextBefore, 30);
});

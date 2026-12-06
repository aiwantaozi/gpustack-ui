import assert from 'node:assert/strict';
import test from 'node:test';
import {
  executorLabel,
  shortImageDigest,
  trainingErrorAdvice,
  trainingErrorCategories,
  trainingErrorCategory
} from '../config/training-error';
import type { TrainingErrorCategory, TrainingJob } from '../config/types';

const job = (error_category?: string | null, error: string | null = 'boom') =>
  ({
    error,
    error_category: error_category as TrainingErrorCategory
  }) as TrainingJob;

test('error categories map to themselves and unknown values to unknown', () => {
  for (const category of trainingErrorCategories) {
    assert.equal(trainingErrorCategory(job(category)), category);
    assert.ok(trainingErrorAdvice[category].length > 0);
  }
  assert.equal(trainingErrorCategory(job('disk_full')), 'unknown');
  assert.equal(trainingErrorCategory(job(null)), undefined);
  assert.equal(trainingErrorCategory(job(undefined, null)), undefined);
});

test('OOM and lost workers get actionable advice', () => {
  assert.deepEqual(trainingErrorAdvice.oom, [
    'reduceBatch',
    'reduceLength',
    'gradientCheckpointing',
    'moreMemory',
    'copyRetry'
  ]);
  assert.deepEqual(trainingErrorAdvice.worker_lost, ['workerResume']);
});

test('executor version and image digest have a short display form', () => {
  assert.equal(
    executorLabel({ name: 'ms-swift', version: '4.6.1' }),
    'ms-swift 4.6.1'
  );
  assert.equal(
    shortImageDigest(`sha256:${'0123456789abcdef'.repeat(4)}`),
    'sha256:0123456789ab'
  );
  assert.equal(shortImageDigest('abcdef0123456789'), 'abcdef012345');
  assert.equal(shortImageDigest(null), undefined);
});

import dayjs from 'dayjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  hasPortableCheckpoint,
  outputTime,
  storedCheckpoint
} from '../training-outputs';
import type { TrainingJob, TrainingOutput } from '../types';

const output = (fields: Partial<TrainingOutput> = {}): TrainingOutput => ({
  id: 1,
  attempt: 1,
  kind: 'checkpoint',
  name: 'checkpoints/checkpoint-6',
  step: 6,
  state: 'ready',
  storage: 's3',
  size_bytes: 1024,
  file_count: 4,
  manifest_sha256: 'a'.repeat(64),
  current: true,
  created_at: '2026-12-08T10:00:00Z',
  completed_at: '2026-12-08T10:01:00Z',
  ...fields
});

const job = (fields: Partial<TrainingJob> = {}) =>
  ({
    recipe: 'sft',
    checkpoint: 'checkpoints/checkpoint-6',
    model_source: 'huggingface',
    ...fields
  }) as TrainingJob;

test('only the ready current checkpoint counts as stored', () => {
  const stored = output();
  assert.equal(storedCheckpoint(job(), [stored]), stored);
  assert.equal(storedCheckpoint(job(), []), undefined);
  assert.equal(
    storedCheckpoint(job({ checkpoint: null }), [stored]),
    undefined
  );
  for (const other of [
    output({ state: 'uploading' }),
    output({ current: false }),
    output({ kind: 'artifact', name: 'checkpoints/checkpoint-6' }),
    output({ name: 'checkpoints/checkpoint-3' })
  ]) {
    assert.equal(storedCheckpoint(job(), [other]), undefined);
  }
  assert.equal(
    storedCheckpoint(job(), [output({ id: 2, state: 'uploading' }), stored]),
    stored
  );
});

test('checkpoint portability follows the server rule', () => {
  const outputs = [output()];
  assert.equal(hasPortableCheckpoint(job(), outputs), true);
  assert.equal(
    hasPortableCheckpoint(job({ model_source: null }), outputs),
    true
  );
  assert.equal(hasPortableCheckpoint(job(), []), false);
  assert.equal(
    hasPortableCheckpoint(job({ model_source: 'modelscope' }), outputs),
    false
  );
  assert.equal(
    hasPortableCheckpoint(
      job({ recipe: 'opd', teacher_model_source: 'modelscope' }),
      outputs
    ),
    false
  );
  assert.equal(
    hasPortableCheckpoint(job({ teacher_model_source: 'modelscope' }), outputs),
    true
  );
});

test('output time prefers completion over registration', () => {
  assert.equal(
    outputTime(output()),
    dayjs('2026-12-08T10:01:00Z').format('YYYY-MM-DD HH:mm:ss')
  );
  assert.equal(
    outputTime(output({ state: 'uploading', completed_at: null })),
    dayjs('2026-12-08T10:00:00Z').format('YYYY-MM-DD HH:mm:ss')
  );
});

test('output time shows a placeholder when no timestamp is available', () => {
  assert.equal(
    outputTime(output({ created_at: null, completed_at: null })),
    '—'
  );
});

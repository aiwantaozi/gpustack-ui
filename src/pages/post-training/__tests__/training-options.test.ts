import assert from 'node:assert/strict';
import test from 'node:test';
import {
  trainingOptionGroups,
  trainingOptionMessage
} from '../config/training-options';

test('DPO includes optimizer, LoRA and preference parameters', () => {
  const keys = trainingOptionGroups.dpo.flatMap(({ fields }) =>
    fields.map(({ key }) => key)
  );
  assert.deepEqual(keys, [
    'learning_rate',
    'per_device_train_batch_size',
    'gradient_accumulation_steps',
    'lora_rank',
    'lora_alpha',
    'max_length',
    'beta'
  ]);
  assert.equal(trainingOptionMessage('dpo', 'beta'), 'postTraining.dpo.beta');
  assert.equal(trainingOptionMessage('opd', 'beta'), 'postTraining.opd.beta');
});

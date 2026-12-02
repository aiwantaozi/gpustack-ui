import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTokenizerPreviewInput } from '../tokenizer-preview';
import type { DpoTrainingOptions } from '../types';

const dpoOptions: DpoTrainingOptions = {
  learning_rate: 0.0001,
  per_device_train_batch_size: 1,
  gradient_accumulation_steps: 2,
  lora_rank: 4,
  lora_alpha: 8,
  max_length: 512,
  beta: 0.1
};

test('preview sends the same normalized local model and options as the DPO job', () => {
  assert.deepEqual(
    buildTokenizerPreviewInput({
      recipe: 'dpo',
      baseModel: { source: 'local_path', id: ' /models/test ' },
      datasetId: 8,
      clusterId: 2,
      dpoOptions
    }),
    {
      recipe: 'dpo',
      model_id: '/models/test',
      model_source: 'local_path',
      dataset_id: 8,
      cluster_id: 2,
      dpo_options: dpoOptions
    }
  );
});

test('recipe default local paths stay configured and SFT omits preference options', () => {
  assert.deepEqual(
    buildTokenizerPreviewInput({
      recipe: 'sft-lora',
      baseModel: { source: 'configured', id: '/models/configured' },
      datasetId: 1,
      dpoOptions
    }),
    {
      recipe: 'sft-lora',
      model_id: '/models/configured',
      dataset_id: 1
    }
  );
});

test('Hub models, malformed local directories, missing datasets and unsupported recipes cannot trigger a preview', () => {
  const local = { source: 'local_path', id: '/models/base' } as const;
  const hub = { source: 'huggingface', id: 'org/model' } as const;
  const defaultHub = { source: 'configured', id: 'org/model' } as const;
  assert.equal(
    buildTokenizerPreviewInput({
      recipe: 'opd',
      baseModel: local,
      datasetId: 1
    }),
    undefined
  );
  assert.equal(
    buildTokenizerPreviewInput({ recipe: 'sft-lora', baseModel: local }),
    undefined
  );
  for (const baseModel of [hub, defaultHub, { ...local, id: '/models/../a' }]) {
    assert.equal(
      buildTokenizerPreviewInput({
        recipe: 'sft-lora',
        baseModel,
        datasetId: 1
      }),
      undefined
    );
  }
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTokenizerPreviewInput } from '../tokenizer-preview';

// The preview only needs the sequence limit from training_options.
const trainingOptions = { max_length: 8192 };

test('preview sends the same normalized local model and options as the DPO job', () => {
  assert.deepEqual(
    buildTokenizerPreviewInput({
      recipe: 'dpo',
      baseModel: { source: 'local_path', id: ' /models/test ' },
      datasetId: 8,
      clusterId: 2,
      trainingOptions
    }),
    {
      recipe: 'dpo',
      model_id: '/models/test',
      model_source: 'local_path',
      dataset_id: 8,
      cluster_id: 2,
      training_options: trainingOptions
    }
  );
});

test('recipe default local paths stay configured and SFT sends its sequence limit', () => {
  assert.deepEqual(
    buildTokenizerPreviewInput({
      recipe: 'sft-lora',
      baseModel: { source: 'configured', id: '/models/configured' },
      datasetId: 1,
      trainingOptions
    }),
    {
      recipe: 'sft-lora',
      model_id: '/models/configured',
      dataset_id: 1,
      training_options: trainingOptions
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

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  configuredModelSelections,
  hasTrainingSnapshot,
  isTrainingRepository,
  modelSelectionError,
  modelSelectionPayload
} from '../config/model-selection';

test('configured OPD models display their IDs and submit using recipe defaults', () => {
  const selections = configuredModelSelections({
    id: 'opd',
    name: 'OPD',
    model_id: 'Qwen/student',
    teacher_model_id: '/models/teacher'
  });
  assert.deepEqual(selections, {
    baseModel: { source: 'configured', id: 'Qwen/student' },
    teacherModel: { source: 'configured', id: '/models/teacher' }
  });
  assert.deepEqual(modelSelectionPayload('opd', selections), {
    model_id: 'Qwen/student'
  });
  assert.equal(modelSelectionError(selections.teacherModel, true), undefined);
});

test('OPD without a configured teacher requires an explicit selection', () => {
  const selections = configuredModelSelections({
    id: 'opd',
    name: 'OPD',
    model_id: 'Qwen/student'
  });
  assert.equal(selections.teacherModel, undefined);
  assert.equal(
    modelSelectionError(selections.teacherModel, true),
    'teacherRequired'
  );
});

test('model overrides submit independently and only OPD includes a teacher', () => {
  const selections = {
    baseModel: { source: 'modelscope', id: '  Qwen/student  ' },
    teacherModel: { source: 'local_path', id: '/models/teacher' }
  } as const;

  assert.deepEqual(modelSelectionPayload('opd', selections), {
    model_id: 'Qwen/student',
    model_source: 'modelscope',
    teacher_model_id: '/models/teacher',
    teacher_model_source: 'local_path'
  });
  assert.deepEqual(modelSelectionPayload('dpo', selections), {
    model_id: 'Qwen/student',
    model_source: 'modelscope'
  });
});

test('explicit inputs accept repository IDs and absolute worker directories', () => {
  assert.equal(
    modelSelectionError({ source: 'huggingface', id: 'Qwen/Qwen3-4B' }),
    undefined
  );
  assert.equal(
    modelSelectionError({ source: 'huggingface', id: 'gpt2' }),
    'invalidRepository'
  );
  assert.equal(
    modelSelectionError({ source: 'modelscope', id: 'gpt2' }),
    'invalidRepository'
  );
  assert.equal(
    modelSelectionError({
      source: 'huggingface',
      id: 'https://huggingface.co/Qwen/Qwen3-4B'
    }),
    'invalidRepository'
  );
  assert.equal(
    modelSelectionError({ source: 'huggingface', id: 'Qwen/Qwen3-4B-GGUF' }),
    'invalidRepository'
  );
  assert.equal(
    modelSelectionError({ source: 'local_path', id: '/mnt/Model Store/qwen' }),
    undefined
  );
  assert.equal(
    modelSelectionError({ source: 'local_path', id: './qwen' }),
    'invalidPath'
  );
  assert.equal(
    modelSelectionError({ source: 'local_path', id: '/mnt/model.gguf/' }),
    'invalidPath'
  );
  assert.equal(
    modelSelectionError({ source: 'local_path', id: '/mnt/../qwen' }),
    'invalidPath'
  );
  assert.equal(
    modelSelectionError({ source: 'local_path', id: '  ' }),
    'invalidPath'
  );
  for (const id of ['/mnt//qwen', '/mnt/qwen%20', '/mnt/qwen\\weights']) {
    assert.equal(
      modelSelectionError({ source: 'local_path', id }),
      'invalidPath'
    );
  }
});

test('browser excludes GGUF listings and accepts root training weights', () => {
  assert.equal(isTrainingRepository({ name: 'org/model-GGUF' }), false);
  assert.equal(
    isTrainingRepository({ name: 'org/model', tags: ['GGUF'] }),
    false
  );
  assert.equal(
    isTrainingRepository({ name: 'org/model', libraries: ['GGUF'] }),
    false
  );
  assert.equal(isTrainingRepository({ name: 'org/model' }), true);
  assert.equal(
    hasTrainingSnapshot([
      'config.json',
      'model.safetensors.index.json',
      'model-00001-of-00002.safetensors',
      'model-00002-of-00002.safetensors'
    ]),
    true
  );
  assert.equal(hasTrainingSnapshot(['config.json', 'model.safetensors']), true);
  assert.equal(
    hasTrainingSnapshot(['config.json', 'model-00001-of-00002.safetensors']),
    false
  );
  assert.equal(
    hasTrainingSnapshot(['config.json', 'pytorch_model.bin']),
    false
  );
  assert.equal(hasTrainingSnapshot(['config.json', 'model.gguf']), false);
  assert.equal(
    hasTrainingSnapshot(['config.json', 'adapter_model.safetensors']),
    false
  );
  assert.equal(
    hasTrainingSnapshot(['config.json', 'other/model.safetensors']),
    false
  );
  assert.equal(hasTrainingSnapshot(['model.safetensors']), false);
});

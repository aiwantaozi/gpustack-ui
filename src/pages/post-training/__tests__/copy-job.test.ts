import assert from 'node:assert/strict';
import test from 'node:test';
import {
  copiedJobModelSelections,
  modelSelectionPayload
} from '../config/model-selection';
import type { TrainingJob, TrainingRecipe } from '../config/types';

test('copy preserves the recorded models after recipe defaults change', () => {
  const job = {
    recipe: 'opd',
    model_id: '/models/requested/student',
    teacher_model_id: 'owner/original-teacher',
    teacher_model_source: 'modelscope'
  } as TrainingJob;
  const recipe: TrainingRecipe = {
    id: 'opd',
    name: 'OPD',
    model_id: 'owner/new-default',
    teacher_model_id: 'owner/new-teacher'
  };
  const values = copiedJobModelSelections(job, recipe);
  assert.deepEqual(modelSelectionPayload('opd', values), {
    model_source: 'local_path',
    model_id: '/models/requested/student',
    teacher_model_id: 'owner/original-teacher',
    teacher_model_source: 'modelscope'
  });
});

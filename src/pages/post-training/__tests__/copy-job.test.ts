import assert from 'node:assert/strict';
import test from 'node:test';
import {
  copiedJobModelSelections,
  modelSelectionPayload
} from '../config/model-selection';
import {
  copiedTrainingForm,
  copiedVllmRollout,
  defaultOomRetryLimit,
  oomRetryLimit,
  oomRetryProgress,
  trainingOptionDefaults,
  trainingPayload
} from '../config/training-options';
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

test('copy restores resolved training_options, GPU count and epoch length', () => {
  const job = {
    recipe: 'grpo',
    max_steps: null,
    gpu_count: 4,
    training_options: {
      ...trainingOptionDefaults('grpo'),
      num_train_epochs: 3,
      num_generations: 4,
      target_modules: ['q_proj', 'k_proj']
    }
  } as unknown as TrainingJob;
  const form = copiedTrainingForm(job);
  assert.equal(form.gpu_count, 4);
  assert.equal(form.length_mode, 'epochs');
  assert.equal(form.num_train_epochs, 3);
  assert.equal(form.max_steps, undefined);
  assert.deepEqual(form.training_options.target_modules, ['q_proj', 'k_proj']);
  assert.ok(!('num_train_epochs' in form.training_options));

  const payload = trainingPayload('grpo', form);
  assert.ok(!('max_steps' in payload));
  // vLLM memory is not sent while vLLM rollout is off.
  const { vllm_gpu_memory_utilization: _vllm, ...expected } =
    job.training_options!;
  assert.deepEqual(payload.training_options, expected);
});

test('copy converts legacy dpo_options and opd_options from older jobs', () => {
  const dpo = copiedTrainingForm({
    recipe: 'dpo',
    max_steps: 40,
    dpo_options: {
      learning_rate: 0.0002,
      per_device_train_batch_size: 2,
      gradient_accumulation_steps: 4,
      lora_rank: 16,
      lora_alpha: 16,
      max_length: 1024,
      beta: 0.2
    }
  } as TrainingJob);
  assert.equal(dpo.gpu_count, 1);
  assert.equal(dpo.length_mode, 'steps');
  assert.equal(dpo.max_steps, 40);
  assert.deepEqual(trainingPayload('dpo', dpo).training_options, {
    ...trainingOptionDefaults('dpo'),
    learning_rate: 0.0002,
    per_device_train_batch_size: 2,
    gradient_accumulation_steps: 4,
    lora_rank: 16,
    lora_alpha: 16,
    max_length: 1024,
    beta: 0.2
  });

  // top_p is no longer an OPD option and is dropped.
  const opd = copiedTrainingForm({
    recipe: 'opd',
    max_steps: 5,
    opd_options: {
      learning_rate: 0.00002,
      per_device_train_batch_size: 1,
      gradient_accumulation_steps: 1,
      lora_rank: 8,
      lora_alpha: 16,
      max_completion_length: 96,
      temperature: 1,
      top_p: 0.9,
      beta: 0.5
    }
  } as TrainingJob);
  assert.ok(!('top_p' in opd.training_options));
  assert.equal(opd.training_options.max_completion_length, 96);
  assert.equal(opd.training_options.lmbda, 1);

  // Without any recorded options a job copies the recipe defaults.
  const sft = copiedTrainingForm({ recipe: 'sft-lora' } as TrainingJob);
  assert.equal(sft.max_steps, 5);
  assert.deepEqual(
    trainingPayload('sft-lora', sft).training_options,
    trainingOptionDefaults('sft-lora')
  );
});

test('copy turns off vLLM rollout, which the current image lacks', () => {
  const job = {
    recipe: 'agentic-grpo',
    max_steps: 10,
    training_options: {
      ...trainingOptionDefaults('agentic-grpo'),
      use_vllm: true,
      vllm_gpu_memory_utilization: 0.6
    }
  } as unknown as TrainingJob;
  assert.equal(copiedVllmRollout(job), true);
  const form = copiedTrainingForm(job);
  assert.equal(form.training_options.use_vllm, false);
  const options = trainingPayload('agentic-grpo', form).training_options!;
  assert.equal(options.use_vllm, false);
  assert.ok(!('vllm_gpu_memory_utilization' in options));
  assert.equal(
    copiedVllmRollout({ training_options: { use_vllm: false } } as TrainingJob),
    false
  );
  // Server defaults cannot turn vLLM rollout on either.
  assert.equal(
    trainingOptionDefaults('grpo', { use_vllm: true }).use_vllm,
    false
  );
});

test('copy carries the OOM retry limit and older jobs use the default', () => {
  assert.equal(oomRetryLimit({ oom_retry_limit: 0 }), 0);
  assert.equal(oomRetryLimit({ oom_retry_limit: 3 }), 3);
  assert.equal(oomRetryLimit({}), defaultOomRetryLimit);
  assert.equal(oomRetryLimit(undefined), 1);
});

test('OOM retry progress shows retries done over the limit', () => {
  assert.equal(oomRetryProgress({ oom_retries: 1, oom_retry_limit: 2 }), '1/2');
  assert.equal(oomRetryProgress({ oom_retry_limit: 0 }), '0/0');
  // Responses from older servers lack both fields.
  assert.equal(oomRetryProgress({}), '0/1');
});

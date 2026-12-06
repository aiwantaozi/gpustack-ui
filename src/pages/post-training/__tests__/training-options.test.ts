import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advancedSections,
  defaultTrainingForm,
  generationBatchIssue,
  optionFields,
  optionMessageId,
  targetModulesError,
  targetModulesFromForm,
  trainingOptionDefaults,
  trainingPayload
} from '../config/training-options';

const keys = (recipe: string, sections: Parameters<typeof optionFields>[1][]) =>
  sections.flatMap((section) =>
    optionFields(recipe, section).map(({ key }) => key)
  );

test('defaults follow the shared contract for each recipe', () => {
  const common = {
    per_device_train_batch_size: 1,
    gradient_accumulation_steps: 1,
    max_length: 2048,
    lora_rank: 8,
    lora_alpha: 32,
    lora_dropout: 0.05,
    target_modules: 'all-linear',
    gradient_checkpointing: true,
    distributed: 'ddp',
    save_steps: 50,
    eval_steps: null,
    seed: 42,
    warmup_ratio: 0.05,
    lr_scheduler_type: 'cosine'
  };
  assert.deepEqual(trainingOptionDefaults('sft-lora'), {
    ...common,
    learning_rate: 1e-4
  });
  assert.deepEqual(trainingOptionDefaults('dpo'), {
    ...common,
    learning_rate: 1e-4,
    beta: 0.1,
    loss_type: 'sigmoid'
  });
  const grpo = {
    ...common,
    learning_rate: 1e-5,
    num_generations: 8,
    max_completion_length: 512,
    temperature: 1,
    top_p: 1,
    beta: 0.04,
    use_vllm: false,
    vllm_gpu_memory_utilization: 0.4
  };
  assert.deepEqual(trainingOptionDefaults('grpo'), grpo);
  assert.deepEqual(trainingOptionDefaults('agentic-grpo'), {
    ...grpo,
    max_turns: 4
  });
  assert.deepEqual(trainingOptionDefaults('opd'), {
    ...common,
    learning_rate: 1e-5,
    lmbda: 1,
    beta: 0.5,
    temperature: 0.9,
    max_completion_length: 512
  });
});

test('every recipe shows basic fields and folds LoRA, memory and schedule', () => {
  assert.deepEqual(keys('sft-lora', ['basic']), [
    'learning_rate',
    'per_device_train_batch_size',
    'gradient_accumulation_steps',
    'max_length'
  ]);
  assert.deepEqual(keys('sft-lora', advancedSections), [
    'lora_rank',
    'lora_alpha',
    'lora_dropout',
    'target_modules',
    'gradient_checkpointing',
    'distributed',
    'save_steps',
    'eval_steps',
    'seed',
    'warmup_ratio',
    'lr_scheduler_type'
  ]);
  assert.deepEqual(keys('sft-lora', ['recipe']), []);
  assert.deepEqual(keys('dpo', ['recipe']), ['beta', 'loss_type']);
  assert.deepEqual(keys('agentic-grpo', ['recipe']), [
    ...keys('grpo', ['recipe']),
    'max_turns'
  ]);
  assert.deepEqual(keys('opd', ['recipe']), [
    'lmbda',
    'beta',
    'temperature',
    'max_completion_length'
  ]);
  // A recipe-specific beta has its own explanation.
  const [dpoBeta] = optionFields('dpo', 'recipe');
  assert.equal(
    optionMessageId(dpoBeta, 'Help'),
    'postTraining.options.dpoBetaHelp'
  );
  // Every field's range covers its default.
  for (const recipe of ['sft-lora', 'dpo', 'grpo', 'agentic-grpo', 'opd']) {
    const defaults = trainingOptionDefaults(recipe);
    for (const section of ['basic', 'recipe', ...advancedSections] as const) {
      for (const field of optionFields(recipe, section)) {
        const value = defaults[field.key];
        assert.notEqual(value, undefined, `${recipe}.${field.key}`);
        if (
          (field.kind === 'integer' || field.kind === 'number') &&
          value !== null
        ) {
          assert.ok(
            (value as number) >= field.min && (value as number) <= field.max,
            `${recipe}.${field.key}`
          );
        }
      }
    }
  }
});

test('GRPO batch must be divisible by the number of generations', () => {
  assert.equal(
    generationBatchIssue({
      perDeviceBatch: 2,
      accumulation: 4,
      gpuCount: 1,
      numGenerations: 8
    }),
    undefined
  );
  assert.deepEqual(
    generationBatchIssue({
      perDeviceBatch: 1,
      accumulation: 1,
      gpuCount: 1,
      numGenerations: 8
    }),
    { effective: 1, numGenerations: 8, suggestedAccumulation: 8 }
  );
  // 2 GPUs × 3 per GPU: accumulation must be a multiple of 4 for 8 generations.
  assert.deepEqual(
    generationBatchIssue({
      perDeviceBatch: 3,
      accumulation: 5,
      gpuCount: 2,
      numGenerations: 8
    }),
    { effective: 30, numGenerations: 8, suggestedAccumulation: 8 }
  );
  assert.equal(
    generationBatchIssue({
      perDeviceBatch: 1,
      accumulation: 2,
      gpuCount: 4,
      numGenerations: 8
    }),
    undefined
  );
  // Incomplete input is left to the required-field rules.
  assert.equal(
    generationBatchIssue({ perDeviceBatch: 1, gpuCount: 1, numGenerations: 8 }),
    undefined
  );
});

test('target modules accept all-linear or a bounded list of module names', () => {
  assert.equal(targetModulesFromForm(['all-linear']), 'all-linear');
  assert.equal(targetModulesFromForm([]), 'all-linear');
  assert.deepEqual(targetModulesFromForm([' q_proj ', 'v_proj']), [
    'q_proj',
    'v_proj'
  ]);
  assert.equal(targetModulesError(['all-linear']), undefined);
  assert.equal(targetModulesError(['model.layers.0.q_proj']), undefined);
  assert.equal(targetModulesError(['all-linear', 'q_proj']), 'mixed');
  assert.equal(targetModulesError(['q-proj']), 'invalid');
  assert.equal(
    targetModulesError(Array.from({ length: 33 }, (_, i) => `m${i}`)),
    'tooMany'
  );
});

test('the create payload sends training_options and one training length', () => {
  const steps = defaultTrainingForm('grpo');
  steps.gpu_count = 2;
  steps.max_steps = 100;
  steps.training_options = {
    ...steps.training_options,
    target_modules: ['q_proj', 'v_proj'],
    gradient_accumulation_steps: 4,
    // Left over from another recipe in the form store.
    loss_type: 'ipo'
  };
  const payload = trainingPayload('grpo', steps);
  assert.deepEqual(Object.keys(payload), [
    'gpu_count',
    'max_steps',
    'training_options'
  ]);
  assert.equal(payload.gpu_count, 2);
  assert.equal(payload.max_steps, 100);
  // vLLM memory is only sent while vLLM is on.
  const { vllm_gpu_memory_utilization: _vllm, ...expected } =
    trainingOptionDefaults('grpo');
  assert.deepEqual(payload.training_options, {
    ...expected,
    gradient_accumulation_steps: 4,
    target_modules: ['q_proj', 'v_proj']
  });
  assert.ok(!('loss_type' in payload.training_options!));
  assert.ok(!('dpo_options' in payload) && !('opd_options' in payload));

  const vllm = defaultTrainingForm('grpo');
  vllm.training_options.use_vllm = true;
  assert.equal(
    trainingPayload('grpo', vllm).training_options?.vllm_gpu_memory_utilization,
    0.4
  );

  const epochs = defaultTrainingForm('sft-lora');
  epochs.length_mode = 'epochs';
  epochs.num_train_epochs = 2.5;
  const byEpochs = trainingPayload('sft-lora', epochs);
  assert.ok(!('max_steps' in byEpochs));
  assert.equal(byEpochs.training_options?.num_train_epochs, 2.5);
  assert.equal(byEpochs.training_options?.eval_steps, null);
  assert.equal(byEpochs.training_options?.target_modules, 'all-linear');
});

test('recipe defaults from the server win over the built-in fallback', () => {
  const defaults = trainingOptionDefaults('grpo', {
    learning_rate: 2e-6,
    num_generations: 4,
    num_train_epochs: null,
    // Unknown to this UI and ignored.
    future_option: 1
  } as never);
  assert.equal(defaults.learning_rate, 2e-6);
  assert.equal(defaults.num_generations, 4);
  assert.equal(defaults.max_length, 2048);
  assert.ok(!('num_train_epochs' in defaults));
  assert.ok(!('future_option' in defaults));
  assert.deepEqual(
    trainingOptionDefaults('dpo', null),
    trainingOptionDefaults('dpo')
  );
  assert.equal(
    defaultTrainingForm('grpo', { num_generations: 4 }).training_options
      .num_generations,
    4
  );
});

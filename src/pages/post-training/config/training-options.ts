import type {
  AnyTrainingOptions,
  TrainingJob,
  TrainingJobInput,
  TrainingOptionKey
} from './types';

export type OptionSection =
  | 'basic'
  | 'recipe'
  | 'lora'
  | 'efficiency'
  | 'checkpoint'
  | 'schedule';

interface FieldBase {
  key: TrainingOptionKey;
  /** Locale suffix when a key means something different per recipe. */
  message?: string;
  /** Only shown, validated and submitted while this switch is on. */
  dependsOn?: 'use_vllm';
  /** Shown but locked to its default; the server rejects other values. */
  disabled?: boolean;
}
export interface NumberOptionField extends FieldBase {
  kind: 'integer' | 'number';
  min: number;
  max: number;
  step: number;
  /** Blank is allowed and submitted as null. */
  nullable?: boolean;
}
export interface SelectOptionField extends FieldBase {
  kind: 'select';
  options: { value: string; label: string }[];
}
export interface SwitchOptionField extends FieldBase {
  kind: 'switch';
}
export interface ModulesOptionField extends FieldBase {
  kind: 'modules';
}
export type OptionField =
  | NumberOptionField
  | SelectOptionField
  | SwitchOptionField
  | ModulesOptionField;

export const ALL_LINEAR = 'all-linear';
export const MAX_TARGET_MODULES = 32;
const moduleNamePattern = /^[A-Za-z0-9_.]+$/;

export const trainingLengthRange = {
  max_steps: { min: 1, max: 100000 },
  num_train_epochs: { min: 0.01, max: 100 }
};
export const gpuCountRange = { min: 1, max: 8 };
export const oomRetryLimitRange = { min: 0, max: 3 };
export const defaultOomRetryLimit = 1;
export const defaultMaxSteps = 5;
export const defaultEpochs = 1;

const commonSections: Record<
  Exclude<OptionSection, 'recipe'>,
  OptionField[]
> = {
  basic: [
    { key: 'learning_rate', kind: 'number', min: 1e-7, max: 0.01, step: 1e-6 },
    {
      key: 'per_device_train_batch_size',
      kind: 'integer',
      min: 1,
      max: 64,
      step: 1
    },
    {
      key: 'gradient_accumulation_steps',
      kind: 'integer',
      min: 1,
      max: 256,
      step: 1
    },
    { key: 'max_length', kind: 'integer', min: 64, max: 32768, step: 64 }
  ],
  lora: [
    { key: 'lora_rank', kind: 'integer', min: 1, max: 256, step: 1 },
    { key: 'lora_alpha', kind: 'integer', min: 1, max: 512, step: 1 },
    { key: 'lora_dropout', kind: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'target_modules', kind: 'modules' }
  ],
  efficiency: [
    { key: 'gradient_checkpointing', kind: 'switch' },
    {
      key: 'distributed',
      kind: 'select',
      options: [
        { value: 'ddp', label: 'DDP' },
        { value: 'zero2', label: 'DeepSpeed ZeRO-2' },
        { value: 'zero3', label: 'DeepSpeed ZeRO-3' }
      ]
    }
  ],
  checkpoint: [
    { key: 'save_steps', kind: 'integer', min: 1, max: 100000, step: 1 },
    {
      key: 'eval_steps',
      kind: 'integer',
      min: 1,
      max: 100000,
      step: 1,
      nullable: true
    },
    { key: 'seed', kind: 'integer', min: 0, max: 2 ** 31 - 1, step: 1 }
  ],
  schedule: [
    { key: 'warmup_ratio', kind: 'number', min: 0, max: 0.5, step: 0.01 },
    {
      key: 'lr_scheduler_type',
      kind: 'select',
      options: ['cosine', 'linear', 'constant'].map((value) => ({
        value,
        label: value
      }))
    }
  ]
};

const grpoFields: OptionField[] = [
  { key: 'num_generations', kind: 'integer', min: 2, max: 64, step: 1 },
  {
    key: 'max_completion_length',
    kind: 'integer',
    min: 16,
    max: 8192,
    step: 16
  },
  { key: 'temperature', kind: 'number', min: 0.1, max: 2, step: 0.1 },
  { key: 'top_p', kind: 'number', min: 0.05, max: 1, step: 0.05 },
  {
    key: 'beta',
    message: 'grpoBeta',
    kind: 'number',
    min: 0,
    max: 1,
    step: 0.01
  },
  // The M1 executor image has no vLLM; the server only accepts use_vllm when
  // an admin enables GPUSTACK_POST_TRAINING_VLLM_ROLLOUT, which the UI can't see.
  { key: 'use_vllm', kind: 'switch', disabled: true },
  {
    key: 'vllm_gpu_memory_utilization',
    kind: 'number',
    min: 0.1,
    max: 0.9,
    step: 0.05,
    dependsOn: 'use_vllm'
  }
];

const recipeFields: Record<string, OptionField[]> = {
  'sft-lora': [],
  dpo: [
    {
      key: 'beta',
      message: 'dpoBeta',
      kind: 'number',
      min: 0.0001,
      max: 1,
      step: 0.01
    },
    {
      key: 'loss_type',
      kind: 'select',
      options: ['sigmoid', 'ipo', 'hinge'].map((value) => ({
        value,
        label: value
      }))
    }
  ],
  grpo: grpoFields,
  'agentic-grpo': [
    ...grpoFields,
    { key: 'max_turns', kind: 'integer', min: 1, max: 16, step: 1 }
  ],
  opd: [
    { key: 'lmbda', kind: 'number', min: 0, max: 1, step: 0.05 },
    {
      key: 'beta',
      message: 'opdBeta',
      kind: 'number',
      min: 0,
      max: 1,
      step: 0.05
    },
    { key: 'temperature', kind: 'number', min: 0.1, max: 2, step: 0.1 },
    {
      key: 'max_completion_length',
      kind: 'integer',
      min: 16,
      max: 8192,
      step: 16
    }
  ]
};

export const basicSections: OptionSection[] = ['basic', 'recipe'];
export const advancedSections: OptionSection[] = [
  'lora',
  'efficiency',
  'checkpoint',
  'schedule'
];

export function optionFields(
  recipe: string | undefined,
  section: OptionSection
): OptionField[] {
  if (section === 'recipe') return recipeFields[recipe ?? ''] ?? [];
  return commonSections[section];
}

export const allOptionFields = (recipe?: string) =>
  [...basicSections, ...advancedSections].flatMap((section) =>
    optionFields(recipe, section)
  );

export const optionMessageId = (field: OptionField, suffix = '') =>
  `postTraining.options.${field.message ?? field.key}${suffix}`;

const isGrpo = (recipe?: string) =>
  recipe === 'grpo' || recipe === 'agentic-grpo';

/**
 * Defaults for a recipe. `serverDefaults` (from `/recipes`) win for the keys
 * this UI knows; the built-in values match the shared contract and cover
 * older servers that do not report defaults.
 */
export function trainingOptionDefaults(
  recipe?: string,
  serverDefaults?: Partial<AnyTrainingOptions> | null
): Partial<AnyTrainingOptions> {
  const builtIn = builtInDefaults(recipe);
  if (!serverDefaults) return builtIn;
  const merged: Record<string, unknown> = { ...builtIn };
  for (const key of Object.keys(builtIn)) {
    const value = serverDefaults[key as TrainingOptionKey];
    // vLLM rollout stays off: the UI can't tell whether the server allows it.
    if (value !== undefined && key !== 'use_vllm') merged[key] = value;
  }
  return merged as Partial<AnyTrainingOptions>;
}

function builtInDefaults(recipe?: string): Partial<AnyTrainingOptions> {
  const options: Partial<AnyTrainingOptions> = {
    learning_rate: isGrpo(recipe) || recipe === 'opd' ? 1e-5 : 1e-4,
    per_device_train_batch_size: 1,
    gradient_accumulation_steps: 1,
    max_length: 2048,
    lora_rank: 8,
    lora_alpha: 32,
    lora_dropout: 0.05,
    target_modules: ALL_LINEAR,
    gradient_checkpointing: true,
    distributed: 'ddp',
    save_steps: 50,
    eval_steps: null,
    seed: 42,
    warmup_ratio: 0.05,
    lr_scheduler_type: 'cosine'
  };
  if (recipe === 'dpo')
    Object.assign(options, { beta: 0.1, loss_type: 'sigmoid' });
  if (isGrpo(recipe)) {
    Object.assign(options, {
      num_generations: 8,
      max_completion_length: 512,
      temperature: 1,
      top_p: 1,
      beta: 0.04,
      use_vllm: false,
      vllm_gpu_memory_utilization: 0.4
    });
  }
  if (recipe === 'agentic-grpo') options.max_turns = 4;
  if (recipe === 'opd') {
    Object.assign(options, {
      lmbda: 1,
      beta: 0.5,
      temperature: 0.9,
      max_completion_length: 512
    });
  }
  return options;
}

/* ---------- Form shape ---------- */

export type TrainingLengthMode = 'steps' | 'epochs';

/** `target_modules` is edited as tags; everything else keeps its API shape. */
export type TrainingOptionsForm = Omit<
  Partial<AnyTrainingOptions>,
  'target_modules' | 'num_train_epochs'
> & { target_modules?: string[] };

export interface TrainingFormValues {
  gpu_count: number;
  length_mode: TrainingLengthMode;
  max_steps?: number | null;
  num_train_epochs?: number | null;
  training_options: TrainingOptionsForm;
}

export const targetModulesToForm = (
  value: AnyTrainingOptions['target_modules'] | undefined | null
) => (Array.isArray(value) ? [...value] : [value || ALL_LINEAR]);

export function targetModulesFromForm(
  value: string[] | undefined
): AnyTrainingOptions['target_modules'] {
  const modules = (value ?? []).map((item) => item.trim()).filter(Boolean);
  return !modules.length || (modules.length === 1 && modules[0] === ALL_LINEAR)
    ? ALL_LINEAR
    : modules;
}

export type TargetModulesError = 'mixed' | 'tooMany' | 'invalid';
export function targetModulesError(
  value: string[] | undefined
): TargetModulesError | undefined {
  const modules = (value ?? []).map((item) => item.trim()).filter(Boolean);
  if (modules.includes(ALL_LINEAR)) {
    return modules.length > 1 ? 'mixed' : undefined;
  }
  if (modules.length > MAX_TARGET_MODULES) return 'tooMany';
  if (modules.some((item) => !moduleNamePattern.test(item))) return 'invalid';
  return undefined;
}

function toForm(options: Partial<AnyTrainingOptions>): TrainingOptionsForm {
  const { target_modules, num_train_epochs: _epochs, ...rest } = options;
  return { ...rest, target_modules: targetModulesToForm(target_modules) };
}

/** Keep only the keys the recipe accepts, in the order they are shown. */
function pickRecipeOptions(
  recipe: string | undefined,
  options: Partial<AnyTrainingOptions>
): Partial<AnyTrainingOptions> {
  const picked: Record<string, unknown> = {};
  for (const { key } of allOptionFields(recipe)) {
    if (options[key] !== undefined) picked[key] = options[key];
  }
  return picked as Partial<AnyTrainingOptions>;
}

export const defaultTrainingForm = (
  recipe?: string,
  serverDefaults?: Partial<AnyTrainingOptions> | null
): TrainingFormValues => ({
  gpu_count: 1,
  length_mode: 'steps',
  max_steps: defaultMaxSteps,
  num_train_epochs: undefined,
  training_options: toForm(trainingOptionDefaults(recipe, serverDefaults))
});

/** Options recorded on a job, falling back to the legacy per-recipe fields. */
export function recordedTrainingOptions(
  job: Pick<
    TrainingJob,
    'recipe' | 'training_options' | 'dpo_options' | 'opd_options'
  >,
  serverDefaults?: Partial<AnyTrainingOptions> | null
): Partial<AnyTrainingOptions> {
  const legacy =
    job.recipe === 'dpo'
      ? job.dpo_options
      : job.recipe === 'opd'
        ? job.opd_options
        : undefined;
  return {
    ...trainingOptionDefaults(job.recipe, serverDefaults),
    ...(legacy ?? {}),
    ...(job.training_options ?? {})
  };
}

/** True when a copied job used vLLM rollout, which the copy turns off. */
export const copiedVllmRollout = (job: Pick<TrainingJob, 'training_options'>) =>
  job.training_options?.use_vllm === true;

/** Form values to retry a job with the same configuration. */
export function copiedTrainingForm(
  job: Pick<
    TrainingJob,
    | 'recipe'
    | 'training_options'
    | 'dpo_options'
    | 'opd_options'
    | 'max_steps'
    | 'gpu_count'
  >,
  serverDefaults?: Partial<AnyTrainingOptions> | null
): TrainingFormValues {
  const options = {
    ...recordedTrainingOptions(job, serverDefaults),
    ...(copiedVllmRollout(job) ? { use_vllm: false } : {})
  };
  const epochs = job.training_options?.num_train_epochs;
  const byEpochs = epochs != null && job.max_steps == null;
  return {
    gpu_count: job.gpu_count ?? 1,
    length_mode: byEpochs ? 'epochs' : 'steps',
    max_steps: byEpochs ? undefined : (job.max_steps ?? defaultMaxSteps),
    num_train_epochs: byEpochs ? epochs : undefined,
    training_options: toForm(pickRecipeOptions(job.recipe, options))
  };
}

/** The job fields the training section contributes to the create request. */
export function trainingPayload(
  recipe: string,
  values: TrainingFormValues
): Pick<TrainingJobInput, 'gpu_count' | 'max_steps' | 'training_options'> {
  const form = values.training_options ?? {};
  const options: Record<string, unknown> = {};
  for (const field of allOptionFields(recipe)) {
    if (field.dependsOn && !form[field.dependsOn]) continue;
    const value =
      field.kind === 'modules'
        ? targetModulesFromForm(form.target_modules)
        : form[field.key as keyof TrainingOptionsForm];
    if (value === undefined || value === null) {
      if (field.kind !== 'modules' && 'nullable' in field && field.nullable) {
        options[field.key] = null;
      }
      continue;
    }
    options[field.key] = value;
  }
  if (values.length_mode === 'epochs') {
    options.num_train_epochs = values.num_train_epochs;
  }
  return {
    gpu_count: values.gpu_count ?? 1,
    ...(values.length_mode === 'epochs'
      ? {}
      : { max_steps: values.max_steps ?? defaultMaxSteps }),
    training_options: options as Partial<AnyTrainingOptions>
  };
}

/* ---------- OOM auto-retry ---------- */

/** The job's OOM retry limit; older servers omit it and apply the default. */
export const oomRetryLimit = (job?: Pick<TrainingJob, 'oom_retry_limit'>) =>
  job?.oom_retry_limit ?? defaultOomRetryLimit;

/** Automatic OOM retries done over the limit, e.g. `1/2`. */
export const oomRetryProgress = (
  job: Pick<TrainingJob, 'oom_retries' | 'oom_retry_limit'>
) => `${job.oom_retries ?? 0}/${oomRetryLimit(job)}`;

/* ---------- GRPO generation batch ---------- */

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export interface GenerationBatchIssue {
  effective: number;
  numGenerations: number;
  /** Smallest gradient accumulation that makes the batch divisible. */
  suggestedAccumulation?: number;
}

/**
 * GRPO groups completions per prompt, so the global batch
 * (per-GPU batch × accumulation × GPUs) must be a multiple of num_generations.
 * Mirrors the server-side check.
 */
export function generationBatchIssue({
  perDeviceBatch,
  accumulation,
  gpuCount,
  numGenerations
}: {
  perDeviceBatch?: number | null;
  accumulation?: number | null;
  gpuCount?: number | null;
  numGenerations?: number | null;
}): GenerationBatchIssue | undefined {
  if (!perDeviceBatch || !accumulation || !gpuCount || !numGenerations) return;
  const effective = perDeviceBatch * accumulation * gpuCount;
  if (effective % numGenerations === 0) return;
  const step = numGenerations / gcd(perDeviceBatch * gpuCount, numGenerations);
  const suggested = Math.ceil(accumulation / step) * step;
  return {
    effective,
    numGenerations,
    ...(suggested <= 256 ? { suggestedAccumulation: suggested } : {})
  };
}

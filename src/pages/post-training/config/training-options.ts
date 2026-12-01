import type { DpoTrainingOptions, OpdTrainingOptions } from './types';

interface OptionField {
  key: keyof (OpdTrainingOptions & DpoTrainingOptions);
  min: number;
  max: number;
  step: number;
}

type OptionGroup = { title: string; fields: OptionField[] };

const sharedGroups: OptionGroup[] = [
  {
    title: 'optimizer',
    fields: [
      { key: 'learning_rate', min: 1e-7, max: 0.01, step: 1e-7 },
      { key: 'per_device_train_batch_size', min: 1, max: 4, step: 1 },
      { key: 'gradient_accumulation_steps', min: 1, max: 32, step: 1 }
    ]
  },
  {
    title: 'lora',
    fields: [
      { key: 'lora_rank', min: 1, max: 64, step: 1 },
      { key: 'lora_alpha', min: 1, max: 128, step: 1 }
    ]
  }
];

const opdOptionGroups: OptionGroup[] = [
  ...sharedGroups,
  {
    title: 'sampling',
    fields: [
      { key: 'max_completion_length', min: 1, max: 512, step: 1 },
      { key: 'temperature', min: 0.1, max: 2, step: 0.1 },
      { key: 'top_p', min: 0.05, max: 1, step: 0.05 }
    ]
  },
  {
    title: 'loss',
    fields: [{ key: 'beta', min: 0, max: 1, step: 0.05 }]
  }
];

const dpoOptionGroups: OptionGroup[] = [
  ...sharedGroups,
  {
    title: 'loss',
    fields: [
      { key: 'max_length', min: 64, max: 4096, step: 1 },
      { key: 'beta', min: 0.0001, max: 1, step: 0.0001 }
    ]
  }
];

export const trainingOptionGroups = {
  dpo: dpoOptionGroups,
  opd: opdOptionGroups
};
export type ParameterizedRecipe = keyof typeof trainingOptionGroups;

export const trainingOptionMessage = (
  recipe: ParameterizedRecipe,
  id: string
) =>
  `postTraining.${
    recipe === 'dpo' &&
    ['loss', 'memoryHelp', 'max_length', 'beta', 'betaHelp'].includes(id)
      ? 'dpo'
      : 'opd'
  }.${id}`;

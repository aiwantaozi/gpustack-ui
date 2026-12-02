import {
  modelSelectionError,
  modelSelectionPayload,
  type TrainingModelSelection
} from './model-selection';
import type { DpoTrainingOptions, TrainingJobInput } from './types';

export type PreviewRecipe = 'sft-lora' | 'dpo';

export interface TokenizerPreviewInput extends Pick<
  TrainingJobInput,
  'dataset_id' | 'cluster_id' | 'dpo_options'
> {
  recipe: PreviewRecipe;
  model_id: string;
  model_source?: 'local_path';
}

export type PreviewSequence = 'completion' | 'chosen' | 'rejected';

export interface TokenCounts {
  input_tokens: number;
  retained_tokens: number;
  target_tokens: number;
}

export interface TokenizerPreviewRow {
  split: 'train' | 'validation';
  row_number: number;
  prompt_tokens?: number | null;
  sequences?: Partial<Record<PreviewSequence, TokenCounts>>;
  error?: string | null;
}

export interface TokenizerPreview {
  id: number | string;
  state: 'queued' | 'running' | 'succeeded' | 'failed';
  result?: {
    recipe: PreviewRecipe;
    model_revision?: string | null;
    max_length: number;
    rows: TokenizerPreviewRow[];
  } | null;
  error?: string | null;
}

export const isPreviewRecipe = (recipe?: string): recipe is PreviewRecipe =>
  recipe === 'sft-lora' || recipe === 'dpo';

export function buildTokenizerPreviewInput({
  recipe,
  baseModel,
  datasetId,
  clusterId,
  dpoOptions
}: {
  recipe?: string;
  baseModel?: TrainingModelSelection;
  datasetId?: number;
  clusterId?: number;
  dpoOptions?: DpoTrainingOptions | null;
}): TokenizerPreviewInput | undefined {
  if (!isPreviewRecipe(recipe) || !datasetId || !baseModel) return;
  if (baseModel.source !== 'configured' && baseModel.source !== 'local_path')
    return;

  const { model_id, model_source } = modelSelectionPayload(recipe, {
    baseModel
  });
  if (
    !model_id?.startsWith('/') ||
    modelSelectionError({ source: 'local_path', id: model_id })
  )
    return;

  return {
    recipe,
    model_id,
    ...(model_source === 'local_path' ? { model_source } : {}),
    dataset_id: datasetId,
    ...(clusterId !== undefined ? { cluster_id: clusterId } : {}),
    ...(recipe === 'dpo' && dpoOptions ? { dpo_options: dpoOptions } : {})
  };
}

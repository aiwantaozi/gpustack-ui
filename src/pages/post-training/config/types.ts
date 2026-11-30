export interface TrainingMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface TrainingRow {
  messages: TrainingMessage[];
  answer?: string;
  chosen?: string;
  rejected?: string;
}

export interface DatasetInput {
  name: string;
  rows: TrainingRow[];
  validation_rows?: TrainingRow[];
  evaluation_rows?: TrainingRow[];
}

export interface TrainingDataset {
  id: number;
  name: string;
  row_count: number;
  validation_row_count: number;
  evaluation_row_count: number;
  created_at: string;
}

export interface TrainingRecipe {
  id: string;
  name: string;
  model_id: string;
}

export type TrainingState =
  | 'queued'
  | 'claimed'
  | 'running'
  | 'cancelling'
  | 'succeeded'
  | 'failed'
  | 'cancelled';

export interface TrainingJobInput {
  name: string;
  dataset_id: number;
  recipe: string;
  max_steps: number;
}

export interface TrainingJob extends TrainingJobInput {
  id: number;
  model_id: string;
  teacher_model_id: string | null;
  state: TrainingState;
  attempt: number;
  worker_id: number | null;
  artifact: string | null;
  checkpoint: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingMetric {
  seq: number;
  attempt: number;
  step: number;
  name: string;
  value: number;
}

export interface TrainingMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface TrainingRow {
  messages: TrainingMessage[];
  answer?: string;
  chosen?: string;
  rejected?: string;
  facts?: Record<string, string>;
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

export interface TrainingTrajectoryEvent {
  attempt: number;
  sequence: number;
  event: string;
  rollout_id: string;
  step?: number | null;
  detail: Record<string, string | number | boolean | null>;
}

export interface CandidateCapabilities {
  enabled: boolean;
  minimum_cases: number;
}

export interface CandidateBinding {
  baseline_model_id: number;
  route_target_id: number;
}

export interface CandidateComparison {
  evaluated: number;
  baseline_correct: number;
  candidate_correct: number;
  minimum_cases: number;
  passed: boolean;
}

export interface TrainingCandidate {
  id: number;
  job_id: number;
  model_id: number;
  model_name: string;
  baseline_model_id: number;
  route_id: number;
  route_name: string | null;
  route_target_id: number;
  state: 'bound' | 'evaluated' | 'published' | 'rolled_back';
  version: number;
  route_version: string | null;
  artifact_sha256: string;
  ready: boolean;
  baseline_ready: boolean;
  baseline_evaluated: boolean;
  comparison: CandidateComparison | null;
  can_publish: boolean;
  can_rollback: boolean;
  blocker: string | null;
}

export type CandidateAction = 'baseline' | 'candidate' | 'publish' | 'rollback';

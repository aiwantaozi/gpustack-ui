export type EvaluationMode = 'baseline' | 'custom';
export type EvaluationScorer = 'text' | 'json' | 'numeric';

export interface JudgeConfig {
  name: string;
  model_id: number;
  prompt: string;
  min_score: number;
  max_score: number;
  pass_threshold: number;
}

export interface JudgeSample {
  messages: { role: string; content: string }[];
  reference: string;
  output: string;
}

export interface JudgeResult {
  score: number;
  passed: boolean;
  reason: string;
}

export interface Benchmark {
  id: string;
  name: string;
  category: string;
  count: number;
  description: string;
  version: string;
}

export interface FormData {
  name: string;
  mode: EvaluationMode;
  model_id?: number;
  source_task_id?: number;
  baseline_model_id?: number;
  benchmark_ids?: string[];
  dataset_id?: number;
  sample_percent?: number;
  seed?: number;
  scorers?: EvaluationScorer[];
  judge?: JudgeConfig;
  concurrency?: number;
  system_prompt?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface ListItem {
  id: number;
  name: string;
  mode: EvaluationMode;
  state: string;
  model_id: number;
  model_name?: string;
  baseline_model_id?: number | null;
  baseline_model_name?: string | null;
  dataset_id?: number | null;
  source_task_id?: number | null;
  benchmark_ids?: string[] | null;
  benchmark_versions?: Record<string, string>;
  sample_percent?: number;
  seed?: number;
  concurrency?: number;
  scorers?: EvaluationScorer[];
  judge?: JudgeConfig | null;
  case_count: number;
  completed_cases: number;
  error?: string | null;
  created_at: string;
  updated_at: string;
  summary?: Partial<EvaluationSummary> | null;
}

export interface ModelSummary {
  model_id: number;
  scored_cases: number;
  error_cases: number;
  available_outputs?: number;
  missing_outputs?: number;
  scores: Record<string, number>;
  score_counts?: Record<string, number>;
  judge_error_cases?: number;
}

export interface EvaluationSummary {
  generation_calls?: number;
  models: ModelSummary[];
  suites: {
    suite: string;
    case_count: number;
    completed_cases: number;
    models: ModelSummary[];
    judge_paired_cases?: number;
  }[];
  paired_cases: number;
  judge_paired_cases?: number;
}

export interface CaseResult {
  model_id: number;
  output?: string | null;
  scores: Record<string, number>;
  judge?: JudgeResult | null;
  judge_error?: string | null;
  error?: string | null;
}

export interface EvaluationCase {
  id: number | string;
  suite: string;
  input: { role: string; content: string }[];
  reference: unknown;
  results: CaseResult[];
}

export type EvaluationCaseOutcome =
  | 'completed'
  | 'inference_error'
  | 'scoring_error'
  | 'judge_error'
  | 'judge_failed';

export type EvaluationCaseDownloadFormat = 'evidence' | 'dataset';

export interface EvaluationCaseFilters {
  suite?: string;
  outcome?: EvaluationCaseOutcome;
}

export interface EvaluationCasePage {
  items: EvaluationCase[];
  total: number;
}

export interface EvaluationLogEntry {
  id: number;
  created_at: string;
  level: 'info' | 'warning' | 'error';
  event: string;
  details: Record<string, unknown>;
}

export interface EvaluationLogPage {
  items: EvaluationLogEntry[];
  next_before: number | null;
}

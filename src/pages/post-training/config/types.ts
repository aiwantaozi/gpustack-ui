export interface TrainingMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export type EvaluationMethod =
  | 'text'
  | 'json'
  | 'numeric'
  | 'preference'
  | 'tool';
export type EvaluationOutcome = 'all' | 'regressed' | 'improved' | 'failed';

export interface TrainingRow {
  messages: TrainingMessage[];
  answer?: string;
  chosen?: string;
  rejected?: string;
  facts?: Record<string, string>;
  evaluation_method?: EvaluationMethod;
  group?: string;
  critical?: boolean;
}

export type DatasetSplit = 'rows' | 'validation_rows' | 'evaluation_rows';
export type DatasetStatusFilter = 'active' | 'archived' | 'all';
export type DatasetSourceProvider = 'huggingface' | 'modelscope';
export type DatasetBrowseSort = 'trending' | 'likes' | 'downloads' | 'updated';
export interface DatasetBrowseItem {
  repository: string;
  likes?: number | null;
  downloads?: number | null;
  updated_at?: string | null;
}
export interface DatasetSourcePart {
  path: string;
  sha256: string;
}
export interface DatasetSource extends DatasetSourcePart {
  provider: DatasetSourceProvider;
  repository: string;
  revision: string;
  config?: string | null;
  split?: string | null;
  files?: DatasetSourcePart[] | null;
}
export interface DatasetPreview {
  total: number;
  rows: TrainingRow[];
  source: DatasetSource | null;
}
export interface DatasetSourceFiles {
  revision: string;
  files: string[];
}
export interface DatasetCatalogSplit {
  name: string;
  files: string[];
  unavailable: boolean;
}
export interface DatasetCatalogConfig {
  name: string;
  splits: DatasetCatalogSplit[];
}
export interface DatasetSourceDirectory {
  directories: string[];
  files: string[];
  file_sizes: Record<string, number>;
  page: number;
  total_pages: number;
}
export interface DatasetSourceCatalog extends DatasetSourceFiles {
  configs: DatasetCatalogConfig[];
  file_sizes?: Record<string, number>;
  readme?: string | null;
  directory?: DatasetSourceDirectory | null;
}
export interface DatasetHubRepository {
  provider: DatasetSourceProvider;
  repository: string;
  catalog: DatasetSourceCatalog;
}
export interface DatasetHubSelection {
  repo: DatasetHubRepository;
  paths: string[];
  config?: string;
  split?: string;
}
export type DatasetSourceFile = Pick<DatasetSource, 'revision' | 'sha256'> & {
  content: string;
};

export interface DatasetInput {
  name: string;
  rows: TrainingRow[];
  validation_rows?: TrainingRow[];
  evaluation_rows?: TrainingRow[];
  sources?: Partial<Record<DatasetSplit, DatasetSource>>;
}

export interface TrainingDataset {
  id: number;
  name: string;
  row_count: number;
  validation_row_count: number;
  evaluation_row_count: number;
  created_at: string;
  archived_at?: string | null;
  sources?: Partial<Record<DatasetSplit, DatasetSource>> | null;
}

interface LoraTrainingOptions {
  learning_rate: number;
  per_device_train_batch_size: number;
  gradient_accumulation_steps: number;
  lora_rank: number;
  lora_alpha: number;
}

export interface OpdTrainingOptions extends LoraTrainingOptions {
  max_completion_length: number;
  temperature: number;
  top_p: number;
  beta: number;
}

export interface DpoTrainingOptions extends LoraTrainingOptions {
  max_length: number;
  beta: number;
}

export type TrainingModelSource = 'huggingface' | 'modelscope' | 'local_path';

export interface TrainingRecipe {
  id: string;
  name: string;
  model_id: string;
  model_ids?: string[];
  teacher_model_id?: string | null;
  opd_options?: OpdTrainingOptions | null;
  dpo_options?: DpoTrainingOptions | null;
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
  model_id?: string;
  model_source?: TrainingModelSource | null;
  teacher_model_id?: string | null;
  teacher_model_source?: TrainingModelSource | null;
  max_steps: number;
  min_gpu_memory_gib?: number | null;
  cluster_id?: number;
  opd_options?: OpdTrainingOptions | null;
  dpo_options?: DpoTrainingOptions | null;
}

export interface TrainingJob extends TrainingJobInput {
  id: number;
  queue_reason?:
    | 'no_training_worker'
    | 'worker_unavailable'
    | 'no_cuda_worker'
    | 'gpu_pinning_unavailable'
    | 'insufficient_gpu_memory'
    | 'inference_busy'
    | 'training_busy'
    | 'waiting_for_assignment'
    | null;
  evaluation_row_count?: number | null;
  model_id: string;
  teacher_model_id: string | null;
  state: TrainingState;
  attempt: number;
  worker_id: number | null;
  resource_estimate?: TrainingResourceEstimate | null;
  assigned_gpu?: {
    index: number;
    uuid: string;
    name: string;
    memory_bytes: number | null;
  } | null;
  artifact: string | null;
  checkpoint: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

interface TrainingWeightEvidence {
  source: string;
  revision?: string | null;
  stored_elements: number;
  stored_bytes: number;
}

export interface TrainingResourceEstimate {
  estimator_version?: string | null;
  schema_version?: number | null;
  evidence?: {
    model_weights?: TrainingWeightEvidence | null;
    teacher_weights?: TrainingWeightEvidence | null;
    prompt_measurement?: {
      sampled_rows: number;
      total_rows: number;
      max_tokens: number;
      p95_tokens: number;
    } | null;
    observations?: {
      precision: string;
      qualified: boolean;
      peak_reserved_gib: number;
      sample_count: number;
    }[];
  } | null;
  method: 'static_v1' | 'unavailable';
  bf16_gib?: number | null;
  fp32_gib?: number | null;
  bf16_peak_phase?: string | null;
  fp32_peak_phase?: string | null;
  prompt_tokens?: number | null;
  prompt_tokens_assumed?: boolean;
  assumptions?: string[];
}

export interface TrainingDeploymentReadiness {
  deployable: boolean;
  reason: string | null;
  default_name: string;
  cluster_id: number | null;
  cluster_name: string | null;
  base_model: string;
  backend: 'vLLM';
  attempt: number;
  worker_selector: Record<string, string>;
}

export interface TrainingDeployment {
  model_id: number;
  model_name: string;
  route_name: string | null;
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
  maximum_cases?: number;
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
  critical_regressions?: number;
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

export interface EvaluationResult {
  output: string;
  correct: boolean;
  metrics: Record<string, number>;
  detail: Record<string, unknown>;
  latency_ms: number | null;
}

export interface EvaluationCase {
  index: number;
  method: EvaluationMethod;
  group: string | null;
  critical: boolean;
  messages: TrainingMessage[];
  expected: string;
  chosen?: string | null;
  rejected?: string | null;
  baseline: EvaluationResult;
  candidate: EvaluationResult;
}

export interface EvaluationSummary {
  name: string;
  total: number;
  baseline_correct: number;
  candidate_correct: number;
  regressions: number;
  improvements: number;
  baseline_metrics: Record<string, number>;
  candidate_metrics: Record<string, number>;
}

export interface CandidateEvaluation {
  total: number;
  cases: EvaluationCase[];
  methods: EvaluationSummary[];
  groups: EvaluationSummary[];
  critical_regressions: number;
}

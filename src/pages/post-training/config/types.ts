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
  /** Null for inline datasets created before versioning. */
  latest_version_id?: number | null;
}

/** `GET /post-training/storage`; never carries endpoint, bucket or keys. */
export type DatasetStorageBackend = 'inline' | 's3';
export interface DatasetStorage {
  backend: DatasetStorageBackend;
  /** Per-split upload limit in bytes; only meaningful for `s3`. */
  max_bytes: number;
}

/** Split names used by the versioned dataset endpoints and multipart forms. */
export type DatasetVersionSplitName = 'train' | 'validation' | 'evaluation';
export interface DatasetVersionSplit {
  sha256: string;
  size_bytes: number;
  row_count: number;
}
export interface DatasetVersion {
  /** Null for the virtual v1 of an inline dataset. */
  id: number | null;
  dataset_id: number;
  version: number;
  storage: DatasetStorageBackend;
  state: 'ready' | 'deleted';
  splits: Partial<Record<DatasetVersionSplitName, DatasetVersionSplit>>;
  created_at: string;
  /** Jobs referencing this version; absent when the server omits it. */
  job_count?: number | null;
  /** Unfinished jobs or running evaluations that block deletion. */
  active_job_count?: number | null;
}

/** One line-numbered validation error returned by an upload. */
export interface DatasetUploadIssue {
  split?: DatasetVersionSplitName | null;
  line?: number | null;
  message: string;
}

interface LegacyLoraTrainingOptions {
  learning_rate: number;
  per_device_train_batch_size: number;
  gradient_accumulation_steps: number;
  lora_rank: number;
  lora_alpha: number;
}

/** Options submitted by clients before `training_options` existed. */
export interface OpdTrainingOptions extends LegacyLoraTrainingOptions {
  max_completion_length: number;
  temperature: number;
  top_p: number;
  beta: number;
}

/** Options submitted by clients before `training_options` existed. */
export interface DpoTrainingOptions extends LegacyLoraTrainingOptions {
  max_length: number;
  beta: number;
}

export type TrainingRecipeId =
  | 'sft-lora'
  | 'dpo'
  | 'grpo'
  | 'agentic-grpo'
  | 'opd';
export type DistributedBackend = 'ddp' | 'zero2' | 'zero3';
export type LrSchedulerType = 'cosine' | 'linear' | 'constant';
export type DpoLossType = 'sigmoid' | 'ipo' | 'hinge';

export interface CommonTrainingOptions {
  num_train_epochs?: number | null;
  learning_rate: number;
  per_device_train_batch_size: number;
  gradient_accumulation_steps: number;
  max_length: number;
  lora_rank: number;
  lora_alpha: number;
  lora_dropout: number;
  target_modules: 'all-linear' | string[];
  gradient_checkpointing: boolean;
  distributed: DistributedBackend;
  save_steps: number;
  eval_steps?: number | null;
  seed: number;
  warmup_ratio: number;
  lr_scheduler_type: LrSchedulerType;
}

export interface DpoRecipeOptions extends CommonTrainingOptions {
  beta: number;
  loss_type: DpoLossType;
}

export interface GrpoRecipeOptions extends CommonTrainingOptions {
  num_generations: number;
  max_completion_length: number;
  temperature: number;
  top_p: number;
  beta: number;
  use_vllm: boolean;
  vllm_gpu_memory_utilization: number;
}

export interface AgenticGrpoRecipeOptions extends GrpoRecipeOptions {
  max_turns: number;
}

export interface OpdRecipeOptions extends CommonTrainingOptions {
  lmbda: number;
  beta: number;
  temperature: number;
  max_completion_length: number;
}

export type TrainingOptions =
  | CommonTrainingOptions
  | DpoRecipeOptions
  | GrpoRecipeOptions
  | AgenticGrpoRecipeOptions
  | OpdRecipeOptions;

/** Every option any recipe accepts; a recipe uses a subset. */
export type AnyTrainingOptions = CommonTrainingOptions &
  Omit<DpoRecipeOptions, keyof CommonTrainingOptions> &
  Omit<AgenticGrpoRecipeOptions, keyof CommonTrainingOptions> &
  Omit<OpdRecipeOptions, keyof CommonTrainingOptions>;
export type TrainingOptionKey = keyof AnyTrainingOptions;

export type TrainingErrorCategory =
  | 'oom'
  | 'device'
  | 'model_load'
  | 'input'
  | 'network'
  | 'executor'
  | 'worker_lost'
  | 'timeout'
  | 'unknown';

export interface TrainingGpuAssignment {
  index: number;
  uuid: string;
  name: string;
  memory_bytes: number | null;
}

export interface TrainingExecutor {
  name: string;
  version: string;
  image?: string | null;
  image_digest?: string | null;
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
  /** Resolved defaults for the recipe; absent on older servers. */
  training_options?: Partial<AnyTrainingOptions> | null;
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
  /** Omitted: the server uses the latest ready version. */
  dataset_version_id?: number | null;
  recipe: string;
  model_id?: string;
  model_source?: TrainingModelSource | null;
  teacher_model_id?: string | null;
  teacher_model_source?: TrainingModelSource | null;
  /** Exactly one of max_steps and training_options.num_train_epochs. */
  max_steps?: number | null;
  gpu_count?: number;
  min_gpu_memory_gib?: number | null;
  cluster_id?: number;
  training_options?: Partial<AnyTrainingOptions> | null;
  /** Automatic requeues after out-of-GPU-memory failures (0-3, default 1). */
  oom_retry_limit?: number;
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
    | 'insufficient_gpu_count'
    | 'insufficient_free_gpus'
    | 'no_vllm_training_worker'
    | null;
  evaluation_row_count?: number | null;
  /** Version number of dataset_version_id; null on legacy inline jobs. */
  dataset_version?: number | null;
  model_id: string;
  teacher_model_id: string | null;
  state: TrainingState;
  attempt: number;
  worker_id: number | null;
  resource_estimate?: TrainingResourceEstimate | null;
  assigned_gpu?: TrainingGpuAssignment | null;
  artifact: string | null;
  checkpoint: string | null;
  error: string | null;
  error_category?: TrainingErrorCategory | null;
  /** Automatic OOM requeues already done; absent on older servers. */
  oom_retries?: number;
  /** English note about the latest automatic retry. */
  retry_note?: string | null;
  gpu_count?: number;
  assigned_gpus?: TrainingGpuAssignment[] | null;
  executor?: TrainingExecutor | null;
  heartbeat_at?: string | null;
  started_at?: string | null;
  /** Legacy option fields; present on jobs created before training_options. */
  opd_options?: OpdTrainingOptions | null;
  dpo_options?: DpoTrainingOptions | null;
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
  /** Whether this artifact may bind a model route; absent on older servers. */
  route_gate?: TrainingDeploymentRouteGate | null;
}

export interface TrainingDeploymentRouteGate {
  passed: boolean;
  /** English explanation of why routing is not allowed; null when passed. */
  reason: string | null;
  candidate_id: number | null;
  candidate_version: number | null;
  comparison: CandidateComparison | null;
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

/** `GET /post-training/jobs/{id}/outputs`; empty without object storage. */
export type TrainingOutputKind = 'checkpoint' | 'artifact';
export type TrainingOutputState = 'uploading' | 'ready';
export interface TrainingOutput {
  id: number;
  attempt: number;
  kind: TrainingOutputKind;
  /** Relative output path, e.g. `checkpoints/checkpoint-6`. */
  name: string;
  step: number | null;
  state: TrainingOutputState;
  storage: 's3';
  size_bytes: number;
  file_count: number;
  /** Set once the upload completes. */
  manifest_sha256: string | null;
  /** The job's checkpoint, or the artifact of its succeeded attempt. */
  current: boolean;
  created_at: string | null;
  completed_at: string | null;
}

export interface TrainingTrajectoryEvent {
  attempt: number;
  sequence: number;
  event: string;
  rollout_id: string;
  step?: number | null;
  detail: Record<string, string | number | boolean | null>;
}

export interface CandidateGateThresholds {
  minimum_pairs: number;
  alpha: number;
  /** 0..1 */
  max_invalid_ratio: number;
  policy: string;
}

export interface CandidateCapabilities {
  enabled: boolean;
  /** Held-out rows required for a new candidate; equals the gate's minimum pairs. */
  minimum_cases: number;
  maximum_cases?: number;
  /** Absent on older servers. */
  gate?: CandidateGateThresholds;
}

export interface CandidateBinding {
  baseline_model_id: number;
  route_target_id: number;
}

export type CandidateGateReasonCode =
  | 'insufficient_pairs'
  | 'invalid_ratio'
  | 'not_better'
  | 'not_significant'
  | 'critical_regression'
  | 'critical_incomplete';

export interface CandidateGateReason {
  code: CandidateGateReasonCode | (string & {});
  /** English fallback for codes this client does not know. */
  message: string;
  params: Record<string, number | string | null>;
}

/**
 * The statistical fields are optional: comparisons recorded before the
 * McNemar gate only carry the totals.
 */
export interface CandidateComparison {
  /** Held-out cases scored. */
  evaluated: number;
  /** Correct over paired valid cases (all cases on legacy records). */
  baseline_correct: number;
  candidate_correct: number;
  /** The gate's minimum paired cases. */
  minimum_cases: number;
  passed: boolean;
  critical_regressions?: number;
  policy?: string;
  /** n: cases valid on both sides. */
  paired?: number;
  /** Cases invalid on at least one side. */
  invalid?: number;
  /** invalid / evaluated, 0..1 */
  invalid_ratio?: number | null;
  /** Baseline correct, candidate wrong (regressions). */
  b?: number;
  /** Baseline wrong, candidate correct (improvements). */
  c?: number;
  /** One-sided exact McNemar p-value. */
  p_value?: number | null;
  /** Candidate minus baseline accuracy, -1..1 */
  diff?: number | null;
  /** 95% CI of diff, -1..1 */
  ci95?: [number, number] | null;
  alpha?: number;
  /** 0..1 */
  max_invalid_ratio?: number;
  /** Protected cases lacking valid results on both sides. */
  critical_incomplete?: number;
  /** Empty exactly when passed. */
  reasons?: CandidateGateReason[];
}

export type CandidateComparisonStage = 'baseline' | 'candidate';

export interface CandidateComparisonRun {
  id: number;
  stage: CandidateComparisonStage;
  state: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';
  completed_cases: number;
  case_count: number;
  error: string | null;
  created_at: string;
  updated_at: string;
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
  comparison_run?: CandidateComparisonRun | null;
  can_publish: boolean;
  can_rollback: boolean;
  blocker: string | null;
}

export type CandidateAction = CandidateComparisonStage | 'publish' | 'rollback';

export interface EvaluationResult {
  output: string;
  correct: boolean;
  metrics: Record<string, number>;
  detail: Record<string, unknown>;
  latency_ms: number | null;
  /** False when the case could not be scored; absent on older records. */
  valid?: boolean;
  /** Short category when not valid. */
  error?:
    | 'timeout'
    | 'request_failed'
    | 'invalid_response'
    | (string & {})
    | null;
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

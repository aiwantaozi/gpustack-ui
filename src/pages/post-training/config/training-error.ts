import type {
  TrainingErrorCategory,
  TrainingExecutor,
  TrainingJob
} from './types';

export const trainingErrorCategories: TrainingErrorCategory[] = [
  'oom',
  'device',
  'model_load',
  'input',
  'network',
  'executor',
  'worker_lost',
  'timeout',
  'unknown'
];

/** Locale suffixes under `postTraining.error.advice.` for each category. */
export const trainingErrorAdvice: Record<TrainingErrorCategory, string[]> = {
  oom: [
    'reduceBatch',
    'reduceLength',
    'gradientCheckpointing',
    'moreMemory',
    'copyRetry'
  ],
  device: ['checkDevice', 'resumeOrCopy'],
  model_load: ['checkModel', 'copyRetry'],
  input: ['checkInput', 'copyRetry'],
  network: ['checkNetwork', 'resumeOrCopy'],
  executor: ['checkLogs', 'resumeOrCopy'],
  worker_lost: ['workerResume'],
  timeout: ['timeoutLimit', 'resumeOrCopy'],
  unknown: ['checkLogs', 'resumeOrCopy']
};

/**
 * The category to explain for a job, or undefined when the job carries no
 * error. Values from a newer server than this UI fall back to `unknown`.
 */
export function trainingErrorCategory(
  job: Pick<TrainingJob, 'error' | 'error_category'>
): TrainingErrorCategory | undefined {
  const category = job.error_category;
  if (!category) return;
  return trainingErrorCategories.includes(category) ? category : 'unknown';
}

/** `ms-swift 4.6.1` */
export const executorLabel = (executor: TrainingExecutor) =>
  [executor.name, executor.version].filter(Boolean).join(' ');

/** `sha256:0123456789ab` — the algorithm plus the first 12 hex digits. */
export function shortImageDigest(digest?: string | null) {
  if (!digest) return undefined;
  const [algorithm, hash] = digest.includes(':')
    ? digest.split(':', 2)
    : ['', digest];
  const short = hash.slice(0, 12);
  return algorithm ? `${algorithm}:${short}` : short;
}

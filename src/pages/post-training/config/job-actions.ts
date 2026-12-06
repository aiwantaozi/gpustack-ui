import { GPUSTACK_API_BASE_URL } from '@/config/settings';
import { createEvaluationPath } from '@/pages/evaluations/config';
import type { TrainingJob } from './types';

export type JobLifecycleAction = 'cancel' | 'resume' | 'forceCancel';
export type JobAction =
  | 'deploy'
  | 'download'
  | 'logs'
  | 'copy'
  | 'evaluate'
  | JobLifecycleAction;

export const hasTrainingArtifact = (job: TrainingJob) =>
  job.state === 'succeeded' && Boolean(job.artifact);

export function jobLifecycleAction(
  job: TrainingJob
): Exclude<JobLifecycleAction, 'forceCancel'> | undefined {
  if (
    job.state === 'queued' ||
    job.state === 'claimed' ||
    job.state === 'running'
  ) {
    return 'cancel';
  }
  if ((job.state === 'failed' || job.state === 'cancelled') && job.checkpoint) {
    return 'resume';
  }
  return undefined;
}

/**
 * Admins can mark an attempt cancelled when its worker stopped reporting.
 * The server only accepts it once the worker is unreachable or the lease
 * expired; otherwise it answers 409.
 */
export const canForceCancel = (job: TrainingJob, isAdmin: boolean) =>
  isAdmin &&
  (job.state === 'claimed' ||
    job.state === 'running' ||
    job.state === 'cancelling');

export function jobActions(job: TrainingJob, isAdmin = false) {
  const actions: JobAction[] = hasTrainingArtifact(job)
    ? ['deploy', 'download']
    : [];
  actions.push('logs', 'copy', 'evaluate');
  const lifecycle = jobLifecycleAction(job);
  if (lifecycle) actions.push(lifecycle);
  if (canForceCancel(job, isAdmin)) actions.push('forceCancel');
  return actions;
}

export function trainingJobPath(id: number, backSearch: string, tab?: 'logs') {
  const path = `/models/post-training/${id}`;
  const params = new URLSearchParams();
  if (backSearch) params.set('backSearch', backSearch);
  if (tab) params.set('tab', tab);
  return params.size ? `${path}?${params}` : path;
}

export const trainingArtifactPath = (id: number) =>
  `/${GPUSTACK_API_BASE_URL}/post-training/jobs/${id}/artifact`;

export function trainingJobEvaluationPath(job: TrainingJob) {
  const params = new URLSearchParams();
  if (hasTrainingArtifact(job)) params.set('job_id', String(job.id));
  if (job.evaluation_row_count)
    params.set('dataset_id', String(job.dataset_id));
  return params.size
    ? `${createEvaluationPath}?${params}`
    : createEvaluationPath;
}

import type { TrainingDeploymentReadiness } from '@/pages/post-training/config/types';

export const deploymentsPath = '/models/deployments';
export const trainingArtifactJobParam = 'artifact_job_id';

export const trainingArtifactDeploymentPath = (jobId: number) =>
  `${deploymentsPath}?${trainingArtifactJobParam}=${jobId}`;

export function trainingArtifactJobId(search: string) {
  const value = new URLSearchParams(search).get(trainingArtifactJobParam);
  if (!value || !/^[1-9]\d*$/.test(value)) return undefined;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : undefined;
}

/**
 * Training-artifact deployments are isolated by default. A model route may be
 * enabled only when the server reports that the candidate passed the release
 * gate; servers without `route_gate` never allow it.
 */
export function trainingArtifactRouteGate(
  readiness: Pick<TrainingDeploymentReadiness, 'route_gate'>
): { allowed: true } | { allowed: false; reason: string | null } {
  const gate = readiness.route_gate;
  if (gate?.passed === true) return { allowed: true };
  return { allowed: false, reason: gate?.reason || null };
}

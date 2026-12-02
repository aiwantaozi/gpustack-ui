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

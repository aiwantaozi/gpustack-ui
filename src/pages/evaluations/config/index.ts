export const evaluationsPath = '/models/evaluations';
export const createEvaluationPath = `${evaluationsPath}/create`;
export const evaluationPath = (id: number) => `${evaluationsPath}/${id}`;
export const deploymentPath = (id: number) =>
  `/models/deployments/detail?id=${id}`;
export const scorerTypes = ['text', 'json', 'numeric'] as const;

export const evaluationStates = {
  pending: 'transitioning',
  queued: 'transitioning',
  claimed: 'transitioning',
  running: 'transitioning',
  cancelling: 'warning',
  succeeded: 'success',
  failed: 'error',
  cancelled: 'inactive'
} as const;

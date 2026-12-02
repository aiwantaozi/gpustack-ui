export const evaluationsPath = '/models/evaluations';
export const createEvaluationPath = `${evaluationsPath}/create`;

export type EvaluationListQuery = { page: number; search: string };

export function readEvaluationsListQuery(
  params: URLSearchParams,
  back = false
): EvaluationListQuery {
  const page = Number(params.get(back ? 'backPage' : 'page'));
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    search: params.get(back ? 'backSearch' : 'search')?.slice(0, 120) ?? ''
  };
}

function setListQuery(
  params: URLSearchParams,
  query: EvaluationListQuery,
  back = false
) {
  if (query.search) params.set(back ? 'backSearch' : 'search', query.search);
  if (query.page > 1)
    params.set(back ? 'backPage' : 'page', String(query.page));
}

export function evaluationsListPath(query: EvaluationListQuery) {
  const params = new URLSearchParams();
  setListQuery(params, query);
  return params.size ? `${evaluationsPath}?${params}` : evaluationsPath;
}

export function evaluationPath(
  id: number,
  listQuery?: EvaluationListQuery,
  tab?: 'logs'
) {
  const path = `${evaluationsPath}/${id}`;
  const params = new URLSearchParams();
  if (listQuery) setListQuery(params, listQuery, true);
  if (tab) params.set('tab', tab);
  return params.size ? `${path}?${params}` : path;
}

export function reuseEvaluationPath(
  id: number,
  listQuery?: EvaluationListQuery
) {
  const params = new URLSearchParams({ source_task_id: String(id) });
  if (listQuery) {
    params.set('from', 'list');
    setListQuery(params, listQuery, true);
  }
  return `${createEvaluationPath}?${params}`;
}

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

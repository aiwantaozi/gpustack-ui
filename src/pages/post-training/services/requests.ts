import type { FormData } from '@/pages/llmodels/config/types';
import { request } from '@umijs/max';
import { isAxiosError } from 'axios';
import { normalizeDatasetStorage } from '../config/dataset-version';
import type {
  CandidateAction,
  CandidateBinding,
  CandidateCapabilities,
  CandidateEvaluation,
  DatasetBrowseItem,
  DatasetBrowseSort,
  DatasetInput,
  DatasetPreview,
  DatasetSourceCatalog,
  DatasetSourceDirectory,
  DatasetSourceFile,
  DatasetSourceProvider,
  DatasetSplit,
  DatasetStatusFilter,
  DatasetStorage,
  DatasetVersion,
  DatasetVersionSplitName,
  EvaluationOutcome,
  TrainingCandidate,
  TrainingDataset,
  TrainingDeployment,
  TrainingDeploymentReadiness,
  TrainingJob,
  TrainingJobInput,
  TrainingMetric,
  TrainingOutput,
  TrainingRecipe,
  TrainingTrajectoryEvent
} from '../config/types';

const api = '/post-training';

export const fetchRecipes = (signal?: AbortSignal) =>
  request<TrainingRecipe[]>(`${api}/recipes`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export async function fetchDatasets(
  signal?: AbortSignal,
  status: DatasetStatusFilter = 'active'
) {
  const datasets: TrainingDataset[] = [];
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const page = await request<TrainingDataset[]>(`${api}/datasets`, {
      method: 'GET',
      params: { offset, limit, status },
      signal,
      skipErrorHandler: true
    });
    datasets.push(...page);
    if (page.length < limit) return datasets;
  }
}

export const createDataset = (data: DatasetInput) =>
  request<TrainingDataset>(`${api}/datasets`, {
    method: 'POST',
    data,
    skipErrorHandler: true
  });

export const updateDataset = (
  id: number,
  data: { name: string } | { archived: boolean }
) =>
  request<TrainingDataset>(`${api}/datasets/${id}`, {
    method: 'PATCH',
    data,
    skipErrorHandler: true
  });

export const downloadDatasetSplit = (id: number, split: DatasetSplit) =>
  request<Blob>(`${api}/datasets/${id}/download`, {
    method: 'GET',
    params: { split },
    responseType: 'blob',
    getResponse: true,
    skipErrorHandler: true
  });

export const fetchDatasetPreview = (
  id: number,
  split: DatasetSplit,
  offset: number,
  limit: number,
  signal?: AbortSignal
) =>
  request<DatasetPreview>(`${api}/datasets/${id}/preview`, {
    method: 'GET',
    params: { split, offset, limit },
    signal,
    skipErrorHandler: true
  });

/** `{backend, max_bytes}`; inline when the server predates object storage. */
export async function fetchDatasetStorage(
  signal?: AbortSignal
): Promise<DatasetStorage> {
  return normalizeDatasetStorage(
    await request<DatasetStorage>(`${api}/storage`, {
      method: 'GET',
      signal,
      skipErrorHandler: true
    })
  );
}

/** Browser upload progress; `total` is absent when the size is unknown. */
type UploadProgress = (event: { loaded: number; total?: number }) => void;

/** Object storage only: creates a dataset and its v1 from multipart files. */
export const uploadDataset = (
  data: globalThis.FormData,
  onUploadProgress?: UploadProgress,
  signal?: AbortSignal
) =>
  request<TrainingDataset>(`${api}/datasets/upload`, {
    method: 'POST',
    data,
    onUploadProgress,
    signal,
    skipErrorHandler: true
  });

export const uploadDatasetVersion = (
  id: number,
  data: globalThis.FormData,
  onUploadProgress?: UploadProgress,
  signal?: AbortSignal
) =>
  request<DatasetVersion>(`${api}/datasets/${id}/versions`, {
    method: 'POST',
    data,
    onUploadProgress,
    signal,
    skipErrorHandler: true
  });

export const fetchDatasetVersions = (id: number, signal?: AbortSignal) =>
  request<DatasetVersion[]>(`${api}/datasets/${id}/versions`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export const fetchDatasetVersionPreview = (
  id: number,
  version: number,
  split: DatasetVersionSplitName,
  offset: number,
  limit: number,
  signal?: AbortSignal
) =>
  request<DatasetPreview>(`${api}/datasets/${id}/versions/${version}/preview`, {
    method: 'GET',
    params: { split, offset, limit },
    signal,
    skipErrorHandler: true
  });

export const downloadDatasetVersionSplit = (
  id: number,
  version: number,
  split: DatasetVersionSplitName
) =>
  request<Blob>(`${api}/datasets/${id}/versions/${version}/download`, {
    method: 'GET',
    params: { split },
    responseType: 'blob',
    getResponse: true,
    skipErrorHandler: true
  });

/** 409 while an unfinished job or running evaluation still uses it. */
export const deleteDatasetVersion = (id: number, version: number) =>
  request(`${api}/datasets/${id}/versions/${version}`, {
    method: 'DELETE',
    skipErrorHandler: true
  });

/** Deletes every version and the dataset; 409 under the same rule. */
export const deleteDataset = (id: number) =>
  request(`${api}/datasets/${id}`, {
    method: 'DELETE',
    skipErrorHandler: true
  });

export const browseDatasetSources = (
  provider: DatasetSourceProvider,
  query: string,
  sort: DatasetBrowseSort,
  signal?: AbortSignal
) =>
  request<DatasetBrowseItem[]>(`${api}/datasets/sources/browse`, {
    method: 'POST',
    data: { provider, query, sort },
    signal,
    skipErrorHandler: true
  });

export const inspectDatasetSource = (
  provider: DatasetSourceProvider,
  repository: string,
  revision?: string,
  signal?: AbortSignal
) =>
  request<DatasetSourceCatalog>(`${api}/datasets/sources/catalog`, {
    method: 'POST',
    data: { provider, repository, revision },
    signal,
    skipErrorHandler: true
  });

export const fetchDatasetSourceFile = (
  provider: DatasetSourceProvider,
  repository: string,
  revision: string,
  path: string,
  signal?: AbortSignal
) =>
  request<DatasetSourceFile>(`${api}/datasets/sources/read`, {
    method: 'POST',
    data: { provider, repository, revision, path },
    signal,
    skipErrorHandler: true
  });

export const fetchModelScopeDatasetDirectory = (
  repository: string,
  revision: string,
  directory: string,
  page: number,
  signal?: AbortSignal
) =>
  request<DatasetSourceDirectory>(`${api}/datasets/sources/directory`, {
    method: 'POST',
    data: { provider: 'modelscope', repository, revision, directory, page },
    signal,
    skipErrorHandler: true
  });

export const fetchJobs = (
  offset: number,
  limit: number,
  search: string,
  signal?: AbortSignal
) =>
  request<TrainingJob[]>(`${api}/jobs`, {
    method: 'GET',
    params: { offset, limit, search },
    signal,
    skipErrorHandler: true
  });

export const createJob = (data: TrainingJobInput) =>
  request<TrainingJob>(`${api}/jobs`, {
    method: 'POST',
    data,
    skipErrorHandler: true
  });

export const fetchJob = (id: number, signal?: AbortSignal) =>
  request<TrainingJob>(`${api}/jobs/${id}`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export const fetchTrainingDeploymentReadiness = (
  id: number,
  signal?: AbortSignal
) =>
  request<TrainingDeploymentReadiness>(`${api}/jobs/${id}/deployment`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export const createTrainingDeployment = (
  id: number,
  attempt: number,
  deployment: FormData
) =>
  request<TrainingDeployment>(`${api}/jobs/${id}/deployment`, {
    method: 'POST',
    data: { attempt, deployment },
    skipErrorHandler: true
  });

export const fetchMetrics = (id: number, signal?: AbortSignal) =>
  request<TrainingMetric[]>(`${api}/jobs/${id}/metrics`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

/** Checkpoints and artifacts kept in object storage, newest first. */
export const fetchOutputs = (id: number, signal?: AbortSignal) =>
  request<TrainingOutput[]>(`${api}/jobs/${id}/outputs`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

/**
 * Admin-only. Accepted only when the worker is unreachable or its lease
 * expired; the server answers 409 with the reason otherwise, so callers show
 * that message themselves.
 */
export const forceCancelJob = (id: number) =>
  request<TrainingJob>(`${api}/jobs/${id}/cancel`, {
    method: 'POST',
    params: { force: true },
    skipErrorHandler: true
  });

export const changeJob = (
  id: number,
  action: 'cancel' | 'resume' | 'forceCancel'
) =>
  action === 'forceCancel'
    ? forceCancelJob(id)
    : request<TrainingJob>(`${api}/jobs/${id}/${action}`, { method: 'POST' });

export const fetchTrajectories = (id: number, signal?: AbortSignal) =>
  request<TrainingTrajectoryEvent[]>(`${api}/jobs/${id}/trajectories`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

const candidatePath = (id: number) => `${api}/jobs/${id}/candidate`;

export async function fetchCandidateCapabilities(
  signal: AbortSignal
): Promise<CandidateCapabilities> {
  try {
    return await request<CandidateCapabilities>(
      `${api}/candidates/capabilities`,
      {
        method: 'GET',
        signal,
        skipErrorHandler: true
      }
    );
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return { enabled: false, minimum_cases: 0 };
    }
    throw error;
  }
}

export async function fetchCandidate(
  id: number,
  signal: AbortSignal
): Promise<TrainingCandidate | null> {
  try {
    return await request<TrainingCandidate>(candidatePath(id), {
      method: 'GET',
      signal,
      skipErrorHandler: true
    });
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export const bindCandidate = (id: number, data: CandidateBinding) =>
  request<TrainingCandidate>(candidatePath(id), {
    method: 'POST',
    data,
    skipErrorHandler: true
  });

export const changeCandidate = (
  candidate: TrainingCandidate,
  action: CandidateAction
) => {
  const { job_id, route_version, version } = candidate;
  const path = candidatePath(job_id);
  if (action === 'baseline' || action === 'candidate') {
    return request<TrainingCandidate>(`${path}/compare`, {
      method: 'POST',
      data: { stage: action, version },
      validateStatus: (status) => status === 202,
      skipErrorHandler: true
    });
  }
  return request<TrainingCandidate>(`${path}/${action}`, {
    method: 'POST',
    data: { route_version, version },
    skipErrorHandler: true
  });
};

export const cancelCandidateComparison = (candidate: TrainingCandidate) =>
  request<TrainingCandidate>(
    `${candidatePath(candidate.job_id)}/compare/cancel`,
    {
      method: 'POST',
      data: { version: candidate.version },
      skipErrorHandler: true
    }
  );

export const fetchCandidateEvaluation = (
  id: number,
  params: {
    offset: number;
    limit: number;
    outcome: EvaluationOutcome;
    version?: number;
  },
  signal: AbortSignal
) =>
  request<CandidateEvaluation>(`${candidatePath(id)}/evaluation`, {
    method: 'GET',
    params,
    signal,
    skipErrorHandler: true
  });

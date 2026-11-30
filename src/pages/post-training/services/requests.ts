import { request } from '@umijs/max';
import type {
  DatasetInput,
  TrainingDataset,
  TrainingJob,
  TrainingJobInput,
  TrainingMetric,
  TrainingRecipe
} from '../config/types';

const api = '/post-training';

export const fetchRecipes = (signal?: AbortSignal) =>
  request<TrainingRecipe[]>(`${api}/recipes`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export async function fetchDatasets(signal?: AbortSignal) {
  const datasets: TrainingDataset[] = [];
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const page = await request<TrainingDataset[]>(`${api}/datasets`, {
      method: 'GET',
      params: { offset, limit },
      signal,
      skipErrorHandler: true
    });
    datasets.push(...page);
    if (page.length < limit) return datasets;
  }
}

export const createDataset = (data: DatasetInput) =>
  request<TrainingDataset>(`${api}/datasets`, { method: 'POST', data });

export const fetchJobs = (
  offset: number,
  limit: number,
  signal?: AbortSignal
) =>
  request<TrainingJob[]>(`${api}/jobs`, {
    method: 'GET',
    params: { offset, limit },
    signal,
    skipErrorHandler: true
  });

export const createJob = (data: TrainingJobInput) =>
  request<TrainingJob>(`${api}/jobs`, { method: 'POST', data });

export const fetchJob = (id: number, signal?: AbortSignal) =>
  request<TrainingJob>(`${api}/jobs/${id}`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export const fetchMetrics = (id: number, signal?: AbortSignal) =>
  request<TrainingMetric[]>(`${api}/jobs/${id}/metrics`, {
    method: 'GET',
    signal,
    skipErrorHandler: true
  });

export const changeJob = (id: number, action: 'cancel' | 'resume') =>
  request<TrainingJob>(`${api}/jobs/${id}/${action}`, { method: 'POST' });

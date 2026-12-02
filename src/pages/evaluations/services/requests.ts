import { queryModelsList } from '@/pages/llmodels/apis';
import { downloadFile, filenameFromDisposition } from '@/utils/download-stream';
import { request } from '@umijs/max';
import type {
  Benchmark,
  EvaluationCaseDownloadFormat,
  EvaluationCaseFilters,
  EvaluationCasePage,
  EvaluationLogPage,
  FormData,
  JudgeConfig,
  JudgeResult,
  JudgeSample,
  ListItem
} from '../config/types';

const api = '/post-training/evaluations';

export const fetchBenchmarkCatalog = (signal?: AbortSignal) =>
  request<Benchmark[]>(`${api}/catalog`, { signal, skipErrorHandler: true });

export const fetchEvaluationTasks = (
  page: number,
  perPage: number,
  search: string,
  signal: AbortSignal
) =>
  request<Global.PageResponse<ListItem>>(api, {
    params: { page, perPage, search },
    signal,
    skipErrorHandler: true
  });

export const fetchEvaluationTask = (id: number, signal: AbortSignal) =>
  request<ListItem>(`${api}/${id}`, { signal, skipErrorHandler: true });

export const createEvaluationTask = (data: FormData) =>
  request<ListItem>(api, { method: 'POST', data, skipErrorHandler: true });

export const previewEvaluationJudge = (
  judge: JudgeConfig,
  sample: JudgeSample,
  signal: AbortSignal
) =>
  request<JudgeResult>(`${api}/judge/preview`, {
    method: 'POST',
    data: { judge, sample },
    signal,
    skipErrorHandler: true
  });

export const cancelEvaluationTask = (id: number) =>
  request<ListItem>(`${api}/${id}/cancel`, {
    method: 'POST',
    skipErrorHandler: true
  });

export const fetchEvaluationCases = (
  id: number,
  limit: number,
  offset: number,
  filters: EvaluationCaseFilters,
  signal: AbortSignal
) =>
  request<EvaluationCasePage>(`${api}/${id}/cases`, {
    params: { limit, offset, ...filters },
    signal,
    skipErrorHandler: true
  });

export const downloadEvaluationCases = async (
  id: number,
  filters: EvaluationCaseFilters,
  format: EvaluationCaseDownloadFormat
) => {
  const { data, headers } = await request<Blob>(`${api}/${id}/cases/download`, {
    params: { ...filters, format },
    responseType: 'blob',
    getResponse: true,
    skipErrorHandler: true
  });
  const name = filenameFromDisposition(headers['content-disposition']);
  const suffix = format === 'dataset' ? 'held-out' : 'cases';
  downloadFile(data, name || `evaluation-${id}-${suffix}.jsonl`);
};

export const fetchEvaluationLogs = (
  id: number,
  before: number | undefined,
  signal: AbortSignal
) =>
  request<EvaluationLogPage>(`${api}/${id}/logs`, {
    params: { limit: 100, before },
    signal,
    skipErrorHandler: true
  });

export const fetchDeployments = async (signal?: AbortSignal) => {
  const { items } = await queryModelsList(
    { page: -1, state: 'ready' },
    { signal, skipErrorHandler: true }
  );
  return items;
};

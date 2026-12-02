import type { Benchmark, FormData, ListItem } from './types';

export function canReuseResponses(
  task: Pick<ListItem, 'mode' | 'state' | 'case_count' | 'completed_cases'>
): boolean {
  return (
    task.mode === 'custom' &&
    task.state === 'succeeded' &&
    task.case_count > 0 &&
    task.completed_cases === task.case_count
  );
}

export function buildEvaluationInput(
  values: FormData,
  sourceId?: number
): FormData {
  if (sourceId != null) {
    return {
      name: values.name.trim(),
      mode: 'custom',
      source_task_id: sourceId,
      concurrency: values.concurrency,
      scorers: values.scorers,
      judge: values.judge
    };
  }
  const {
    mode,
    benchmark_ids,
    sample_percent,
    seed,
    dataset_id,
    scorers,
    judge
  } = values;
  return {
    name: values.name.trim(),
    mode,
    model_id: values.model_id,
    baseline_model_id: values.baseline_model_id,
    concurrency: values.concurrency ?? undefined,
    system_prompt: values.system_prompt?.trim() || undefined,
    temperature: values.temperature ?? undefined,
    max_tokens: values.max_tokens ?? undefined,
    ...(mode === 'baseline'
      ? { benchmark_ids, sample_percent, seed }
      : { dataset_id, scorers, judge })
  };
}

export function estimateBenchmarkCases(
  catalog: Pick<Benchmark, 'id' | 'count'>[],
  ids: string[],
  percent: number
) {
  return catalog.reduce(
    (total, { id, count }) =>
      ids.includes(id) ? total + Math.ceil((count * percent) / 100) : total,
    0
  );
}

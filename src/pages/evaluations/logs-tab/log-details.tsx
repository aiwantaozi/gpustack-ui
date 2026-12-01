import { Flex, Typography } from 'antd';
import type { EvaluationLogEntry } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';

type Translate = ReturnType<typeof useEvaluationText>;

function detailLines({ event, details }: EvaluationLogEntry, t: Translate) {
  const {
    mode,
    completed,
    total,
    from,
    to,
    message,
    source_task_id,
    generation_calls
  } = details;
  switch (event) {
    case 'task_submitted':
      if (
        typeof source_task_id === 'number' &&
        typeof generation_calls === 'number'
      )
        return [
          t('reuse.logSource', { id: source_task_id, count: generation_calls })
        ];
      return mode === 'baseline' || mode === 'custom' ? [t(mode)] : [];
    case 'cases_prepared':
      return typeof total === 'number' ? [t('logs.total', { total })] : [];
    case 'inference_started':
    case 'scoring_started':
    case 'judging_started':
      return typeof from === 'number' &&
        typeof to === 'number' &&
        typeof total === 'number'
        ? [t('logs.caseRange', { from, to, total })]
        : [];
    case 'failed':
      return typeof message === 'string' && message ? [message] : [];
    case 'task_started':
    case 'task_resumed':
    case 'batch_completed':
    case 'finished':
    case 'cancelled':
      return typeof completed === 'number' && typeof total === 'number'
        ? [t('progressCount', { completed, total })]
        : [];
    default:
      return [];
  }
}

const batchFields = {
  inference_errors: 'inferenceErrors',
  missing_outputs: 'missingOutputs',
  judge_errors: 'judgeErrors',
  scoring_errors: 'scoringErrors',
  elapsed_ms: 'elapsed'
};

export default function LogDetails({ entry }: { entry: EvaluationLogEntry }) {
  const t = useEvaluationText();
  const lines = detailLines(entry, t);
  let errorCounts: [string, unknown][] = [];
  if (entry.event === 'batch_completed') {
    for (const [field, label] of Object.entries(batchFields)) {
      const value = entry.details[field];
      if (typeof value === 'number') lines.push(t(`logs.${label}`, { value }));
    }
    const errors = entry.details.error_counts;
    if (errors && typeof errors === 'object') {
      errorCounts = Object.entries(errors);
    }
  }

  if (!lines.length && !errorCounts.length) return '—';

  return (
    <Flex vertical gap={4} style={{ overflowWrap: 'anywhere' }}>
      <Typography.Text>{lines.join(' · ')}</Typography.Text>
      {errorCounts.map(([summary, count]) =>
        typeof count === 'number' ? (
          <Typography.Text type="secondary" key={summary}>
            {t('logs.errorCount', { summary, count })}
          </Typography.Text>
        ) : null
      )}
    </Flex>
  );
}

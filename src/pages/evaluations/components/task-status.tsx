import { StatusMaps } from '@/config';
import { StatusTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { evaluationStates } from '../config';
import { formatPercent, isIncompleteSuccess } from '../config/summary';
import type { ListItem } from '../config/types';

export default function TaskStatus({ task }: { task: ListItem }) {
  const intl = useIntl();
  // State stays `succeeded` when coverage is low; the summary flags it instead.
  if (isIncompleteSuccess(task)) {
    return (
      <StatusTag
        statusValue={{
          status: StatusMaps.warning,
          text: intl.formatMessage({ id: 'evaluations.incomplete' }),
          message: intl.formatMessage(
            { id: 'evaluations.incompleteHint' },
            {
              threshold: formatPercent(
                task.summary?.coverage_threshold,
                intl.locale
              )
            }
          )
        }}
      />
    );
  }
  const color =
    evaluationStates[task.state as keyof typeof evaluationStates] ?? 'inactive';

  return (
    <StatusTag
      statusValue={{
        status: StatusMaps[color],
        text: intl.formatMessage({
          id: `evaluations.state.${task.state}`,
          defaultMessage: task.state
        }),
        message: task.error ?? undefined
      }}
    />
  );
}

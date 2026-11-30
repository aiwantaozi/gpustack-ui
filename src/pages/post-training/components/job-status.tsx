import { StatusMaps } from '@/config';
import { StatusTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import type { TrainingJob, TrainingState } from '../config/types';

const colors: Record<TrainingState, string> = {
  queued: 'transitioning',
  claimed: 'transitioning',
  running: 'transitioning',
  cancelling: 'warning',
  succeeded: 'success',
  failed: 'error',
  cancelled: 'inactive'
};

export default function JobStatus({ job }: { job: TrainingJob }) {
  const intl = useIntl();
  return (
    <StatusTag
      statusValue={{
        status: StatusMaps[colors[job.state] ?? 'inactive'],
        text: intl.formatMessage({
          id: `postTraining.status.${job.state}`,
          defaultMessage: job.state
        }),
        message: job.error ?? undefined
      }}
    />
  );
}

import dayjs from 'dayjs';
import type { TrainingJob, TrainingOutput } from './types';

/** The ready, stored copy of the checkpoint the job would resume from. */
export const storedCheckpoint = (
  job: Pick<TrainingJob, 'checkpoint'>,
  outputs: readonly TrainingOutput[]
) =>
  job.checkpoint
    ? outputs.find(
        (output) =>
          output.kind === 'checkpoint' &&
          output.current &&
          output.state === 'ready' &&
          output.name === job.checkpoint
      )
    : undefined;

/**
 * Mirrors the server's portability rule. ModelScope jobs still depend on
 * snapshots in the original Worker's output directory.
 */
export const hasPortableCheckpoint = (
  job: Pick<
    TrainingJob,
    'checkpoint' | 'recipe' | 'model_source' | 'teacher_model_source'
  >,
  outputs: readonly TrainingOutput[]
) =>
  !!storedCheckpoint(job, outputs) &&
  job.model_source !== 'modelscope' &&
  !(job.recipe === 'opd' && job.teacher_model_source === 'modelscope');

/** Completion time of ready outputs, or registration time while uploading. */
export const outputTime = (output: TrainingOutput) => {
  const timestamp = output.completed_at ?? output.created_at;
  return timestamp ? dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss') : '—';
};

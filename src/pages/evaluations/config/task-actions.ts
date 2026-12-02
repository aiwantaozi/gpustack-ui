import { canReuseResponses } from './run';
import type { ListItem } from './types';

export type EvaluationTaskAction = 'logs' | 'cancel' | 'reuse' | 'download';

export const canCancelEvaluation = (task: Pick<ListItem, 'state'>) =>
  task.state === 'queued' || task.state === 'running';

export function evaluationTaskActions(
  task: Pick<ListItem, 'state' | 'mode' | 'case_count' | 'completed_cases'>
) {
  const actions: EvaluationTaskAction[] = ['logs'];
  if (canReuseResponses(task)) actions.push('reuse');
  if (task.completed_cases > 0) actions.push('download');
  if (canCancelEvaluation(task)) actions.push('cancel');
  return actions;
}

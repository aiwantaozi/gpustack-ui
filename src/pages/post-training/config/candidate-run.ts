import type {
  CandidateAction,
  CandidateComparisonRun,
  TrainingCandidate
} from './types';

export const isCandidateComparisonActive = (
  run?: CandidateComparisonRun | null
) => run?.state === 'queued' || run?.state === 'running';

type CandidateActionState = Pick<
  TrainingCandidate,
  | 'state'
  | 'comparison_run'
  | 'baseline_ready'
  | 'baseline_evaluated'
  | 'ready'
  | 'can_publish'
  | 'can_rollback'
  | 'route_version'
>;

export function canChangeCandidate(
  candidate: CandidateActionState | null | undefined,
  action: CandidateAction
) {
  if (!candidate || isCandidateComparisonActive(candidate.comparison_run)) {
    return false;
  }

  const canCompare =
    candidate.state === 'bound' || candidate.state === 'evaluated';
  switch (action) {
    case 'baseline':
      return canCompare && candidate.baseline_ready;
    case 'candidate':
      return canCompare && candidate.baseline_evaluated && candidate.ready;
    case 'publish':
      return (
        candidate.state === 'evaluated' &&
        !!candidate.route_version &&
        candidate.can_publish
      );
    case 'rollback':
      return (
        candidate.state === 'published' &&
        !!candidate.route_version &&
        candidate.can_rollback
      );
  }
}

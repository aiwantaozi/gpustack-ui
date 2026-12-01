import type { EvaluationLogEntry, EvaluationLogPage } from '../config/types';

interface LoadedLogs {
  items: EvaluationLogEntry[];
  cursors: number[];
  nextBefore?: number;
}

export function mergeLogPage(
  previous: LoadedLogs | undefined,
  { items, next_before: next }: EvaluationLogPage,
  before?: number
): LoadedLogs {
  const entries = new Map(previous?.items.map((entry) => [entry.id, entry]));
  // A refresh can land beyond the last loaded entry. Keep unresolved
  // cursors so paging can fill the new gap and then continue older history.
  const cursors =
    previous?.cursors.filter(
      (cursor) =>
        (before !== undefined && cursor > before) ||
        (next !== null && cursor <= next)
    ) ?? [];
  if (next !== null && !entries.has(next)) cursors.push(next);

  for (const entry of items) entries.set(entry.id, entry);
  return {
    items: [...entries.values()].sort((left, right) => left.id - right.id),
    cursors,
    nextBefore: cursors.length ? Math.max(...cursors) : undefined
  };
}

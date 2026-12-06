import type {
  EvaluationErrorCounts,
  EvaluationSummary,
  ListItem,
  MetricComparison,
  ModelSummary
} from './types';

type SummaryInput = Partial<EvaluationSummary> | null | undefined;

export const errorKinds = [
  'timeout',
  'inference_error',
  'unscored',
  'judge_error'
] as const satisfies readonly (keyof EvaluationErrorCounts)[];

/** Historical summaries predate planned denominators and count only valid samples. */
export function isLegacySummary(summary: SummaryInput): boolean {
  return !!summary && summary.planned_cases == null;
}

export function isLegacyArm(model: Pick<ModelSummary, 'planned_cases'>) {
  return model.planned_cases == null;
}

export function isIncompleteSummary(summary: SummaryInput): boolean {
  return summary?.incomplete === true;
}

/** A finished run whose state is succeeded but whose coverage is below threshold. */
export function isIncompleteSuccess(task: Pick<ListItem, 'state' | 'summary'>) {
  return task.state === 'succeeded' && isIncompleteSummary(task.summary);
}

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export function armCoverage(model: ModelSummary): number | null {
  if (isLegacyArm(model)) return null;
  if (finite(model.coverage)) return model.coverage;
  return model.planned_cases
    ? (model.scored_cases ?? 0) / model.planned_cases
    : null;
}

/** True when the arm, or any of its metrics, falls below the coverage threshold. */
export function isLowCoverage(
  model: ModelSummary,
  threshold: number | null | undefined
): boolean {
  if (!finite(threshold) || isLegacyArm(model)) return false;
  return [armCoverage(model), ...Object.values(model.metric_coverage ?? {})]
    .filter(finite)
    .some((value) => value < threshold);
}

export function armErrorCounts(model: ModelSummary): EvaluationErrorCounts {
  return {
    timeout: model.error_counts?.timeout ?? 0,
    inference_error: model.error_counts?.inference_error ?? 0,
    unscored: model.error_counts?.unscored ?? 0,
    judge_error: model.error_counts?.judge_error ?? 0
  };
}

export function formatPercent(
  value: number | null | undefined,
  locale = 'en-US',
  maximumFractionDigits = 1
): string {
  return finite(value)
    ? new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits
      }).format(value)
    : '—';
}

/** Shared numeric display for metric values: rates as percent, others raw. */
export function scoreFormatOptions(metric: string): {
  style?: 'percent';
  maximumFractionDigits: number;
} {
  return metric === 'judge_pass'
    ? { style: 'percent', maximumFractionDigits: 2 }
    : { maximumFractionDigits: 4 };
}

export interface MetricRow {
  metric: string;
  /** Planned-denominator mean; null on legacy arms. */
  primary: number | null;
  /** Mean over valid samples only. */
  validOnly: number | null;
  scored: number | null;
  planned: number | null;
  coverage: number | null;
}

export function buildMetricRows(model: ModelSummary): MetricRow[] {
  const primary = model.primary_scores ?? {};
  const validOnly = model.scores ?? {};
  const metrics = [
    ...new Set([...Object.keys(primary), ...Object.keys(validOnly)])
  ];
  return metrics.map((metric) => {
    const scored = model.score_counts?.[metric];
    const planned = model.planned_counts?.[metric];
    const coverage = model.metric_coverage?.[metric];
    return {
      metric,
      primary: isLegacyArm(model) ? null : (primary[metric] ?? null),
      validOnly: validOnly[metric] ?? null,
      scored: finite(scored) ? scored : null,
      planned: finite(planned) ? planned : null,
      coverage: finite(coverage)
        ? coverage
        : finite(scored) && planned
          ? scored / planned
          : null
    };
  });
}

export interface ComparisonRow {
  metric: string;
  kind: MetricComparison['kind'];
  method: MetricComparison['method'];
  /** `pp`: diff and CI are percentage points; means remain 0..1 rates. */
  unit: 'pp' | 'value';
  pairedCases: number;
  baselineMean: number | null;
  candidateMean: number | null;
  diff: number | null;
  ci95: [number, number] | null;
  pValue: number | null;
  signTestPValue: number | null;
  wins: number;
  losses: number;
  ties: number;
}

// Removes floating noise such as 0.07 * 100 = 7.000000000000001.
const toPoints = (value: number) => Number((value * 100).toFixed(10));
const orNull = (value: unknown) => (finite(value) ? value : null);

export function buildComparisonRows(
  metrics: MetricComparison[] | null | undefined
): ComparisonRow[] {
  return (metrics ?? [])
    .filter(({ metric }) => !metric.startsWith('instruction_level_'))
    .map((item) => {
      const binary = item.kind === 'binary';
      const scale = (value: unknown) => {
        const number = orNull(value);
        return number != null && binary ? toPoints(number) : number;
      };
      const ci =
        Array.isArray(item.ci95) && finite(item.ci95[0]) && finite(item.ci95[1])
          ? ([scale(item.ci95[0])!, scale(item.ci95[1])!] as [number, number])
          : null;
      return {
        metric: item.metric,
        kind: item.kind,
        method: item.method,
        unit: binary ? 'pp' : 'value',
        pairedCases: item.paired_cases ?? 0,
        baselineMean: orNull(item.baseline_mean),
        candidateMean: orNull(item.candidate_mean),
        diff: scale(item.diff),
        ci95: ci,
        pValue: orNull(item.p_value),
        signTestPValue: orNull(item.sign_test_p_value),
        wins: item.wins ?? 0,
        losses: item.losses ?? 0,
        ties: item.ties ?? 0
      };
    });
}

export function formatPValue(
  value: number | null | undefined,
  locale = 'en-US'
): string {
  if (!finite(value)) return '—';
  const format = (number: number) =>
    new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 }).format(
      number
    );
  return value < 0.001 ? `< ${format(0.001)}` : format(value);
}

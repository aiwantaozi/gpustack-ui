import type {
  CandidateCapabilities,
  CandidateComparison,
  CandidateGateReason,
  CandidateGateReasonCode
} from './types';

/** A localized message, or the server's own text when it cannot be localized. */
export type GateText =
  | { id: string; values: Record<string, string | number> }
  | { text: string };

type Values = Record<string, string | number | undefined>;

// Server defaults, used only to describe the rule when an older server omits
// the thresholds from its capabilities.
const DEFAULT_ALPHA = 0.05;
const DEFAULT_MAX_INVALID_RATIO = 0.1;

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const round = (value: number, digits: number) =>
  // `+ 0` folds -0 into 0 so a rounded tiny negative never prints as "-0".
  Number(value.toFixed(digits)) + 0;

/** 0..1 ratio as a percentage, e.g. 0.0667 → "6.7%". */
export const formatPercent = (ratio?: number | string | null) =>
  isNumber(ratio) ? `${round(ratio * 100, 1)}%` : undefined;

/** -1..1 accuracy difference as signed percentage points, e.g. "+12.5". */
export const formatPoints = (diff?: number | null) => {
  if (!isNumber(diff)) return undefined;
  const points = round(diff * 100, 1);
  return points > 0 ? `+${points}` : String(points);
};

export const formatPValue = (pValue?: number | string | null) => {
  if (!isNumber(pValue)) return undefined;
  return pValue < 0.001 ? '< 0.001' : String(Number(pValue.toPrecision(3)));
};

const formatNumber = (value?: number | string | null) =>
  isNumber(value) ? String(value) : undefined;

/** Every value present, or undefined so the caller falls back to server text. */
const complete = (values: Values) =>
  Object.values(values).every((value) => value !== undefined)
    ? (values as Record<string, string | number>)
    : undefined;

const count = (value?: number | string | null) =>
  isNumber(value) ? value : undefined;

const reasonValues: Record<
  CandidateGateReasonCode,
  (params: CandidateGateReason['params']) => Values
> = {
  insufficient_pairs: (params) => ({
    paired: count(params.paired),
    minimum: count(params.minimum)
  }),
  invalid_ratio: (params) => ({
    invalid: count(params.invalid),
    evaluated: count(params.evaluated),
    ratio: formatPercent(params.ratio),
    maxRatio: formatPercent(params.max_ratio)
  }),
  not_better: (params) => ({ b: count(params.b), c: count(params.c) }),
  not_significant: (params) => ({
    pValue: formatPValue(params.p_value),
    alpha: formatNumber(params.alpha)
  }),
  critical_regression: (params) => ({ count: count(params.count) }),
  critical_incomplete: (params) => ({ count: count(params.count) })
};

const isKnownCode = (code: string): code is CandidateGateReasonCode =>
  Object.prototype.hasOwnProperty.call(reasonValues, code);

export function gateReasonText(reason: CandidateGateReason): GateText {
  const values = isKnownCode(reason.code)
    ? complete(reasonValues[reason.code](reason.params ?? {}))
    : undefined;
  if (values) {
    return { id: `postTraining.candidate.gate.reason.${reason.code}`, values };
  }
  return { text: reason.message || reason.code };
}

export interface CandidateGateStats {
  evaluated: number;
  /** n; undefined on comparisons recorded before the McNemar gate. */
  paired?: number;
  b?: number;
  c?: number;
  pValue?: string;
  diff?: string;
  ciLow?: string;
  ciHigh?: string;
  invalid?: number;
  invalidRatio?: string;
  minimumPairs: number;
  alpha?: string;
  maxInvalidRatio?: string;
  reasons: GateText[];
}

/**
 * Display values for a comparison. Each statistic stays undefined when the
 * record lacks it, so legacy comparisons render with placeholders.
 */
export function candidateGateStats(
  comparison: CandidateComparison
): CandidateGateStats {
  const ci = Array.isArray(comparison.ci95) ? comparison.ci95 : undefined;
  return {
    evaluated: comparison.evaluated,
    paired: count(comparison.paired),
    b: count(comparison.b),
    c: count(comparison.c),
    pValue: formatPValue(comparison.p_value),
    diff: formatPoints(comparison.diff),
    ciLow: formatPoints(ci?.[0]),
    ciHigh: formatPoints(ci?.[1]),
    invalid: count(comparison.invalid),
    invalidRatio: formatPercent(comparison.invalid_ratio),
    minimumPairs: comparison.minimum_cases,
    alpha: formatNumber(comparison.alpha),
    maxInvalidRatio: formatPercent(comparison.max_invalid_ratio),
    reasons: (comparison.reasons ?? []).map(gateReasonText)
  };
}

/** Values for the gate rule description shown before a comparison exists. */
export function gateHelpValues(capabilities?: CandidateCapabilities) {
  const gate = capabilities?.gate;
  return {
    count: gate?.minimum_pairs ?? capabilities?.minimum_cases ?? 0,
    alpha: String(gate?.alpha ?? DEFAULT_ALPHA),
    invalid: formatPercent(
      gate?.max_invalid_ratio ?? DEFAULT_MAX_INVALID_RATIO
    )!
  };
}

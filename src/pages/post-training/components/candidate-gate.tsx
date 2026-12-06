import { useIntl } from '@umijs/max';
import { Descriptions, Flex, Typography } from 'antd';
import { candidateGateStats, type GateText } from '../config/candidate-gate';
import type { CandidateComparison } from '../config/types';

const MISSING = '—';

function useGateText() {
  const intl = useIntl();
  return (text: GateText) =>
    'id' in text ? intl.formatMessage({ id: text.id }, text.values) : text.text;
}

/** Localized reasons why the release gate blocked the candidate. */
export function CandidateGateReasons({
  comparison
}: {
  comparison: CandidateComparison;
}) {
  const format = useGateText();
  const { reasons } = candidateGateStats(comparison);
  if (!reasons.length) return null;
  return (
    <Flex vertical gap={4}>
      {reasons.map((reason, index) => (
        <Typography.Text key={index}>{format(reason)}</Typography.Text>
      ))}
    </Flex>
  );
}

/** Paired statistics behind the release gate; legacy records show placeholders. */
export default function CandidateGateDetails({
  comparison
}: {
  comparison: CandidateComparison;
}) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.candidate.gate.${id}` }, values);
  const stats = candidateGateStats(comparison);
  const or = (value?: string | number) => value ?? MISSING;
  const diff =
    stats.diff === undefined
      ? MISSING
      : stats.ciLow !== undefined && stats.ciHigh !== undefined
        ? t('diffValue', {
            diff: stats.diff,
            low: stats.ciLow,
            high: stats.ciHigh
          })
        : t('diffOnly', { diff: stats.diff });
  return (
    <Descriptions
      size="small"
      column={{ xs: 1, sm: 2, lg: 3 }}
      items={[
        {
          key: 'paired',
          label: t('paired'),
          children:
            stats.paired === undefined
              ? MISSING
              : t('pairedValue', {
                  paired: stats.paired,
                  evaluated: stats.evaluated
                })
        },
        {
          key: 'changes',
          label: t('changes'),
          children:
            stats.b === undefined || stats.c === undefined
              ? MISSING
              : t('changesValue', { b: stats.b, c: stats.c })
        },
        { key: 'pValue', label: t('pValue'), children: or(stats.pValue) },
        { key: 'diff', label: t('diff'), children: diff },
        {
          key: 'invalid',
          label: t('invalid'),
          children:
            stats.invalid === undefined
              ? MISSING
              : t('invalidValue', {
                  invalid: stats.invalid,
                  ratio: or(stats.invalidRatio)
                })
        },
        {
          key: 'thresholds',
          label: t('thresholds'),
          children: t('thresholdsValue', {
            minimum: stats.minimumPairs,
            alpha: or(stats.alpha),
            maxInvalid: or(stats.maxInvalidRatio)
          })
        }
      ]}
    />
  );
}

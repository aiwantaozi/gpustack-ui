import { StatusMaps } from '@/config';
import { InfoCircleOutlined } from '@ant-design/icons';
import { StatusTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Card, Descriptions, Flex, Tooltip, Typography } from 'antd';
import {
  armCoverage,
  armErrorCounts,
  buildMetricRows,
  errorKinds,
  formatPercent,
  isLegacyArm,
  isLowCoverage
} from '../../config/summary';
import type { ModelSummary } from '../../config/types';
import useEvaluationText from '../../hooks/use-evaluation-text';
import useScoreFormat from '../hooks/use-score-format';
import { ScoreValues } from './case-results';

interface Props {
  model: ModelSummary;
  name: string;
  coverageThreshold?: number;
  judgeConfigured: boolean;
}

function PrimaryScores({ model }: { model: ModelSummary }) {
  const t = useEvaluationText();
  const format = useScoreFormat();
  const rows = buildMetricRows(model);
  return (
    <Flex vertical gap="small">
      <Flex gap="small" align="center">
        <Typography.Text strong>{t('primaryScores')}</Typography.Text>
        <Tooltip title={t('primaryScoresHint')}>
          <InfoCircleOutlined aria-label={t('primaryScoresHint')} />
        </Tooltip>
      </Flex>
      {rows.length ? (
        <Descriptions
          size="small"
          column={1}
          items={rows.map((row) => ({
            key: row.metric,
            label: format.label(row.metric),
            children: (
              <Flex gap="small" align="baseline" wrap>
                <Typography.Text strong>
                  {format.value(row.metric, row.primary)}
                </Typography.Text>
                <Tooltip title={t('validOnlyHint')}>
                  <Typography.Text type="secondary">
                    {t('validOnlyValue', {
                      value: format.value(row.metric, row.validOnly)
                    })}
                  </Typography.Text>
                </Tooltip>
                {row.scored != null && row.planned != null && (
                  <Typography.Text type="secondary">
                    {t('metricCoverage', {
                      scored: row.scored,
                      planned: row.planned
                    })}
                  </Typography.Text>
                )}
              </Flex>
            )
          }))}
        />
      ) : (
        '—'
      )}
    </Flex>
  );
}

export default function ModelSummaryCard({
  model,
  name,
  coverageThreshold,
  judgeConfigured
}: Props) {
  const intl = useIntl();
  const t = useEvaluationText();
  const legacy = isLegacyArm(model);
  const errorCounts = armErrorCounts(model);
  const threshold = formatPercent(coverageThreshold, intl.locale);
  return (
    <Card
      size="small"
      title={name}
      extra={
        isLowCoverage(model, coverageThreshold) && (
          <StatusTag
            statusValue={{
              status: StatusMaps.warning,
              text: t('lowCoverage'),
              message: t('lowCoverageHint', { threshold })
            }}
          />
        )
      }
    >
      <Flex vertical gap="small">
        <Descriptions
          size="small"
          column={1}
          items={[
            ...(legacy
              ? []
              : [
                  {
                    key: 'planned',
                    label: t('plannedCases'),
                    children: intl.formatNumber(model.planned_cases ?? 0)
                  }
                ]),
            {
              key: 'scored',
              label: t('scoredCases'),
              children: intl.formatNumber(model.scored_cases ?? 0)
            },
            ...(legacy
              ? []
              : [
                  {
                    key: 'coverage',
                    label: t('coverage'),
                    children: formatPercent(armCoverage(model), intl.locale)
                  }
                ]),
            {
              key: 'errors',
              label: t('errorCases'),
              children: legacy ? (
                intl.formatNumber(model.error_cases ?? 0)
              ) : (
                <Flex vertical>
                  <Typography.Text>
                    {intl.formatNumber(model.error_cases ?? 0)}
                  </Typography.Text>
                  <Typography.Text type="secondary">
                    {errorKinds
                      .map((kind) =>
                        t('errorKindCount', {
                          kind: t(`errorKind.${kind}`),
                          count: errorCounts[kind]
                        })
                      )
                      .join(' · ')}
                  </Typography.Text>
                </Flex>
              )
            },
            ...(model.available_outputs != null && model.missing_outputs != null
              ? [
                  {
                    key: 'availableOutputs',
                    label: t('reuse.availableOutputs'),
                    children: model.available_outputs
                  },
                  {
                    key: 'missingOutputs',
                    label: t('reuse.missingOutputs'),
                    children: model.missing_outputs
                  }
                ]
              : []),
            ...(judgeConfigured
              ? [
                  {
                    key: 'judged',
                    label: t('judgeScoredCases'),
                    children: model.score_counts?.judge_score ?? 0
                  },
                  {
                    key: 'judgeErrors',
                    label: t('judgeErrorCases'),
                    children: model.judge_error_cases ?? 0
                  }
                ]
              : [])
          ]}
        />
        {legacy ? (
          <Flex vertical gap="small">
            <Flex gap="small" align="center">
              <Typography.Text strong>{t('validOnlyScores')}</Typography.Text>
              <Tooltip title={t('validOnlyHint')}>
                <InfoCircleOutlined aria-label={t('validOnlyHint')} />
              </Tooltip>
            </Flex>
            <ScoreValues scores={model.scores ?? {}} />
          </Flex>
        ) : (
          <PrimaryScores model={model} />
        )}
      </Flex>
    </Card>
  );
}

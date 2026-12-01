import { AutoTooltip, Table } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Collapse, Descriptions, Flex, Typography } from 'antd';
import type { EvaluationSummary as Summary } from '../config/types';
import useEvaluationDisplay from '../hooks/use-evaluation-display';
import { EvaluationOutput } from './evaluation-case';

const metricsFor = ({ baseline_metrics, candidate_metrics }: Summary) =>
  [
    ...new Set([
      ...Object.keys(baseline_metrics),
      ...Object.keys(candidate_metrics)
    ])
  ].sort();

export default function EvaluationSummary({
  rows,
  kind
}: {
  rows: Summary[];
  kind: 'method' | 'group';
}) {
  const intl = useIntl();
  const { label, metricValue } = useEvaluationDisplay();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.evaluation.${id}` });
  const name = (row: Summary) =>
    kind === 'method' ? t(`method.${row.name}`) : row.name;
  const score = (correct: number, evaluated: number) =>
    intl.formatMessage(
      { id: 'postTraining.candidate.score' },
      { correct, evaluated }
    );
  const metrics = rows.filter((row) => metricsFor(row).length);
  return (
    <Flex vertical gap="small">
      <Typography.Text strong>{t(`summary.${kind}`)}</Typography.Text>
      <Table
        rowKey="name"
        dataSource={rows}
        loading={false}
        loadend
        scroll={{ x: true }}
        columns={[
          {
            title: t(kind),
            dataIndex: 'name',
            minWidth: 144,
            render: (_, row: Summary) => <AutoTooltip>{name(row)}</AutoTooltip>
          },
          {
            title: t('baseline'),
            dataIndex: 'baseline_correct',
            minWidth: 98,
            render: (_, row: Summary) => score(row.baseline_correct, row.total)
          },
          {
            title: t('candidate'),
            dataIndex: 'candidate_correct',
            minWidth: 98,
            render: (_, row: Summary) => score(row.candidate_correct, row.total)
          },
          {
            title: t('outcome.regressed'),
            dataIndex: 'regressions',
            minWidth: 105,
            render: (_, row: Summary) => (
              <Typography.Text type={row.regressions ? 'danger' : undefined}>
                {row.regressions}
              </Typography.Text>
            )
          },
          {
            title: t('outcome.improved'),
            dataIndex: 'improvements',
            minWidth: 105,
            render: (_, row: Summary) => (
              <Typography.Text type={row.improvements ? 'success' : undefined}>
                {row.improvements}
              </Typography.Text>
            )
          }
        ]}
      />
      {!!metrics.length && (
        <Collapse
          size="small"
          items={[
            {
              key: 'metrics',
              label: t('summaryMetrics'),
              children: (
                <Flex vertical gap="middle">
                  {metrics.map((row) => (
                    <Descriptions
                      key={row.name}
                      title={name(row)}
                      size="small"
                      column={1}
                      items={metricsFor(row).map((metric) => ({
                        key: metric,
                        label: <EvaluationOutput value={label(metric)} />,
                        children: (
                          <Flex gap="middle" wrap>
                            <Typography.Text>
                              {t('baseline')}{' '}
                              {metricValue(
                                metric,
                                row.baseline_metrics[metric],
                                true
                              )}
                            </Typography.Text>
                            <Typography.Text>
                              {t('candidate')}{' '}
                              {metricValue(
                                metric,
                                row.candidate_metrics[metric],
                                true
                              )}
                            </Typography.Text>
                          </Flex>
                        )
                      }))}
                    />
                  ))}
                </Flex>
              )
            }
          ]}
        />
      )}
    </Flex>
  );
}

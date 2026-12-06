import { Table as SealTable } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Card, Collapse, Empty, Flex, Typography } from 'antd';
import {
  buildComparisonRows,
  formatPValue,
  type ComparisonRow
} from '../../config/summary';
import type {
  EvaluationComparison,
  MetricComparison
} from '../../config/types';
import useEvaluationText from '../../hooks/use-evaluation-text';
import useScoreFormat from '../hooks/use-score-format';

function ComparisonTable({ metrics }: { metrics: MetricComparison[] }) {
  const intl = useIntl();
  const t = useEvaluationText();
  const format = useScoreFormat();
  const rows = buildComparisonRows(metrics);
  const mean = (row: ComparisonRow, value: number | null) =>
    value == null
      ? '—'
      : intl.formatNumber(
          value,
          row.unit === 'pp'
            ? { style: 'percent', maximumFractionDigits: 1 }
            : { maximumFractionDigits: 4 }
        );
  const signed = (row: ComparisonRow, value: number) => {
    const text = intl.formatNumber(value, {
      signDisplay: 'exceptZero',
      maximumFractionDigits: row.unit === 'pp' ? 2 : 4
    });
    return row.unit === 'pp' ? t('comparison.pp', { value: text }) : text;
  };
  const columns = [
    {
      title: t('comparison.metric'),
      dataIndex: 'metric',
      minWidth: 170,
      span: 1.5,
      render: (metric: string, row: ComparisonRow) => (
        <Flex vertical>
          <Typography.Text>{format.label(metric)}</Typography.Text>
          <Typography.Text type="secondary">
            {t(`comparison.method.${row.method}`)}
          </Typography.Text>
        </Flex>
      )
    },
    {
      title: t('comparison.pairedCases'),
      dataIndex: 'pairedCases',
      minWidth: 100,
      render: (value: number) => intl.formatNumber(value)
    },
    {
      title: t('comparison.baselineMean'),
      dataIndex: 'baselineMean',
      minWidth: 110,
      render: (value: number | null, row: ComparisonRow) => mean(row, value)
    },
    {
      title: t('comparison.candidateMean'),
      dataIndex: 'candidateMean',
      minWidth: 110,
      render: (value: number | null, row: ComparisonRow) => mean(row, value)
    },
    {
      title: t('comparison.diff'),
      dataIndex: 'diff',
      minWidth: 120,
      render: (value: number | null, row: ComparisonRow) =>
        value == null ? '—' : signed(row, value)
    },
    {
      title: t('comparison.ci95'),
      dataIndex: 'ci95',
      minWidth: 170,
      render: (value: ComparisonRow['ci95'], row: ComparisonRow) =>
        value ? `[${signed(row, value[0])}, ${signed(row, value[1])}]` : '—'
    },
    {
      title: t('comparison.pValue'),
      dataIndex: 'pValue',
      minWidth: 130,
      render: (value: number | null, row: ComparisonRow) => (
        <Flex vertical>
          <Typography.Text>{formatPValue(value, intl.locale)}</Typography.Text>
          {row.signTestPValue != null && (
            <Typography.Text type="secondary">
              {t('comparison.signTest', {
                value: formatPValue(row.signTestPValue, intl.locale)
              })}
            </Typography.Text>
          )}
        </Flex>
      )
    },
    {
      title: t('comparison.winLossTie'),
      dataIndex: 'wins',
      minWidth: 130,
      render: (_: number, row: ComparisonRow) =>
        [row.wins, row.losses, row.ties]
          .map((count) => intl.formatNumber(count))
          .join(' / ')
    }
  ];
  return (
    <SealTable
      rowKey="metric"
      columns={columns}
      dataSource={rows}
      loadend
      scroll={{ x: true }}
      empty={
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={t('comparison.empty')}
        />
      }
    />
  );
}

export default function PairedComparison({
  comparison
}: {
  comparison: EvaluationComparison;
}) {
  const t = useEvaluationText();
  const suites = comparison.suites ?? [];
  return (
    <Card title={t('comparison.title')}>
      <Flex vertical gap="middle">
        <Typography.Text type="secondary">
          {t('comparison.note', { seed: comparison.seed })}
        </Typography.Text>
        <ComparisonTable metrics={comparison.metrics ?? []} />
        {!!suites.length && (
          <Collapse
            size="small"
            items={[
              {
                key: 'suites',
                label: t('comparison.bySuite'),
                children: (
                  <Flex vertical gap="middle">
                    {suites.map(({ suite, metrics }) => (
                      <Flex vertical gap="small" key={suite}>
                        <Typography.Text strong>{suite}</Typography.Text>
                        <ComparisonTable metrics={metrics ?? []} />
                      </Flex>
                    ))}
                  </Flex>
                )
              }
            ]}
          />
        )}
      </Flex>
    </Card>
  );
}

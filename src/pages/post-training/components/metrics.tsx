import { Chart, type ECOption } from '@gpustack/core-ui/charts';
import { useIntl } from '@umijs/max';
import { Card, Empty, Flex, Select, Typography } from 'antd';
import { useState } from 'react';
import type { TrainingMetric } from '../config/types';

export default function Metrics({
  points,
  currentAttempt
}: {
  points: TrainingMetric[];
  currentAttempt: number;
}) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const [selectedAttempt, setSelectedAttempt] = useState<number>();
  const [selectedMetric, setSelectedMetric] = useState<string>();

  const attempts = [
    ...new Set([currentAttempt, ...points.map((point) => point.attempt)])
  ]
    .filter((attempt) => attempt > 0)
    .sort((a, b) => b - a);
  const attempt =
    selectedAttempt !== undefined && attempts.includes(selectedAttempt)
      ? selectedAttempt
      : attempts[0];
  const filtered = points.filter((point) => point.attempt === attempt);
  const names = [...new Set(filtered.map((point) => point.name))].sort();
  const metric =
    selectedMetric && names.includes(selectedMetric)
      ? selectedMetric
      : names.includes('loss')
        ? 'loss'
        : names.includes('train/loss')
          ? 'train/loss'
          : names[0];
  const values = filtered
    .filter((point) => point.name === metric)
    .sort((a, b) => a.step - b.step);
  const latest = values.at(-1);
  const options: ECOption = {
    animation: false,
    tooltip: { trigger: 'axis', renderMode: 'richText' },
    grid: { left: 28, right: 36, top: 20, bottom: 18, containLabel: true },
    xAxis: { type: 'value', minInterval: 1, name: t('metrics.step') },
    yAxis: { type: 'value', scale: true },
    series: [
      {
        name: metric,
        type: 'line',
        showSymbol: values.length === 1,
        data: values.map(({ step, value }) => [step, value])
      }
    ]
  };

  return (
    <Card title={t('metrics.title')}>
      <Flex vertical gap="middle">
        <Flex gap="middle" align="end" wrap>
          {attempts.length > 1 && (
            <Flex vertical gap="small">
              <Typography.Text>{t('job.attempt')}</Typography.Text>
              <Select
                aria-label={t('job.attempt')}
                value={attempt}
                options={attempts.map((value) => ({
                  value,
                  label: String(value)
                }))}
                onChange={setSelectedAttempt}
                style={{ minWidth: 100 }}
              />
            </Flex>
          )}
          {!!names.length && (
            <Flex vertical gap="small">
              <Typography.Text>{t('metrics.metric')}</Typography.Text>
              <Select
                aria-label={t('metrics.metric')}
                value={metric}
                options={names.map((name) => ({ value: name, label: name }))}
                onChange={setSelectedMetric}
                style={{ minWidth: 180 }}
              />
            </Flex>
          )}
          {latest && (
            <Typography.Text type="secondary">
              {intl.formatMessage(
                { id: 'postTraining.metrics.latest' },
                {
                  step: latest.step,
                  value: intl.formatNumber(latest.value, {
                    maximumSignificantDigits: 8
                  })
                }
              )}
            </Typography.Text>
          )}
        </Flex>
        {values.length ? (
          <Chart options={options} width="100%" height={260} />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('metrics.empty')}
          />
        )}
      </Flex>
    </Card>
  );
}

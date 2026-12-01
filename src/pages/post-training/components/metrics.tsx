import { Chart, type ECOption } from '@gpustack/core-ui/charts';
import { useIntl } from '@umijs/max';
import { Card, Col, Empty, Flex, Row, Select, Typography } from 'antd';
import { useState } from 'react';
import type { TrainingMetric } from '../config/types';

const mainMetrics = [
  'train/loss',
  'loss',
  'eval/loss',
  'train/rewards/accuracies',
  'eval/rewards/accuracies',
  'train/rewards/margins',
  'eval/rewards/margins'
];
const metricPriority = (name: string) => {
  const index = mainMetrics.indexOf(name);
  return index === -1 ? mainMetrics.length : index;
};

const metricLabels = new Map([
  ['loss', 'loss'],
  ['learning_rate', 'learningRate'],
  ['rewards/accuracies', 'preferenceAccuracy'],
  ['rewards/margins', 'preferenceMargin']
]);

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

  const attempts = [
    ...new Set([currentAttempt, ...points.map((point) => point.attempt)])
  ]
    .filter((attempt) => attempt > 0)
    .sort((a, b) => b - a);
  const attempt =
    selectedAttempt !== undefined && attempts.includes(selectedAttempt)
      ? selectedAttempt
      : attempts[0];

  const metrics = new Map<string, TrainingMetric[]>();
  let firstStep = Infinity;
  let lastStep = -Infinity;
  for (const point of points) {
    if (point.attempt !== attempt) continue;
    firstStep = Math.min(firstStep, point.step);
    lastStep = Math.max(lastStep, point.step);

    const values = metrics.get(point.name);
    if (values) {
      values.push(point);
    } else {
      metrics.set(point.name, [point]);
    }
  }

  const orderedMetrics = [...metrics.entries()].sort(
    ([a], [b]) => metricPriority(a) - metricPriority(b) || a.localeCompare(b)
  );
  const oneStep = firstStep === lastStep;
  const displayMetric = (rawName: string) => {
    const match = /^(train|eval)\/(.+)$/.exec(rawName);
    const label = metricLabels.get(match?.[2] ?? rawName);
    if (!label) return rawName;
    const scope = match?.[1] === 'eval' ? 'validation' : 'training';
    return `${t(`metrics.labels.${scope}`)} · ${t(`metrics.labels.${label}`)}`;
  };

  return (
    <Card title={t('metrics.title')}>
      <Flex vertical gap="middle">
        {attempts.length > 1 && (
          <Flex gap="small" align="center" wrap>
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
        {orderedMetrics.length > 0 ? (
          <Row gutter={[16, 16]}>
            {orderedMetrics.map(([name, values]) => {
              const label = displayMetric(name);
              values.sort((a, b) => a.step - b.step || a.seq - b.seq);
              const latest = values[values.length - 1];
              const options: ECOption = {
                animation: false,
                tooltip: { trigger: 'axis', renderMode: 'richText' },
                grid: {
                  left: 12,
                  right: 18,
                  top: 16,
                  bottom: 30,
                  containLabel: true
                },
                xAxis: {
                  type: 'value',
                  min: oneStep ? Math.max(0, firstStep - 1) : firstStep,
                  max: oneStep ? lastStep + 1 : lastStep,
                  minInterval: 1,
                  name: t('metrics.step'),
                  nameLocation: 'middle',
                  nameGap: 25,
                  axisLabel: { hideOverlap: true }
                },
                yAxis: { type: 'value', scale: true },
                series: [
                  {
                    name: label,
                    type: 'line',
                    showSymbol: values.length === 1,
                    symbolSize: 8,
                    data: values.map(({ step, value }) => [step, value])
                  }
                ]
              };

              return (
                <Col key={name} xs={24} lg={12} xxl={8}>
                  <Card
                    size="small"
                    title={<span title={name}>{label}</span>}
                    styles={{
                      title: { whiteSpace: 'normal', overflowWrap: 'anywhere' }
                    }}
                  >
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
                    <Chart options={options} width="100%" height={200} />
                  </Card>
                </Col>
              );
            })}
          </Row>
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

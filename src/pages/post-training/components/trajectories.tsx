import { useIntl } from '@umijs/max';
import {
  Alert,
  Card,
  Descriptions,
  Empty,
  Flex,
  Select,
  Tag,
  Timeline,
  Typography
} from 'antd';
import { useState } from 'react';
import type { TrainingTrajectoryEvent } from '../config/types';

const eventNames: Record<string, string> = {
  rollout_started: 'trace.started',
  tool_result: 'trace.toolResult',
  rollout_finished: 'trace.finished'
};
const detailNames: Record<string, string> = {
  environment: 'trace.environment',
  task_id: 'trace.taskId',
  tool: 'trace.tool',
  key: 'trace.key',
  ok: 'trace.ok',
  result: 'trace.result',
  reason: 'trace.reason',
  exact_match: 'trace.exactMatch',
  grounded_lookup: 'trace.groundedLookup',
  tool_calls: 'trace.toolCalls',
  reward: 'trace.reward',
  final_answer: 'trace.answer'
};
const reasonNames: Record<string, string> = {
  answered: 'trace.answered',
  no_answer: 'trace.noAnswer',
  unfinished_tool_calls: 'trace.unfinished'
};

interface Props {
  events: TrainingTrajectoryEvent[];
  currentAttempt: number;
  failed: boolean;
}

export default function Trajectories({
  events,
  currentAttempt,
  failed
}: Props) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const [selected, setSelected] = useState<{
    attempt?: number;
    rollout?: string;
  }>({});
  const attempts = [
    ...new Set([currentAttempt, ...events.map(({ attempt }) => attempt)])
  ]
    .sort((a, b) => b - a)
    .filter((attempt) => attempt > 0);
  const attempt = selected.attempt ?? currentAttempt;
  const rollouts = new Map<string, TrainingTrajectoryEvent[]>();
  for (const event of events) {
    if (event.attempt !== attempt) continue;
    const group = rollouts.get(event.rollout_id);
    if (group) group.push(event);
    else rollouts.set(event.rollout_id, [event]);
  }
  const rolloutIds = [...rollouts.keys()].reverse();
  const rollout = selected.rollout ?? rolloutIds[0];
  const entries = rollouts.get(rollout) ?? [];

  const formatDetail = (
    name: string,
    value: string | number | boolean | null
  ) => {
    const reason =
      name === 'reason' && typeof value === 'string'
        ? reasonNames[value]
        : undefined;
    if (reason) return t(reason);
    if (typeof value === 'boolean') return t(value ? 'trace.yes' : 'trace.no');
    return value ?? '—';
  };

  return (
    <Card title={t('trace.title')}>
      <Flex vertical gap="middle">
        {failed && (
          <Alert type="warning" showIcon message={t('trace.failed')} />
        )}
        {attempts.length > 0 && (
          <Flex gap="middle" align="end" wrap>
            <Flex gap="small" vertical>
              <label htmlFor="trace-attempt">{t('job.attempt')}</label>
              <Select
                id="trace-attempt"
                value={attempt}
                options={attempts.map((value) => ({ label: value, value }))}
                onChange={(value) => setSelected({ attempt: value })}
              />
            </Flex>
            {rolloutIds.length > 0 && (
              <Flex
                gap="small"
                vertical
                style={{ maxWidth: '100%', minWidth: 0 }}
              >
                <label htmlFor="trace-rollout">{t('trace.rollout')}</label>
                <Select
                  id="trace-rollout"
                  showSearch
                  value={rollout}
                  options={rolloutIds.map((value) => ({ label: value, value }))}
                  onChange={(value) => setSelected({ attempt, rollout: value })}
                />
              </Flex>
            )}
          </Flex>
        )}
        {entries.length ? (
          <Timeline
            styles={{ itemContent: { maxWidth: 'none' } }}
            items={entries.map(({ sequence, event, step, detail }) => ({
              key: sequence,
              color: detail.ok === false ? 'red' : 'blue',
              content: (
                <Flex vertical gap="small">
                  <Flex align="center" gap="small" wrap>
                    <Typography.Text strong>
                      {eventNames[event] ? t(eventNames[event]) : event}
                    </Typography.Text>
                    {step != null && (
                      <Tag>
                        {t('metrics.step')} {step}
                      </Tag>
                    )}
                  </Flex>
                  <Descriptions
                    size="small"
                    column={{ xs: 1, md: 2 }}
                    items={Object.entries(detail).map(([name, value]) => ({
                      key: name,
                      span:
                        name === 'result' || name === 'final_answer'
                          ? 'filled'
                          : 1,
                      label: detailNames[name] ? t(detailNames[name]) : name,
                      children: (
                        <Typography.Text
                          style={{
                            overflowWrap: 'anywhere',
                            whiteSpace: 'pre-wrap'
                          }}
                        >
                          {formatDetail(name, value)}
                        </Typography.Text>
                      )
                    }))}
                  />
                </Flex>
              )
            }))}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('trace.empty')}
          />
        )}
      </Flex>
    </Card>
  );
}

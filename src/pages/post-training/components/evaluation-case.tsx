import { StatusDot, ThemeTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Card,
  Col,
  Descriptions,
  Flex,
  Row,
  Tag,
  Timeline,
  Typography
} from 'antd';
import type { EvaluationCase as Case, EvaluationResult } from '../config/types';

export function EvaluationOutput({ value }: { value: string }) {
  return (
    <Typography.Text
      style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', minWidth: 0 }}
    >
      {value}
    </Typography.Text>
  );
}

export function EvaluationStatus({ correct }: { correct: boolean }) {
  const intl = useIntl();
  return (
    <StatusDot
      statusValue={{
        status: correct ? 'success' : 'error',
        text: intl.formatMessage({
          id: `postTraining.evaluation.${correct ? 'correct' : 'incorrect'}`
        })
      }}
    />
  );
}

interface ToolResult {
  round: number;
  tool: string;
  key?: string;
  ok: boolean;
  result: string;
}

function isToolResult(value: unknown): value is ToolResult {
  if (!value || typeof value !== 'object') return false;
  const result = value as Partial<ToolResult>;
  return (
    typeof result.round === 'number' &&
    typeof result.tool === 'string' &&
    typeof result.ok === 'boolean' &&
    typeof result.result === 'string'
  );
}

function ArmResult({
  result,
  label
}: {
  result: EvaluationResult;
  label: string;
}) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.evaluation.${id}` });
  const { trace, ...details } = result.detail;
  const events = Array.isArray(trace) ? trace.filter(isToolResult) : [];
  const metrics = Object.entries(result.metrics);
  return (
    <Card
      size="small"
      title={label}
      extra={<EvaluationStatus correct={result.correct} />}
    >
      <Flex vertical gap="middle">
        <EvaluationOutput value={result.output || t('noOutput')} />
        {!!metrics.length && (
          <Descriptions
            size="small"
            column={1}
            items={metrics.map(([name, value]) => ({
              key: name,
              label: <EvaluationOutput value={name} />,
              children: intl.formatNumber(value, { maximumFractionDigits: 3 })
            }))}
          />
        )}
        {result.latency_ms != null && (
          <Typography.Text type="secondary">
            {intl.formatMessage(
              { id: 'postTraining.evaluation.latency' },
              {
                value: intl.formatNumber(result.latency_ms, {
                  maximumFractionDigits: 0
                })
              }
            )}
          </Typography.Text>
        )}
        {!!events.length && (
          <>
            <Typography.Text strong>{t('toolTrace')}</Typography.Text>
            <Timeline
              styles={{ itemContent: { maxWidth: 'none' } }}
              items={events.map((event, index) => ({
                key: index,
                color: event.ok ? 'blue' : 'red',
                content: (
                  <Flex vertical gap="small">
                    <Typography.Text strong>
                      {intl.formatMessage(
                        { id: 'postTraining.evaluation.toolRound' },
                        { round: event.round, tool: event.tool }
                      )}
                    </Typography.Text>
                    {event.key && <ThemeTag>{event.key}</ThemeTag>}
                    <EvaluationOutput value={event.result} />
                  </Flex>
                )
              }))}
            />
          </>
        )}
        {Object.keys(details).length > 0 && (
          <Descriptions
            size="small"
            column={1}
            items={Object.entries(details).map(([name, value]) => ({
              key: name,
              label: <EvaluationOutput value={name} />,
              children: (
                <EvaluationOutput
                  value={
                    typeof value === 'string'
                      ? value
                      : JSON.stringify(value, null, 2)
                  }
                />
              )
            }))}
          />
        )}
      </Flex>
    </Card>
  );
}

export default function EvaluationCase({ sample }: { sample: Case }) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.evaluation.${id}` });
  const references =
    sample.chosen && sample.rejected
      ? [
          { key: 'chosen', label: t('chosen'), value: sample.chosen },
          { key: 'rejected', label: t('rejected'), value: sample.rejected }
        ]
      : [{ key: 'expected', label: t('reference'), value: sample.expected }];
  return (
    <Flex vertical gap="middle">
      <Flex align="center" gap="small" wrap>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {intl.formatMessage(
            { id: 'postTraining.evaluation.caseNumber' },
            { index: sample.index }
          )}
        </Typography.Title>
        <ThemeTag>{t(`method.${sample.method}`)}</ThemeTag>
        {sample.group && <ThemeTag>{sample.group}</ThemeTag>}
        {sample.critical && <Tag color="warning">{t('critical')}</Tag>}
      </Flex>
      <Card title={t('prompt')} size="small">
        <Flex vertical gap="small">
          {sample.messages.map((message, index) => (
            <Flex key={index} vertical gap="small">
              <Typography.Text type="secondary">
                {t(`role.${message.role}`)}
              </Typography.Text>
              <EvaluationOutput value={message.content} />
            </Flex>
          ))}
        </Flex>
      </Card>
      <Descriptions
        size="small"
        column={1}
        items={references.map(({ key, label, value }) => ({
          key,
          label,
          children: <EvaluationOutput value={value} />
        }))}
      />
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <ArmResult result={sample.baseline} label={t('baseline')} />
        </Col>
        <Col xs={24} md={12}>
          <ArmResult result={sample.candidate} label={t('candidate')} />
        </Col>
      </Row>
    </Flex>
  );
}

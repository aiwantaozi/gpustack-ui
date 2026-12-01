import { Card, Col, Descriptions, Flex, Row, Typography } from 'antd';
import type { EvaluationSummary, ModelSummary } from '../../config/types';
import useEvaluationText from '../../hooks/use-evaluation-text';
import { ScoreValues, type EvaluationTarget } from './case-results';

interface Props {
  summary: Partial<EvaluationSummary>;
  targets: EvaluationTarget[];
  judgeConfigured: boolean;
}

export default function TaskSummary({
  summary,
  targets,
  judgeConfigured
}: Props) {
  const t = useEvaluationText();
  const renderModels = (models: ModelSummary[]) => (
    <Row gutter={[16, 16]}>
      {models.map((model) => {
        const target = targets.find(({ id }) => id === model.model_id);
        return (
          <Col key={model.model_id} xs={24} md={models.length > 1 ? 12 : 24}>
            <Card size="small" title={target?.name ?? `#${model.model_id}`}>
              <Flex vertical gap="small">
                <Descriptions
                  size="small"
                  column={1}
                  items={[
                    {
                      key: 'scored',
                      label: t('scoredCases'),
                      children: model.scored_cases
                    },
                    {
                      key: 'errors',
                      label: t('errorCases'),
                      children: model.error_cases
                    },
                    ...(model.available_outputs != null &&
                    model.missing_outputs != null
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
                <ScoreValues scores={model.scores} />
              </Flex>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
  return (
    <Card title={t('summary')}>
      <Flex vertical gap="middle">
        {summary.paired_cases != null && targets.length > 1 && (
          <Typography.Text>
            {t('pairedCases', { count: summary.paired_cases })}
          </Typography.Text>
        )}
        {summary.judge_paired_cases != null &&
          judgeConfigured &&
          targets.length > 1 && (
            <Typography.Text>
              {t('judgePairedCases', { count: summary.judge_paired_cases })}
            </Typography.Text>
          )}
        {renderModels(summary.models ?? [])}
        {(summary.suites ?? []).map((suite) => (
          <Flex vertical gap="small" key={suite.suite}>
            <Typography.Text strong>{suite.suite}</Typography.Text>
            <Typography.Text type="secondary">
              {t('progressCount', {
                completed: suite.completed_cases,
                total: suite.case_count
              })}
            </Typography.Text>
            {suite.judge_paired_cases != null &&
              judgeConfigured &&
              targets.length > 1 && (
                <Typography.Text type="secondary">
                  {t('judgePairedCases', { count: suite.judge_paired_cases })}
                </Typography.Text>
              )}
            {renderModels(suite.models)}
          </Flex>
        ))}
      </Flex>
    </Card>
  );
}

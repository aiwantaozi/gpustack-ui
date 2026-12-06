import { Alert, Card, Col, Flex, Row, Typography } from 'antd';
import { isLegacySummary } from '../../config/summary';
import type { EvaluationSummary, ModelSummary } from '../../config/types';
import useEvaluationText from '../../hooks/use-evaluation-text';
import { type EvaluationTarget } from './case-results';
import ModelSummaryCard from './model-summary-card';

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
  const renderModels = (models: ModelSummary[] = []) => (
    <Row gutter={[16, 16]}>
      {models.map((model) => {
        const target = targets.find(({ id }) => id === model.model_id);
        return (
          <Col key={model.model_id} xs={24} md={models.length > 1 ? 12 : 24}>
            <ModelSummaryCard
              model={model}
              name={target?.name ?? `#${model.model_id}`}
              coverageThreshold={summary.coverage_threshold}
              judgeConfigured={judgeConfigured}
            />
          </Col>
        );
      })}
    </Row>
  );
  return (
    <Card title={t('summary')}>
      <Flex vertical gap="middle">
        {isLegacySummary(summary) && (
          <Alert type="info" showIcon message={t('legacySummary')} />
        )}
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
        {renderModels(summary.models)}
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

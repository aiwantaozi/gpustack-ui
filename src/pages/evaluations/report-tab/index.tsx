import { ThemeTag } from '@gpustack/core-ui';
import { Link, useIntl } from '@umijs/max';
import { Card, Collapse, Descriptions, Flex, Progress, Typography } from 'antd';
import {
  createEvaluationPath,
  deploymentPath,
  evaluationPath
} from '../config';
import { canReuseResponses } from '../config/run';
import type { EvaluationCase, ListItem } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';
import CaseResults, { type EvaluationTarget } from './components/case-results';
import TaskSummary from './components/task-summary';

export default function EvaluationReport({
  task,
  page,
  pageSize,
  cases,
  failed,
  onPageChange
}: {
  task: ListItem;
  page: number;
  pageSize: number;
  cases?: { items: EvaluationCase[]; total: number };
  failed: boolean;
  onPageChange: (page: number) => void;
}) {
  const intl = useIntl();
  const t = useEvaluationText();
  const judge = task.judge;
  const date = (value: string) =>
    intl.formatDate(value, { dateStyle: 'short', timeStyle: 'short' });
  const targets: EvaluationTarget[] = [
    {
      id: task.model_id,
      name: task.model_name ?? `#${task.model_id}`,
      role: 'target'
    },
    ...(task.baseline_model_id
      ? [
          {
            id: task.baseline_model_id,
            name: task.baseline_model_name ?? `#${task.baseline_model_id}`,
            role: 'comparatorTitle' as const
          }
        ]
      : [])
  ];

  return (
    <Flex vertical gap="middle">
      <Card
        title={t('overview')}
        extra={
          canReuseResponses(task) && (
            <Link to={`${createEvaluationPath}?source_task_id=${task.id}`}>
              {t('reuse.action')}
            </Link>
          )
        }
      >
        <Flex vertical gap="middle">
          <Descriptions
            size="small"
            column={{ xs: 1, sm: 2, lg: 3 }}
            items={[
              {
                key: 'mode',
                label: t('mode'),
                children: <ThemeTag>{t(task.mode)}</ThemeTag>
              },
              ...(task.source_task_id
                ? [
                    {
                      key: 'source',
                      label: t('reuse.source'),
                      children: (
                        <Link to={evaluationPath(task.source_task_id)}>
                          #{task.source_task_id}
                        </Link>
                      )
                    },
                    {
                      key: 'generationCalls',
                      label: t('reuse.generationCalls'),
                      children: intl.formatNumber(
                        task.summary?.generation_calls ?? 0
                      )
                    }
                  ]
                : []),
              ...targets.map(({ id, name, role }) => ({
                key: role,
                label: t(role),
                children: <Link to={deploymentPath(id)}>{name}</Link>
              })),
              ...(!task.baseline_model_id
                ? [
                    {
                      key: 'comparatorTitle',
                      label: t('comparatorTitle'),
                      children: '—'
                    }
                  ]
                : []),
              {
                key: 'created',
                label: t('createdAt'),
                children: date(task.created_at)
              },
              {
                key: 'updated',
                label: t('updatedAt'),
                children: date(task.updated_at)
              },
              ...(task.dataset_id
                ? [
                    {
                      key: 'dataset',
                      label: t('dataset'),
                      children: (
                        <Link
                          to={`/models/datasets?dataset=${task.dataset_id}`}
                        >
                          #{task.dataset_id}
                        </Link>
                      )
                    }
                  ]
                : []),
              ...(task.mode === 'baseline'
                ? [
                    {
                      key: 'benchmark',
                      label: t('benchmarkCatalog'),
                      children: (
                        <Flex gap="small" wrap>
                          {task.benchmark_ids?.map((id) => (
                            <ThemeTag key={id}>
                              {task.benchmark_versions?.[id]
                                ? `${id} · ${task.benchmark_versions[id]}`
                                : id}
                            </ThemeTag>
                          ))}
                        </Flex>
                      )
                    },
                    {
                      key: 'samplePercent',
                      label: t('samplePercent'),
                      children: task.sample_percent ?? '—'
                    },
                    {
                      key: 'seed',
                      label: t('seed'),
                      children: task.seed ?? '—'
                    }
                  ]
                : []),
              ...(task.scorers?.length
                ? [
                    {
                      key: 'scorers',
                      label: t('ruleScorers'),
                      children: (
                        <Flex gap="small" wrap>
                          {task.scorers.map((scorer) => (
                            <ThemeTag key={scorer}>
                              {t(`score.${scorer}`)}
                            </ThemeTag>
                          ))}
                        </Flex>
                      )
                    }
                  ]
                : []),
              ...(judge
                ? [
                    {
                      key: 'judge',
                      label: t('judgeTitle'),
                      children: judge.name
                    },
                    {
                      key: 'judgeDeployment',
                      label: t('judgeDeployment'),
                      children: (
                        <Link to={deploymentPath(judge.model_id)}>
                          #{judge.model_id}
                        </Link>
                      )
                    },
                    {
                      key: 'judgeScale',
                      label: t('judgeScoring'),
                      children: t('judgeScale', {
                        min: judge.min_score,
                        max: judge.max_score,
                        threshold: judge.pass_threshold
                      })
                    }
                  ]
                : [])
            ]}
          />
          {judge && (
            <Collapse
              size="small"
              items={[
                {
                  key: 'rubric',
                  label: t('judgePrompt'),
                  children: (
                    <Typography.Text
                      style={{
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere'
                      }}
                    >
                      {judge.prompt}
                    </Typography.Text>
                  )
                }
              ]}
            />
          )}
          <Flex vertical gap="small">
            <Typography.Text strong>
              {t('progressCount', {
                completed: task.completed_cases,
                total: task.case_count
              })}
            </Typography.Text>
            <Progress
              percent={
                task.case_count
                  ? Math.round((task.completed_cases / task.case_count) * 100)
                  : 0
              }
              status={task.state === 'failed' ? 'exception' : undefined}
            />
          </Flex>
        </Flex>
      </Card>
      {!!task.summary?.models?.length && (
        <TaskSummary
          summary={task.summary}
          targets={targets}
          judgeConfigured={!!judge}
        />
      )}
      <CaseResults
        task={task}
        targets={targets}
        page={page}
        pageSize={pageSize}
        cases={cases}
        failed={failed}
        onPageChange={onPageChange}
      />
    </Flex>
  );
}

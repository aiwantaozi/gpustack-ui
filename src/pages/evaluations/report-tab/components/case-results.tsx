import { StatusMaps } from '@/config';
import { readResponseError } from '@/utils/download-stream';
import { DownloadOutlined } from '@ant-design/icons';
import {
  AutoTooltip,
  BaseSelect,
  StatusTag,
  Table,
  useSubmitLock
} from '@gpustack/core-ui';
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Flex,
  Modal,
  Row,
  Typography
} from 'antd';
import { useState } from 'react';
import JudgeResultView from '../../components/judge-result';
import type {
  CaseResult,
  EvaluationCase,
  EvaluationCaseDownloadFormat,
  EvaluationCaseFilters,
  EvaluationCaseOutcome,
  EvaluationCasePage,
  ListItem
} from '../../config/types';
import useEvaluationText from '../../hooks/use-evaluation-text';
import { downloadEvaluationCases } from '../../services/requests';
import useScoreFormat from '../hooks/use-score-format';

export interface EvaluationTarget {
  id: number;
  name: string;
  role: 'target' | 'comparatorTitle';
}

export interface CaseResultsProps {
  task: ListItem;
  targets: EvaluationTarget[];
  page: number;
  pageSize: number;
  filters: EvaluationCaseFilters;
  cases?: EvaluationCasePage;
  failed: boolean;
  onPageChange: (page: number) => void;
  onFiltersChange: (filters: EvaluationCaseFilters) => void;
}

const outcomes: EvaluationCaseOutcome[] = [
  'completed',
  'inference_error',
  'timeout',
  'scoring_error',
  'judge_error',
  'judge_failed'
];

function referenceText(value: unknown) {
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

export function ScoreValues({ scores }: { scores: Record<string, number> }) {
  const format = useScoreFormat();
  const entries = Object.entries(scores);
  return entries.length ? (
    <Descriptions
      size="small"
      column={1}
      items={entries.map(([key, value]) => ({
        key,
        label: format.label(key),
        children: format.value(key, value)
      }))}
    />
  ) : (
    '—'
  );
}

const evidenceStyle = {
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere'
} as const;

function ResultEvidence({ result }: { result?: CaseResult }) {
  const t = useEvaluationText();
  return result ? (
    <Flex vertical gap="small">
      {result.error &&
        (result.error_kind === 'timeout' ? (
          <Alert
            type="warning"
            showIcon
            message={t('caseTimeout')}
            description={result.error}
          />
        ) : (
          <Alert type="error" showIcon message={result.error} />
        ))}
      <Typography.Text style={evidenceStyle}>
        {result.output ?? '—'}
      </Typography.Text>
      <ScoringEvidence result={result} />
    </Flex>
  ) : (
    <Typography.Text type="secondary">{t('noResultYet')}</Typography.Text>
  );
}

function ScoringEvidence({
  result,
  compact = false
}: {
  result: CaseResult;
  compact?: boolean;
}) {
  const t = useEvaluationText();
  const scores = result.judge
    ? Object.fromEntries(
        Object.entries(result.scores).filter(
          ([key]) => key !== 'judge_score' && key !== 'judge_pass'
        )
      )
    : result.scores;
  return (
    <>
      {Object.keys(scores).length > 0 && <ScoreValues scores={scores} />}
      {result.judge && (
        <JudgeResultView result={result.judge} compact={compact} />
      )}
      {result.judge_error &&
        (compact ? (
          <Typography.Text type="danger">{t('judgeError')}</Typography.Text>
        ) : (
          <Alert
            type="error"
            showIcon
            message={t('judgeError')}
            description={result.judge_error}
          />
        ))}
    </>
  );
}

export default function CaseResults({
  task,
  targets,
  page,
  pageSize,
  filters,
  cases,
  failed,
  onPageChange,
  onFiltersChange
}: CaseResultsProps) {
  const t = useEvaluationText();
  const { message } = App.useApp();
  const { run } = useSubmitLock();
  const [downloading, setDownloading] =
    useState<EvaluationCaseDownloadFormat>();
  const [selected, setSelected] = useState<EvaluationCase>();
  const filtered = !!(filters.suite || filters.outcome);
  const suites = task.summary?.suites ?? [];
  const availableOutcomes = task.judge
    ? outcomes
    : outcomes.filter((outcome) => !outcome.startsWith('judge_'));
  const download = (format: EvaluationCaseDownloadFormat) =>
    run(async () => {
      setDownloading(format);
      try {
        await downloadEvaluationCases(task.id, filters, format);
      } catch (error) {
        const detail = await readResponseError(error);
        void message.error(
          typeof detail === 'string' && detail
            ? detail
            : t('downloadCasesFailed')
        );
      } finally {
        setDownloading(undefined);
      }
    });
  const active =
    cases?.items.find(
      (item) => item.id === selected?.id && item.suite === selected.suite
    ) ?? selected;
  const preview = (text?: string | null) =>
    text ? (
      <AutoTooltip ghost title={text}>
        {text}
      </AutoTooltip>
    ) : (
      '—'
    );
  const getModelResult = (row: EvaluationCase, id: number) =>
    row.results.find((result) => result.model_id === id);
  const columns = [
    {
      title: t('suite'),
      dataIndex: 'suite',
      minWidth: 120,
      render: (name: string) => name
    },
    {
      title: t('input'),
      dataIndex: 'input',
      minWidth: 160,
      span: 2,
      render: (input: EvaluationCase['input']) =>
        preview(input[input.length - 1]?.content)
    },
    {
      title: t('reference'),
      dataIndex: 'reference',
      minWidth: 120,
      render: (value: unknown) =>
        preview(value == null ? null : referenceText(value))
    },
    ...targets.map(({ id, role }) => ({
      title: t(role),
      dataIndex: `model_${id}`,
      minWidth: 150,
      span: 2,
      render: (_: unknown, row: EvaluationCase) => {
        const result = getModelResult(row, id);
        if (!result) return '—';
        return (
          <Flex vertical gap="small">
            {result.error_kind === 'timeout' && (
              <Flex>
                <StatusTag
                  statusValue={{
                    status: StatusMaps.warning,
                    text: t('caseTimeout'),
                    message: result.error ?? undefined
                  }}
                />
              </Flex>
            )}
            {result.error ? (
              <Typography.Text type="danger">
                {preview(result.error)}
              </Typography.Text>
            ) : (
              preview(result.output)
            )}
            <ScoringEvidence result={result} compact />
          </Flex>
        );
      }
    })),
    {
      title: t('action'),
      dataIndex: 'id',
      minWidth: 105,
      render: (_: string, row: EvaluationCase) => (
        <Button
          type="link"
          style={{ paddingInline: 0 }}
          onClick={() => setSelected(row)}
        >
          {t('viewCase')}
        </Button>
      )
    }
  ];

  return (
    <Card title={t('caseResults')}>
      <Flex
        justify="space-between"
        align="center"
        gap="small"
        style={{ marginBottom: 'var(--ant-margin-sm)' }}
        wrap
      >
        <Flex gap="small" wrap>
          <BaseSelect
            aria-label={t('suite')}
            placeholder={t('allSuites')}
            allowClear
            showSearch
            style={{ width: 180, maxWidth: '100%' }}
            value={filters.suite}
            options={suites.map(({ suite }) => ({
              label: suite,
              value: suite
            }))}
            onChange={(suite?: string) =>
              onFiltersChange({ ...filters, suite })
            }
          />
          <BaseSelect
            aria-label={t('outcome')}
            placeholder={t('allOutcomes')}
            allowClear
            style={{ width: 220, maxWidth: '100%' }}
            value={filters.outcome}
            options={availableOutcomes.map((outcome) => ({
              label: t(`outcome.${outcome}`),
              value: outcome
            }))}
            onChange={(outcome?: EvaluationCaseOutcome) =>
              onFiltersChange({ ...filters, outcome })
            }
          />
        </Flex>
        <Flex gap="small" wrap>
          <Button
            icon={<DownloadOutlined />}
            title={t('downloadCasesHint')}
            loading={downloading === 'evidence'}
            disabled={!cases?.total || downloading === 'dataset'}
            onClick={() => download('evidence')}
          >
            {t('downloadCases')}
          </Button>
          {task.mode === 'custom' && (
            <Button
              icon={<DownloadOutlined />}
              title={t('downloadHeldOutHint')}
              loading={downloading === 'dataset'}
              disabled={!cases?.total || downloading === 'evidence'}
              onClick={() => download('dataset')}
            >
              {t('downloadHeldOut')}
            </Button>
          )}
        </Flex>
      </Flex>
      {failed && <Alert type="error" showIcon message={t('loadCasesFailed')} />}
      <Table
        rowKey="id"
        columns={columns}
        dataSource={cases?.items ?? []}
        scroll={{ x: true }}
        loading={!cases && !failed}
        loadend={!!cases || failed}
        empty={
          failed ? undefined : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={t(filtered ? 'noMatchingCases' : 'noCases')}
            />
          )
        }
        pagination={{
          current: page,
          total: cases?.total ?? (filtered ? 0 : task.case_count),
          pageSize,
          showSizeChanger: false,
          hideOnSinglePage: true,
          onChange: onPageChange
        }}
      />
      <Modal
        open={!!active}
        title={t('caseTitle', { id: active?.id ?? '' })}
        width={900}
        footer={null}
        onCancel={() => setSelected(undefined)}
      >
        {active && (
          <Flex vertical gap="middle">
            <Card size="small" title={t('input')}>
              <Flex vertical gap="middle">
                {active.input.map((message, index) => (
                  <Flex key={index} vertical gap="small">
                    <Typography.Text strong>{message.role}</Typography.Text>
                    <Typography.Text style={evidenceStyle}>
                      {message.content}
                    </Typography.Text>
                  </Flex>
                ))}
              </Flex>
            </Card>
            {active.reference != null && (
              <Card size="small" title={t('reference')}>
                <Typography.Text style={evidenceStyle}>
                  {referenceText(active.reference)}
                </Typography.Text>
              </Card>
            )}
            <Row gutter={[16, 16]}>
              {targets.map(({ id, name, role }) => (
                <Col key={id} xs={24} md={targets.length > 1 ? 12 : 24}>
                  <Card
                    size="small"
                    title={t('modelOutput', { role: t(role), name })}
                  >
                    <ResultEvidence result={getModelResult(active, id)} />
                  </Card>
                </Col>
              ))}
            </Row>
          </Flex>
        )}
      </Modal>
    </Card>
  );
}

import { ArrowLeftOutlined } from '@ant-design/icons';
import {
  AutoTooltip,
  BaseSelect,
  GSDrawer,
  Table,
  TextAttribute,
  ThemeTag
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Button, Empty, Flex, Pagination, Typography } from 'antd';
import { isAxiosError } from 'axios';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  CandidateEvaluation,
  EvaluationCase as Case,
  EvaluationOutcome
} from '../config/types';
import { fetchCandidateEvaluation } from '../services/requests';
import EvaluationCase, { EvaluationStatus } from './evaluation-case';
import EvaluationSummary from './evaluation-summary';

const pageSize = 10;
const outcomes: EvaluationOutcome[] = [
  'all',
  'regressed',
  'improved',
  'failed'
];

interface View {
  page: number;
  outcome: EvaluationOutcome;
  version?: number;
  report?: CandidateEvaluation;
  loading?: boolean;
  error?: 'unavailable' | 'loadFailed';
}

export default function EvaluationReview({
  jobId,
  version
}: {
  jobId: number;
  version: number;
}) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.evaluation.${id}` });
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>({ page: 1, outcome: 'all' });
  const [selected, setSelected] = useState<Case>();
  const active = useRef<AbortController>();
  const top = useRef<HTMLDivElement>(null);
  const returnTo = useRef<{ index: number; scrollTop: number }>();
  const stale = open && view.version != null && view.version !== version;
  useLayoutEffect(() => {
    if (!open || stale) return;
    const body = top.current?.closest('.ant-drawer-body');
    if (selected) {
      body?.scrollTo({ top: 0 });
    } else if (returnTo.current) {
      const { index, scrollTop } = returnTo.current;
      body?.scrollTo({ top: scrollTop });
      top.current
        ?.querySelector<HTMLButtonElement>(`[data-evaluation-case="${index}"]`)
        ?.focus({ preventScroll: true });
      returnTo.current = undefined;
    }
  }, [open, selected, stale]);
  useEffect(() => () => active.current?.abort(), []);

  const load = async (outcome: EvaluationOutcome, page: number) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setSelected(undefined);
    returnTo.current = undefined;
    setView((previous) => ({
      page,
      outcome,
      version,
      report: previous.version === version ? previous.report : undefined,
      loading: true
    }));
    try {
      const report = await fetchCandidateEvaluation(
        jobId,
        { offset: (page - 1) * pageSize, limit: pageSize, outcome, version },
        controller.signal
      );
      if (!controller.signal.aborted)
        setView({ page, outcome, version, report });
    } catch (error) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setView({
        page,
        outcome,
        version,
        error: status === 404 || status === 409 ? 'unavailable' : 'loadFailed'
      });
    }
  };

  const close = () => {
    active.current?.abort();
    setOpen(false);
    returnTo.current = undefined;
    setSelected(undefined);
    setView({ page: 1, outcome: 'all' });
  };
  const selectCase = (sample?: Case) => {
    if (sample) {
      const body = top.current?.closest('.ant-drawer-body');
      returnTo.current = {
        index: sample.index,
        scrollTop: body?.scrollTop ?? 0
      };
    }
    setSelected(sample);
  };
  const { report, error, loading, outcome, page } = view;
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
          void load('all', 1);
        }}
      >
        {t('review')}
      </Button>
      <GSDrawer
        open={open}
        onClose={close}
        title={t('title')}
        styles={{
          wrapper: { width: 'min(960px, 100vw)' },
          body: { paddingInline: 'var(--ant-padding-lg)' }
        }}
        destroyOnHidden
      >
        <Flex ref={top} vertical gap="large">
          {stale ? (
            <Alert
              type="info"
              showIcon
              message={t('changed')}
              action={
                <Button size="small" onClick={() => void load('all', 1)}>
                  {intl.formatMessage({ id: 'common.button.refresh' })}
                </Button>
              }
            />
          ) : null}
          {!stale && error && (
            <Alert
              type="warning"
              showIcon
              message={t(error)}
              action={
                <Button size="small" onClick={() => void load(outcome, page)}>
                  {intl.formatMessage({ id: 'common.button.refresh' })}
                </Button>
              }
            />
          )}
          {!stale &&
            (selected ? (
              <>
                <Flex>
                  <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => selectCase()}
                  >
                    {t('back')}
                  </Button>
                </Flex>
                <EvaluationCase sample={selected} />
              </>
            ) : (
              <>
                {!!report?.critical_regressions && (
                  <Alert
                    type="error"
                    showIcon
                    message={intl.formatMessage(
                      { id: 'postTraining.evaluation.criticalRegressions' },
                      { count: report.critical_regressions }
                    )}
                  />
                )}
                {!!report?.methods.length && (
                  <EvaluationSummary rows={report.methods} kind="method" />
                )}
                {!!report?.groups.length && (
                  <EvaluationSummary rows={report.groups} kind="group" />
                )}
                <Flex vertical gap="small">
                  <Flex align="center" gap="small" justify="space-between" wrap>
                    <Typography.Text strong>{t('cases')}</Typography.Text>
                    <BaseSelect
                      aria-label={t('outcomeFilter')}
                      value={outcome}
                      options={outcomes.map((value) => ({
                        value,
                        label: t(`outcome.${value}`)
                      }))}
                      onChange={(value) => void load(value, 1)}
                    />
                  </Flex>
                  <Table
                    rowKey="index"
                    dataSource={loading ? [] : (report?.cases ?? [])}
                    loading={!!loading}
                    loadend={!loading}
                    scroll={{ x: true }}
                    columns={[
                      {
                        title: t('sample'),
                        dataIndex: 'index',
                        minWidth: 210,
                        span: 2,
                        render: (_, row: Case) => (
                          <Flex
                            gap="small"
                            align="center"
                            style={{ minWidth: 0 }}
                          >
                            <Typography.Text type="secondary">
                              #{row.index}
                            </Typography.Text>
                            <AutoTooltip>
                              {
                                row.messages.findLast(
                                  (message) => message.role === 'user'
                                )?.content
                              }
                            </AutoTooltip>
                          </Flex>
                        )
                      },
                      {
                        title: t('method'),
                        dataIndex: 'method',
                        minWidth: 130,
                        render: (_, row: Case) => (
                          <ThemeTag>{t(`method.${row.method}`)}</ThemeTag>
                        )
                      },
                      {
                        title: t('group'),
                        dataIndex: 'group',
                        minWidth: 125,
                        render: (_, row: Case) => (
                          <Flex gap="small" align="center" wrap>
                            <AutoTooltip>{row.group ?? '—'}</AutoTooltip>
                            {row.critical && (
                              <TextAttribute>{t('critical')}</TextAttribute>
                            )}
                          </Flex>
                        )
                      },
                      {
                        title: t('baseline'),
                        dataIndex: 'baseline',
                        minWidth: 90,
                        render: (_, row: Case) => (
                          <EvaluationStatus correct={row.baseline.correct} />
                        )
                      },
                      {
                        title: t('candidate'),
                        dataIndex: 'candidate',
                        minWidth: 90,
                        render: (_, row: Case) => (
                          <EvaluationStatus correct={row.candidate.correct} />
                        )
                      },
                      {
                        title: '',
                        dataIndex: 'index',
                        key: 'open',
                        minWidth: 94,
                        render: (_, row: Case) => (
                          <Button
                            type="link"
                            data-evaluation-case={row.index}
                            onClick={() => selectCase(row)}
                          >
                            {t('details')}
                          </Button>
                        )
                      }
                    ]}
                    empty={
                      !error && (
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description={t('empty')}
                        />
                      )
                    }
                  />
                  {(report?.total ?? 0) > pageSize && (
                    <Flex justify="end">
                      <Pagination
                        current={page}
                        total={report?.total}
                        pageSize={pageSize}
                        showSizeChanger={false}
                        onChange={(value) => void load(outcome, value)}
                      />
                    </Flex>
                  )}
                </Flex>
              </>
            ))}
        </Flex>
      </GSDrawer>
    </>
  );
}

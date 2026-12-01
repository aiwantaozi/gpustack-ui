import { ReloadOutlined } from '@ant-design/icons';
import { Table as SealTable, StatusDot } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useMemoizedFn } from 'ahooks';
import { Alert, Button, Card, Empty, Flex, Skeleton } from 'antd';
import { useEffect, useRef, useState } from 'react';
import type { EvaluationLogEntry } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';
import { fetchEvaluationLogs } from '../services/requests';
import LogDetails from './log-details';
import { mergeLogPage } from './log-pages';

const levels = {
  info: 'inactive',
  warning: 'warning',
  error: 'error'
} as const;
const eventNames = new Set([
  'task_submitted',
  'task_started',
  'task_resumed',
  'loading_benchmarks',
  'cases_prepared',
  'inference_started',
  'scoring_started',
  'judging_started',
  'batch_completed',
  'failed',
  'finished',
  'cancelled'
]);

type RequestKind = 'latest' | 'earlier';
type RequestState = 'loading' | 'failed' | 'idle';

export default function EvaluationLogs({
  taskId,
  visible,
  live
}: {
  taskId: number;
  visible: boolean;
  live: boolean;
}) {
  const intl = useIntl();
  const t = useEvaluationText();
  const [logs, setLogs] = useState<ReturnType<typeof mergeLogPage>>();
  const [status, setStatus] = useState<Record<RequestKind, RequestState>>({
    latest: 'idle',
    earlier: 'idle'
  });
  const requests = useRef<Partial<Record<RequestKind, AbortController>>>({});

  const load = useMemoizedFn(async (before?: number) => {
    const kind = before === undefined ? 'latest' : 'earlier';
    if (requests.current[kind]) return;
    const controller = new AbortController();
    requests.current[kind] = controller;
    setStatus((previous) => ({ ...previous, [kind]: 'loading' }));
    try {
      const page = await fetchEvaluationLogs(taskId, before, controller.signal);
      if (controller.signal.aborted) return;
      setLogs((previous) => mergeLogPage(previous, page, before));
      setStatus((previous) => ({ ...previous, [kind]: 'idle' }));
    } catch {
      if (!controller.signal.aborted) {
        setStatus((previous) => ({ ...previous, [kind]: 'failed' }));
      }
    } finally {
      if (requests.current[kind] === controller) delete requests.current[kind];
    }
  });

  useEffect(() => {
    if (!visible) return;
    let requested = false;
    const refreshVisible = () => {
      if (document.visibilityState === 'hidden' || (!live && requested)) return;
      requested = true;
      void load();
    };
    // Run once when opened or when the task reaches a terminal state.
    refreshVisible();
    const timer = live ? window.setInterval(refreshVisible, 5000) : undefined;
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshVisible);
      requests.current.latest?.abort();
      delete requests.current.latest;
    };
  }, [visible, live]);

  useEffect(
    () => () => {
      requests.current.earlier?.abort();
      delete requests.current.earlier;
    },
    []
  );

  const failed = status.latest === 'failed' || status.earlier === 'failed';
  const nextBefore = logs?.nextBefore;
  return (
    <Card>
      <Flex vertical gap="middle">
        <Flex gap="small" wrap>
          <Button
            icon={<ReloadOutlined />}
            loading={status.latest === 'loading'}
            onClick={() => void load()}
          >
            {intl.formatMessage({ id: 'common.button.refresh' })}
          </Button>
          {nextBefore !== undefined && (
            <Button
              loading={status.earlier === 'loading'}
              onClick={() => void load(nextBefore)}
            >
              {t('logs.loadEarlier')}
            </Button>
          )}
        </Flex>
        {failed && (
          <Alert type="error" showIcon message={t('logs.loadFailed')} />
        )}
        {!logs && !failed && <Skeleton active />}
        {logs && !logs.items.length && (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t(live ? 'logs.waiting' : 'logs.noSavedLogs')}
          />
        )}
        {!!logs?.items.length && (
          <SealTable
            dataSource={logs.items}
            rowKey="id"
            scroll={{ x: true, y: 520 }}
            columns={[
              {
                title: t('logs.time'),
                dataIndex: 'created_at',
                minWidth: 185,
                span: 1,
                render: (value: string) => (
                  <time dateTime={value}>
                    {intl.formatDate(value, {
                      dateStyle: 'short',
                      timeStyle: 'medium'
                    })}
                  </time>
                )
              },
              {
                title: t('logs.level'),
                dataIndex: 'level',
                minWidth: 130,
                span: 1,
                render: (level: EvaluationLogEntry['level']) => (
                  <StatusDot
                    statusValue={{
                      status: levels[level],
                      text: t(`logs.${level}`)
                    }}
                  />
                )
              },
              {
                title: t('logs.event'),
                dataIndex: 'event',
                minWidth: 190,
                span: 1,
                render: (event: string) =>
                  eventNames.has(event) ? t(`logs.event.${event}`) : event
              },
              {
                title: t('logs.details'),
                dataIndex: 'details',
                minWidth: 255,
                span: 3,
                render: (_value, entry: EvaluationLogEntry) => (
                  <LogDetails entry={entry} />
                )
              }
            ]}
          />
        )}
      </Flex>
    </Card>
  );
}

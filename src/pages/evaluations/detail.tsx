import PageBox from '@/pages/_components/page-box';
import { formErrorMessage } from '@/pages/post-training/components/form-error';
import useVisibleRefresh from '@/pages/post-training/services/use-visible-refresh';
import { ArrowLeftOutlined, ReloadOutlined } from '@ant-design/icons';
import { useSubmitLock } from '@gpustack/core-ui';
import { useIntl, useNavigate, useParams } from '@umijs/max';
import { useUnmountedRef } from 'ahooks';
import {
  Alert,
  Button,
  Flex,
  Popconfirm,
  Skeleton,
  Tabs,
  Typography
} from 'antd';
import { useState } from 'react';
import TaskStatus from './components/task-status';
import { evaluationsPath } from './config';
import type { EvaluationCase, ListItem } from './config/types';
import useEvaluationText from './hooks/use-evaluation-text';
import EvaluationLogs from './logs-tab';
import EvaluationReport from './report-tab';
import {
  cancelEvaluationTask,
  fetchEvaluationCases,
  fetchEvaluationTask
} from './services/requests';

const pageSize = 10;

export default function EvaluationDetail() {
  const { id } = useParams<{ id: string }>();
  const taskId = Number(id);
  const valid =
    id && /^\d+$/.test(id) && Number.isSafeInteger(taskId) && taskId > 0;
  return <EvaluationDetailPage key={id} taskId={valid ? taskId : undefined} />;
}

function EvaluationDetailPage({ taskId }: { taskId?: number }) {
  const intl = useIntl();
  const t = useEvaluationText();
  const navigate = useNavigate();
  const unmounted = useUnmountedRef();
  const { loading: cancelling, run } = useSubmitLock();
  const [activeTab, setActiveTab] = useState('report');
  const [page, setPage] = useState(1);
  const [task, setTask] = useState<ListItem>();
  const [taskFailed, setTaskFailed] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [casePage, setCasePage] = useState<{
    page: number;
    result?: { items: EvaluationCase[]; total: number };
    failed: boolean;
  }>();
  const { reload, cancel } = useVisibleRefresh(page, async (signal) => {
    if (!taskId || cancelling) return;
    await Promise.all([
      fetchEvaluationTask(taskId, signal).then(
        (value) => {
          if (signal.aborted) return;
          setTask(value);
          setTaskFailed(false);
        },
        () => {
          if (!signal.aborted) setTaskFailed(true);
        }
      ),
      fetchEvaluationCases(
        taskId,
        pageSize,
        (page - 1) * pageSize,
        signal
      ).then(
        (result) => {
          if (!signal.aborted) setCasePage({ page, result, failed: false });
        },
        () => {
          if (!signal.aborted)
            setCasePage((previous) => ({
              page,
              result: previous?.page === page ? previous.result : undefined,
              failed: true
            }));
        }
      )
    ]);
  });
  const cancelTask = () =>
    run(async () => {
      if (!taskId) return;
      cancel();
      setCancelError('');
      try {
        const updated = await cancelEvaluationTask(taskId);
        if (!unmounted.current) setTask(updated);
      } catch (error) {
        if (!unmounted.current)
          setCancelError(formErrorMessage(error, t('cancelFailed')));
      }
    });

  const activePage = casePage?.page === page ? casePage : undefined;
  const canCancel =
    task && ['queued', 'running', 'pending', 'claimed'].includes(task.state);

  return (
    <PageBox>
      <Flex vertical gap="middle">
        <Flex justify="space-between" align="start" gap="middle" wrap>
          <Flex align="center" gap="small" wrap>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              aria-label={t('back')}
              onClick={() => navigate(evaluationsPath)}
            />
            {task && (
              <>
                <Typography.Title
                  level={3}
                  style={{ margin: 0, overflowWrap: 'anywhere' }}
                >
                  {task.name}
                </Typography.Title>
                <TaskStatus task={task} />
              </>
            )}
          </Flex>
          {taskId && (
            <Flex gap="small" wrap>
              {activeTab === 'report' && (
                <Button
                  icon={<ReloadOutlined />}
                  disabled={cancelling}
                  onClick={() => void reload()}
                >
                  {intl.formatMessage({ id: 'common.button.refresh' })}
                </Button>
              )}
              {canCancel && (
                <Popconfirm title={t('cancelConfirm')} onConfirm={cancelTask}>
                  <Button danger loading={cancelling}>
                    {t('cancelTask')}
                  </Button>
                </Popconfirm>
              )}
            </Flex>
          )}
        </Flex>
        {(!taskId || taskFailed) && (
          <Alert type="error" showIcon message={t('loadTaskFailed')} />
        )}
        {cancelError && <Alert type="error" showIcon message={cancelError} />}
        {!!taskId && !task && !taskFailed && <Skeleton active />}
        {task && (
          <>
            {task.error && <Alert type="error" showIcon message={task.error} />}
            <Tabs
              type="card"
              size="middle"
              activeKey={activeTab}
              onChange={setActiveTab}
              items={[
                {
                  key: 'report',
                  label: t('report'),
                  children: (
                    <EvaluationReport
                      task={task}
                      page={page}
                      pageSize={pageSize}
                      cases={activePage?.result}
                      failed={!!activePage?.failed}
                      onPageChange={setPage}
                    />
                  )
                },
                {
                  key: 'logs',
                  label: t('logs.tab'),
                  children: (
                    <EvaluationLogs
                      taskId={task.id}
                      visible={activeTab === 'logs'}
                      live={task.state === 'queued' || task.state === 'running'}
                    />
                  )
                }
              ]}
            />
          </>
        )}
      </Flex>
    </PageBox>
  );
}

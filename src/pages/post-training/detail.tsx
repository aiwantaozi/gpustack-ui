import { GPUSTACK_API_BASE_URL } from '@/config/settings';
import PageBox from '@/pages/_components/page-box';
import {
  ArrowLeftOutlined,
  DownloadOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Link, useIntl, useNavigate, useParams } from '@umijs/max';
import { useUnmountedRef } from 'ahooks';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Divider,
  Flex,
  Popconfirm,
  Skeleton,
  Tabs,
  Typography
} from 'antd';
import { useRef, useState } from 'react';
import Candidate from './components/candidate';
import JobStatus from './components/job-status';
import Metrics from './components/metrics';
import Trajectories from './components/trajectories';
import { opdOptionGroups } from './config/opd-options';
import type {
  TrainingJob,
  TrainingMetric,
  TrainingTrajectoryEvent
} from './config/types';
import {
  changeJob,
  fetchJob,
  fetchMetrics,
  fetchTrajectories
} from './services/requests';
import useVisibleRefresh from './services/use-visible-refresh';

export default function PostTrainingDetail() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const jobId = Number(id);
  const validId = Number.isSafeInteger(jobId) && jobId > 0;
  const [view, setView] = useState<{
    job: TrainingJob;
    points: TrainingMetric[];
    metricsFailed: boolean;
    detailsLoading: boolean;
    trajectories: TrainingTrajectoryEvent[];
    trajectoriesFailed: boolean;
  }>();
  const [failedId, setFailedId] = useState<number>();
  const [pending, setPending] = useState<'cancel' | 'resume'>();
  const changing = useRef(false);
  const unmounted = useUnmountedRef();
  const activeId = useRef(jobId);
  activeId.current = jobId;

  const { reload, cancel } = useVisibleRefresh(jobId, async (signal) => {
    if (!validId || changing.current) return;
    const [job] = await Promise.allSettled([fetchJob(jobId, signal)]);
    if (signal.aborted) return;
    if (job.status === 'rejected') {
      setFailedId(jobId);
      return;
    }

    setFailedId(undefined);
    setView((previous) =>
      previous?.job.id === jobId
        ? { ...previous, job: job.value }
        : {
            job: job.value,
            points: [],
            metricsFailed: false,
            trajectories: [],
            trajectoriesFailed: false,
            detailsLoading: true
          }
    );
    const [metrics, trajectoryEvents] = await Promise.allSettled([
      fetchMetrics(jobId, signal),
      job.value.recipe === 'agentic-grpo'
        ? fetchTrajectories(jobId, signal)
        : Promise.resolve([])
    ]);
    if (signal.aborted) return;
    setView((previous) => ({
      job: job.value,
      points:
        metrics.status === 'fulfilled'
          ? metrics.value
          : previous?.job.id === jobId
            ? previous.points
            : [],
      metricsFailed: metrics.status === 'rejected',
      trajectories:
        trajectoryEvents.status === 'fulfilled'
          ? trajectoryEvents.value
          : previous?.job.id === jobId
            ? previous.trajectories
            : [],
      trajectoriesFailed: trajectoryEvents.status === 'rejected',
      detailsLoading: false
    }));
  });

  const current = view?.job.id === jobId ? view : undefined;
  const job = current?.job;
  const opdOptions = job?.recipe === 'opd' ? job.opd_options : undefined;
  const canCancel =
    job?.state === 'queued' ||
    job?.state === 'claimed' ||
    job?.state === 'running';
  const canResume =
    (job?.state === 'cancelled' || job?.state === 'failed') && !!job.checkpoint;

  const update = async (action: 'cancel' | 'resume') => {
    if (changing.current) return;
    changing.current = true;
    setPending(action);
    cancel();
    try {
      const next = await changeJob(jobId, action);
      if (!unmounted.current && activeId.current === jobId) {
        setView((previous) => ({
          job: next,
          points: previous?.job.id === jobId ? previous.points : [],
          metricsFailed:
            previous?.job.id === jobId ? previous.metricsFailed : false,
          detailsLoading:
            previous?.job.id === jobId ? previous.detailsLoading : true,
          trajectories: previous?.job.id === jobId ? previous.trajectories : [],
          trajectoriesFailed:
            previous?.job.id === jobId ? previous.trajectoriesFailed : false
        }));
      }
    } catch {
      // The shared request handler displays the backend error.
    } finally {
      changing.current = false;
      if (!unmounted.current) {
        setPending(undefined);
        void reload();
      }
    }
  };

  const copy = (value: string | null | undefined) =>
    value ? (
      <Typography.Text
        copyable={{ text: value }}
        style={{ overflowWrap: 'anywhere', minWidth: 0 }}
      >
        {value}
      </Typography.Text>
    ) : (
      '—'
    );

  return (
    <PageBox>
      <Flex vertical gap="middle">
        <Flex justify="space-between" align="start" gap="middle" wrap>
          <Flex align="center" gap="small" wrap>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              aria-label={t('job.back')}
              onClick={() => navigate('/models/post-training')}
            />
            {job && (
              <>
                <Typography.Title
                  level={3}
                  style={{ margin: 0, fontSize: 20, overflowWrap: 'anywhere' }}
                >
                  {job.name}
                </Typography.Title>
                <JobStatus job={job} />
              </>
            )}
          </Flex>
          {validId && (
            <Flex gap="small" wrap>
              <Button
                icon={<ReloadOutlined />}
                disabled={!!pending}
                onClick={() => void reload()}
              >
                {intl.formatMessage({ id: 'common.button.refresh' })}
              </Button>
              {job?.state === 'succeeded' && job.artifact && (
                <Button
                  href={`/${GPUSTACK_API_BASE_URL}/post-training/jobs/${job.id}/artifact`}
                  download
                  icon={<DownloadOutlined />}
                >
                  {t('job.downloadArtifact')}
                </Button>
              )}
              {canCancel && (
                <Popconfirm
                  title={t('job.cancelConfirm')}
                  onConfirm={() => update('cancel')}
                >
                  <Button danger loading={pending === 'cancel'}>
                    {t('job.cancel')}
                  </Button>
                </Popconfirm>
              )}
              {canResume && (
                <Button
                  type="primary"
                  loading={pending === 'resume'}
                  onClick={() => void update('resume')}
                >
                  {t('job.resume')}
                </Button>
              )}
            </Flex>
          )}
        </Flex>
        {(!validId || failedId === jobId) && (
          <Alert showIcon type="error" message={t('job.loadFailed')} />
        )}
        {validId && failedId !== jobId && !job && <Skeleton active />}
        {job && current && (
          <>
            {job.error && <Alert showIcon type="error" message={job.error} />}
            <Tabs
              key={job.id}
              type="card"
              size="middle"
              items={[
                {
                  key: 'overview',
                  label: intl.formatMessage({ id: 'modelMonitoring.overview' }),
                  children: (
                    <Card>
                      <Descriptions
                        size="small"
                        column={{ xs: 1, sm: 2, lg: 3 }}
                        items={[
                          {
                            key: 'state',
                            label: intl.formatMessage({
                              id: 'common.table.status'
                            }),
                            children: <JobStatus job={job} />
                          },
                          {
                            key: 'recipe',
                            label: t('job.recipe'),
                            children: job.recipe
                          },
                          {
                            key: 'model',
                            label: t(
                              job.recipe === 'opd' ? 'job.student' : 'job.model'
                            ),
                            children: copy(job.model_id),
                            span: 'filled'
                          },
                          ...(job.teacher_model_id
                            ? [
                                {
                                  key: 'teacher',
                                  label: t('job.teacher'),
                                  children: copy(job.teacher_model_id),
                                  span: 'filled' as const
                                }
                              ]
                            : []),
                          {
                            key: 'steps',
                            label: t('job.maxSteps'),
                            children: job.max_steps
                          },
                          {
                            key: 'attempt',
                            label: t('job.attempt'),
                            children: job.attempt
                          },
                          {
                            key: 'dataset',
                            label: t('job.dataset'),
                            children: (
                              <Link
                                to={`/models/datasets?dataset=${job.dataset_id}`}
                              >
                                #{job.dataset_id}
                              </Link>
                            )
                          },
                          {
                            key: 'worker',
                            label: t('job.worker'),
                            children: job.worker_id ?? '—'
                          },
                          {
                            key: 'artifact',
                            label: t('job.artifact'),
                            children: copy(job.artifact),
                            span: 'filled'
                          },
                          {
                            key: 'checkpoint',
                            label: t('job.checkpoint'),
                            children: copy(job.checkpoint),
                            span: 'filled'
                          }
                        ]}
                      />
                      {opdOptions && (
                        <>
                          <Divider />
                          <Typography.Title level={5} className="m-t-0">
                            {t('opd.advanced')}
                          </Typography.Title>
                          <Flex vertical gap="middle">
                            {opdOptionGroups.map(({ title, fields }) => (
                              <Descriptions
                                key={title}
                                title={t(`opd.${title}`)}
                                size="small"
                                column={{ xs: 1, sm: 2, lg: 3 }}
                                items={fields.map(({ key }) => ({
                                  key,
                                  label: t(`opd.${key}`),
                                  children: intl.formatNumber(opdOptions[key], {
                                    maximumSignificantDigits: 15,
                                    useGrouping: false
                                  })
                                }))}
                              />
                            ))}
                          </Flex>
                        </>
                      )}
                    </Card>
                  )
                },
                {
                  key: 'metrics',
                  label: t('metrics.title'),
                  children: current.detailsLoading ? (
                    <Skeleton active />
                  ) : (
                    <>
                      {current.metricsFailed && (
                        <Alert
                          showIcon
                          type="warning"
                          message={t('metrics.failed')}
                        />
                      )}
                      <Metrics
                        points={current.points}
                        currentAttempt={job.attempt}
                      />
                    </>
                  )
                },
                ...(job.recipe === 'agentic-grpo'
                  ? [
                      {
                        key: 'trajectories',
                        label: t('trace.title'),
                        children: (
                          <Trajectories
                            events={current.trajectories}
                            currentAttempt={job.attempt}
                            failed={current.trajectoriesFailed}
                          />
                        )
                      }
                    ]
                  : []),
                ...(job.state === 'succeeded' && job.artifact
                  ? [
                      {
                        key: 'candidate',
                        label: t('candidate.title'),
                        children: (
                          <Candidate
                            jobId={job.id}
                            evaluationRowCount={job.evaluation_row_count}
                            baseModelId={job.model_id}
                            clusterId={job.cluster_id ?? undefined}
                          />
                        )
                      }
                    ]
                  : [])
              ]}
            />
          </>
        )}
      </Flex>
    </PageBox>
  );
}

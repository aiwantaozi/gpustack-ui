import PageBox from '@/pages/_components/page-box';
import { trainingArtifactDeploymentPath } from '@/pages/llmodels/config/training-artifact';
import { convertFileSize } from '@/utils';
import {
  ArrowLeftOutlined,
  CopyOutlined,
  DownloadOutlined,
  ReloadOutlined,
  RocketOutlined
} from '@ant-design/icons';
import { ThemeTag } from '@gpustack/core-ui';
import {
  Link,
  useAccess,
  useIntl,
  useLocation,
  useNavigate,
  useParams
} from '@umijs/max';
import { useRequest, useUnmountedRef } from 'ahooks';
import {
  Alert,
  App,
  Button,
  Card,
  Descriptions,
  Divider,
  Flex,
  Popconfirm,
  Skeleton,
  Tabs,
  Tooltip,
  Typography
} from 'antd';
import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import AddJobModal from './components/add-job-modal';
import Candidate from './components/candidate';
import { formErrorMessage } from './components/form-error';
import JobStatus from './components/job-status';
import Metrics from './components/metrics';
import ResourceEstimate from './components/resource-estimate';
import TrainingErrorAlert from './components/training-error-alert';
import TrainingLogs from './components/training-logs';
import TrainingOptionsSummary from './components/training-options-summary';
import TrainingOutputs from './components/training-outputs';
import Trajectories from './components/trajectories';
import { jobDatasetVersion } from './config/dataset-version';
import {
  canForceCancel,
  hasTrainingArtifact,
  jobLifecycleAction,
  trainingArtifactPath,
  trainingJobEvaluationPath,
  trainingJobPath,
  type JobLifecycleAction
} from './config/job-actions';
import { executorLabel, shortImageDigest } from './config/training-error';
import { oomRetryProgress } from './config/training-options';
import { hasPortableCheckpoint } from './config/training-outputs';
import type {
  TrainingJob,
  TrainingMetric,
  TrainingModelSource,
  TrainingOutput,
  TrainingTrajectoryEvent
} from './config/types';
import {
  changeJob,
  fetchDatasets,
  fetchJob,
  fetchMetrics,
  fetchOutputs,
  fetchRecipes,
  fetchTrajectories
} from './services/requests';
import useVisibleRefresh from './services/use-visible-refresh';

export default function PostTrainingDetail() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { canSeeAdmin } = useAccess();
  const { pathname, search } = useLocation();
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
    /** Stored checkpoints and artifacts; empty without object storage. */
    outputs: TrainingOutput[];
  }>();
  const [failedId, setFailedId] = useState<number>();
  const [pending, setPending] = useState<JobLifecycleAction>();
  const [copySource, setCopySource] = useState<TrainingJob>();
  const copyCatalog = useRequest(
    async () => {
      const [recipes, datasets] = await Promise.all([
        fetchRecipes(),
        fetchDatasets()
      ]);
      return { recipes, datasets };
    },
    { manual: true }
  );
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
            outputs: [],
            detailsLoading: true
          }
    );
    const [metrics, trajectoryEvents, outputs] = await Promise.allSettled([
      fetchMetrics(jobId, signal),
      job.value.recipe === 'agentic-grpo'
        ? fetchTrajectories(jobId, signal)
        : Promise.resolve([]),
      fetchOutputs(jobId, signal)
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
      // Older servers lack the endpoint, so a failure keeps the last list
      // instead of showing an error.
      outputs:
        outputs.status === 'fulfilled'
          ? outputs.value
          : previous?.job.id === jobId
            ? previous.outputs
            : [],
      detailsLoading: false
    }));
  });

  const current = view?.job.id === jobId ? view : undefined;
  const job = current?.job;
  const assignedGpus = job?.assigned_gpus?.length
    ? job.assigned_gpus
    : job?.assigned_gpu
      ? [job.assigned_gpu]
      : [];
  const epochs = job?.training_options?.num_train_epochs;
  const tabQuery = new URLSearchParams(search);
  const backSearch = tabQuery.get('backSearch');
  const jobsRoute = backSearch
    ? `/models/post-training?${new URLSearchParams({ search: backSearch })}`
    : '/models/post-training';
  const selectedTab = tabQuery.get('tab');
  const availableTabs = ['overview', 'metrics', 'logs'];
  const hasArtifact = job && hasTrainingArtifact(job);
  if (job?.recipe === 'agentic-grpo') availableTabs.push('trajectories');
  if (hasArtifact) availableTabs.push('candidate');
  const activeTab =
    selectedTab && availableTabs.includes(selectedTab)
      ? selectedTab
      : 'overview';
  const sourceInView = copySource?.id === jobId ? copySource : undefined;
  const copyReady =
    sourceInView &&
    copyCatalog.data &&
    !copyCatalog.loading &&
    !copyCatalog.error;
  const copyRecipeAvailable = copyCatalog.data?.recipes.some(
    (recipe) => recipe.id === sourceInView?.recipe
  );
  const lifecycleAction = job && jobLifecycleAction(job);
  const forceCancelAvailable = !!job && canForceCancel(job, !!canSeeAdmin);
  const executorDigest = shortImageDigest(job?.executor?.image_digest);
  const resumeFromSharedCheckpoint =
    lifecycleAction === 'resume' &&
    !!current &&
    hasPortableCheckpoint(current.job, current.outputs);

  const update = async (action: JobLifecycleAction) => {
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
            previous?.job.id === jobId ? previous.trajectoriesFailed : false,
          outputs: previous?.job.id === jobId ? previous.outputs : []
        }));
      }
    } catch (cause) {
      // The shared request handler displays other backend errors.
      if (action === 'forceCancel' && !unmounted.current) {
        void message.error(formErrorMessage(cause, t('job.forceCancelFailed')));
      }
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

  const modelWithSource = (
    value: string | null | undefined,
    source: TrainingModelSource | null | undefined
  ) => {
    const labels = {
      huggingface: 'Hugging Face',
      modelscope: 'ModelScope',
      local_path: t('job.modelSelection.local')
    };
    return source ? (
      <Flex gap="small" align="center" wrap>
        {copy(value)}
        <ThemeTag>{labels[source]}</ThemeTag>
      </Flex>
    ) : (
      copy(value)
    );
  };

  return (
    <PageBox>
      <Flex vertical gap="middle">
        <Flex justify="space-between" align="start" gap="middle" wrap>
          <Flex align="center" gap="small" wrap>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              aria-label={t('job.back')}
              onClick={() => navigate(jobsRoute)}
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
              {hasArtifact && (
                <Button
                  href={trainingArtifactPath(job.id)}
                  download
                  icon={<DownloadOutlined />}
                >
                  {t('job.downloadArtifact')}
                </Button>
              )}
              {job && (
                <Button
                  icon={<CopyOutlined />}
                  loading={copyCatalog.loading}
                  onClick={() => {
                    setCopySource(job);
                    copyCatalog.run();
                  }}
                >
                  {t('job.copy')}
                </Button>
              )}
              {job && (
                <Button
                  onClick={() => navigate(trainingJobEvaluationPath(job))}
                >
                  {intl.formatMessage({ id: 'evaluations.create' })}
                </Button>
              )}
              {lifecycleAction && (
                <Popconfirm
                  title={t(`job.${lifecycleAction}Confirm`)}
                  description={
                    resumeFromSharedCheckpoint && (
                      <Typography.Paragraph
                        type="secondary"
                        className="m-0"
                        style={{ maxWidth: 320 }}
                      >
                        {t('job.resumeSharedCheckpoint')}
                      </Typography.Paragraph>
                    )
                  }
                  okText={t(`job.${lifecycleAction}`)}
                  okButtonProps={{ danger: lifecycleAction === 'cancel' }}
                  onConfirm={() => update(lifecycleAction)}
                >
                  <Button
                    type={lifecycleAction === 'resume' ? 'primary' : 'default'}
                    danger={lifecycleAction === 'cancel'}
                    loading={pending === lifecycleAction}
                  >
                    {t(`job.${lifecycleAction}`)}
                  </Button>
                </Popconfirm>
              )}
              {forceCancelAvailable && (
                <Popconfirm
                  title={t('job.forceCancelConfirm')}
                  description={
                    <Typography.Paragraph
                      type="secondary"
                      className="m-0"
                      style={{ maxWidth: 320 }}
                    >
                      {t('job.forceCancelHelp')}
                    </Typography.Paragraph>
                  }
                  okText={t('job.forceCancel')}
                  okButtonProps={{ danger: true }}
                  onConfirm={() => update('forceCancel')}
                >
                  <Button danger loading={pending === 'forceCancel'}>
                    {t('job.forceCancel')}
                  </Button>
                </Popconfirm>
              )}
              {hasArtifact && (
                <Button
                  type="primary"
                  icon={<RocketOutlined />}
                  onClick={() =>
                    navigate(trainingArtifactDeploymentPath(job.id))
                  }
                >
                  {t('deployment.action')}
                </Button>
              )}
            </Flex>
          )}
        </Flex>
        {(!validId || failedId === jobId) && (
          <Alert showIcon type="error" message={t('job.loadFailed')} />
        )}
        {validId && failedId !== jobId && !job && <Skeleton active />}
        {sourceInView && copyCatalog.error && (
          <Alert showIcon type="error" message={t('job.copyLoadFailed')} />
        )}
        {copyReady && !copyRecipeAvailable && (
          <Alert
            showIcon
            type="warning"
            message={t('job.copyRecipeUnavailable')}
          />
        )}
        {copyReady && copyRecipeAvailable && (
          <AddJobModal
            key={sourceInView.id}
            sourceJob={sourceInView}
            recipes={copyCatalog.data?.recipes ?? []}
            datasets={copyCatalog.data?.datasets ?? []}
            onClose={() => setCopySource(undefined)}
            onCreated={(created) => {
              setCopySource(undefined);
              navigate(trainingJobPath(created.id, backSearch ?? ''));
            }}
          />
        )}
        {job && current && (
          <>
            <TrainingErrorAlert job={job} />
            {job.retry_note && (
              <Alert
                showIcon
                type="info"
                message={t('job.retryNote')}
                description={job.retry_note}
              />
            )}
            {job.state === 'queued' && job.queue_reason && (
              <Alert
                showIcon
                type="info"
                message={t(`logs.queue.${job.queue_reason}`)}
              />
            )}
            <Tabs
              key={job.id}
              type="card"
              size="middle"
              activeKey={activeTab}
              onChange={(tab) => {
                if (tab === 'overview') tabQuery.delete('tab');
                else tabQuery.set('tab', tab);
                navigate(
                  { pathname, search: tabQuery.toString() },
                  { replace: true }
                );
              }}
              items={[
                {
                  key: 'overview',
                  label: intl.formatMessage({ id: 'modelMonitoring.overview' }),
                  children: (
                    <Flex vertical gap="middle">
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
                                job.recipe === 'opd'
                                  ? 'job.student'
                                  : 'job.model'
                              ),
                              children: modelWithSource(
                                job.model_id,
                                job.model_source
                              ),
                              span: 'filled'
                            },
                            ...(job.teacher_model_id
                              ? [
                                  {
                                    key: 'teacher',
                                    label: t('job.teacher'),
                                    children: modelWithSource(
                                      job.teacher_model_id,
                                      job.teacher_model_source
                                    ),
                                    span: 'filled' as const
                                  }
                                ]
                              : []),
                            {
                              key: 'length',
                              label: t('options.length'),
                              children:
                                job.max_steps == null && epochs != null
                                  ? intl.formatMessage(
                                      { id: 'postTraining.job.epochCount' },
                                      { count: epochs }
                                    )
                                  : intl.formatMessage(
                                      { id: 'postTraining.job.stepCount' },
                                      { count: job.max_steps ?? 0 }
                                    )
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
                                  {jobDatasetVersion(job) !== undefined &&
                                    ` · ${intl.formatMessage(
                                      {
                                        id: 'postTraining.dataset.version.label'
                                      },
                                      { version: jobDatasetVersion(job) }
                                    )}`}
                                </Link>
                              )
                            },
                            {
                              key: 'worker',
                              label: t('job.worker'),
                              children: job.worker_id ?? '—'
                            },
                            {
                              key: 'started_at',
                              label: t('job.startedAt'),
                              children: job.started_at
                                ? dayjs(job.started_at).format(
                                    'YYYY-MM-DD HH:mm:ss'
                                  )
                                : '—'
                            },
                            {
                              key: 'heartbeat',
                              label: t('job.heartbeat'),
                              children: job.heartbeat_at
                                ? dayjs(job.heartbeat_at).format(
                                    'YYYY-MM-DD HH:mm:ss'
                                  )
                                : '—'
                            },
                            {
                              key: 'executor',
                              label: t('job.executor'),
                              children: job.executor ? (
                                <Flex gap="small" align="center" wrap>
                                  {executorLabel(job.executor)}
                                  {executorDigest && (
                                    <Tooltip title={job.executor.image}>
                                      <Typography.Text
                                        code
                                        copyable={{
                                          text: job.executor.image_digest ?? ''
                                        }}
                                      >
                                        {executorDigest}
                                      </Typography.Text>
                                    </Tooltip>
                                  )}
                                </Flex>
                              ) : (
                                '—'
                              )
                            },
                            ...(job.min_gpu_memory_gib == null
                              ? []
                              : [
                                  {
                                    key: 'min_gpu_memory_gib',
                                    label: t('job.minGpuMemory'),
                                    children: `${intl.formatNumber(job.min_gpu_memory_gib)} GiB`
                                  }
                                ]),
                            {
                              key: 'gpu_count',
                              label: t('job.gpuCount'),
                              children: job.gpu_count ?? 1
                            },
                            {
                              key: 'oom_retries',
                              label: t('job.oomRetries'),
                              children: oomRetryProgress(job)
                            },
                            {
                              key: 'assigned_gpu',
                              label: t('job.assignedGpu'),
                              children: assignedGpus.length ? (
                                <Flex vertical gap={4}>
                                  {assignedGpus.map((gpu) => (
                                    <Typography.Text
                                      key={gpu.uuid || gpu.index}
                                      copyable={{ text: gpu.uuid }}
                                    >
                                      {[
                                        `GPU #${gpu.index}`,
                                        gpu.name,
                                        gpu.memory_bytes
                                          ? convertFileSize(gpu.memory_bytes)
                                          : undefined
                                      ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </Typography.Text>
                                  ))}
                                </Flex>
                              ) : (
                                '—'
                              ),
                              span: 'filled'
                            },
                            ...(job.resource_estimate
                              ? [
                                  {
                                    key: 'resource_estimate',
                                    label: t('gpu.estimate'),
                                    children: (
                                      <ResourceEstimate
                                        estimate={job.resource_estimate}
                                        hasOverride={
                                          job.min_gpu_memory_gib != null
                                        }
                                      />
                                    ),
                                    span: 'filled' as const
                                  }
                                ]
                              : []),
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
                        {(job.training_options ||
                          job.dpo_options ||
                          job.opd_options) && (
                          <>
                            <Divider />
                            <TrainingOptionsSummary job={job} />
                          </>
                        )}
                      </Card>
                      <TrainingOutputs outputs={current.outputs} />
                    </Flex>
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
                {
                  key: 'logs',
                  label: t('logs.title'),
                  children: <TrainingLogs job={job} />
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
                ...(hasArtifact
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

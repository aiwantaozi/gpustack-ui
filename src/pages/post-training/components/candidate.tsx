import { StatusDot } from '@gpustack/core-ui';
import { Link, useIntl } from '@umijs/max';
import { useUnmountedRef } from 'ahooks';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Flex,
  Popconfirm,
  Progress,
  Skeleton,
  Typography
} from 'antd';
import { isAxiosError } from 'axios';
import { useRef, useState } from 'react';
import { gateHelpValues } from '../config/candidate-gate';
import {
  canChangeCandidate,
  isCandidateComparisonActive
} from '../config/candidate-run';
import type {
  CandidateAction,
  CandidateBinding,
  CandidateCapabilities,
  CandidateComparisonStage,
  TrainingCandidate
} from '../config/types';
import {
  bindCandidate,
  cancelCandidateComparison,
  changeCandidate,
  fetchCandidate,
  fetchCandidateCapabilities
} from '../services/requests';
import useVisibleRefresh from '../services/use-visible-refresh';
import CandidateGateDetails, { CandidateGateReasons } from './candidate-gate';
import CandidateRoutePicker from './candidate-route-picker';
import EvaluationReview from './evaluation-review';

interface CandidateView {
  capabilities?: CandidateCapabilities;
  candidate?: TrainingCandidate | null;
  failed?: boolean;
}

type CandidateMutation = CandidateAction | 'bind' | 'cancel';

export default function Candidate({
  jobId,
  evaluationRowCount,
  baseModelId,
  clusterId
}: {
  jobId: number;
  evaluationRowCount?: number | null;
  baseModelId: string;
  clusterId?: number | null;
}) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.candidate.${id}` });
  const unmounted = useUnmountedRef();
  const [view, setView] = useState<CandidateView>({});
  const [pending, setPending] = useState<CandidateMutation>();
  const [error, setError] = useState<string>();
  const mutating = useRef(false);
  const releaseSnapshot = useRef<TrainingCandidate>();
  const refreshCapabilities = useRef(false);
  const { capabilities, candidate, failed } = view;
  const comparisonRun = candidate?.comparison_run;
  const comparisonActive = isCandidateComparisonActive(comparisonRun);
  const { cancel, reload } = useVisibleRefresh(
    jobId,
    async (signal) => {
      if (mutating.current) return;
      let currentCapabilities = refreshCapabilities.current
        ? undefined
        : capabilities;
      refreshCapabilities.current = false;
      try {
        currentCapabilities =
          currentCapabilities ?? (await fetchCandidateCapabilities(signal));
        const currentCandidate = currentCapabilities.enabled
          ? await fetchCandidate(jobId, signal)
          : null;
        if (!signal.aborted)
          setView({
            capabilities: currentCapabilities,
            candidate: currentCandidate
          });
      } catch {
        if (!signal.aborted) {
          setView((previous) => ({
            ...previous,
            capabilities: currentCapabilities,
            failed: true
          }));
        }
      }
    },
    comparisonActive ? 3000 : 5000
  );

  const run = async (
    action: CandidateMutation,
    request: () => Promise<TrainingCandidate>
  ) => {
    if (mutating.current) return;
    mutating.current = true;
    setPending(action);
    setError(undefined);
    cancel();
    try {
      const candidate = await request();
      if (!unmounted.current)
        setView((previous) => ({ ...previous, candidate }));
    } catch (cause) {
      if (!unmounted.current) {
        const response = isAxiosError(cause) ? cause.response?.data : undefined;
        const reason =
          response?.message ?? response?.error?.message ?? response?.detail;
        setError(typeof reason === 'string' ? reason : t('actionFailed'));
      }
    } finally {
      mutating.current = false;
      if (!unmounted.current) {
        setPending(undefined);
        void reload();
      }
    }
  };

  const minimum = capabilities?.minimum_cases ?? 0;
  const maximum = capabilities?.maximum_cases ?? 200;
  const invalidEvaluationCount =
    evaluationRowCount != null &&
    (evaluationRowCount < minimum || evaluationRowCount > maximum);

  const change = async (action: CandidateComparisonStage) => {
    if (candidate && !failed && canChangeCandidate(candidate, action)) {
      await run(action, () => changeCandidate(candidate, action));
    }
  };
  const cancelComparison = () => {
    if (candidate && comparisonActive) {
      void run('cancel', () => cancelCandidateComparison(candidate));
    }
  };
  const confirmChange = async (action: 'publish' | 'rollback') => {
    const snapshot = releaseSnapshot.current;
    if (
      !snapshot ||
      candidate?.version !== snapshot.version ||
      candidate.route_version !== snapshot.route_version ||
      !canChangeCandidate(candidate, action) ||
      failed
    ) {
      setError(t('releaseChanged'));
      return;
    }
    await run(action, () => changeCandidate(snapshot, action));
  };
  const captureReleaseVersion = (open: boolean) => {
    if (open) releaseSnapshot.current = candidate ?? undefined;
  };
  const route =
    candidate?.route_name ?? (candidate ? `#${candidate.route_id}` : '—');
  const confirmTitle = (action: 'publish' | 'rollback') =>
    intl.formatMessage(
      { id: `postTraining.candidate.${action}Confirm` },
      { route }
    );
  const comparison = candidate?.comparison;
  // Scores count paired valid cases; legacy records scored every case.
  const scored = comparison?.paired ?? comparison?.evaluated ?? 0;
  const gateReasons =
    comparison?.passed === false && comparison.reasons?.length ? (
      <CandidateGateReasons comparison={comparison} />
    ) : undefined;
  const canCompare =
    candidate &&
    (candidate.state === 'bound' || candidate.state === 'evaluated');
  const disableMutation = !!pending || !!failed;
  const disableBaseline =
    disableMutation || !canChangeCandidate(candidate, 'baseline');
  const disableCandidate =
    disableMutation || !canChangeCandidate(candidate, 'candidate');
  const disablePublish =
    disableMutation || !canChangeCandidate(candidate, 'publish');
  const disableRollback =
    disableMutation || !canChangeCandidate(candidate, 'rollback');
  const needsBaseline =
    candidate &&
    !candidate.baseline_ready &&
    (candidate.state === 'published' ||
      (canCompare && !candidate.baseline_evaluated));
  const readinessHint = needsBaseline
    ? 'waitForBaseline'
    : canCompare && !candidate.ready
      ? 'waitForDeployment'
      : undefined;
  const score = (correct: number, evaluated: number) =>
    intl.formatMessage(
      { id: 'postTraining.candidate.score' },
      { correct, evaluated }
    );
  const progress =
    comparisonRun &&
    intl.formatMessage(
      { id: 'postTraining.candidate.run.progress' },
      {
        completed: comparisonRun.completed_cases,
        total: comparisonRun.case_count
      }
    );

  return (
    <Card>
      <Flex vertical gap="middle">
        <Flex justify="space-between" align="start" gap="small" wrap>
          {capabilities?.enabled && (candidate || !invalidEvaluationCount) && (
            <Typography.Text type="secondary" style={{ flex: '1 1 260px' }}>
              {intl.formatMessage(
                { id: 'postTraining.candidate.gateHelp' },
                gateHelpValues(capabilities)
              )}
            </Typography.Text>
          )}
          <Button
            type="link"
            size="small"
            style={{ marginInlineStart: 'auto' }}
            disabled={!!pending}
            onClick={() => {
              refreshCapabilities.current = true;
              void reload();
            }}
          >
            {intl.formatMessage({ id: 'common.button.refresh' })}
          </Button>
        </Flex>
        {failed && <Alert type="warning" showIcon message={t('loadFailed')} />}
        {error && <Alert type="error" showIcon message={error} />}
        {!capabilities && !failed && (
          <Skeleton active paragraph={{ rows: 2 }} />
        )}
        {capabilities?.enabled === false && (
          <Alert type="info" showIcon message={t('disabled')} />
        )}
        {capabilities?.enabled &&
          !failed &&
          candidate === null &&
          invalidEvaluationCount && (
            <Alert
              type="warning"
              showIcon
              message={intl.formatMessage(
                { id: 'postTraining.candidate.evaluationCount' },
                { count: evaluationRowCount, minimum, maximum }
              )}
              action={<Link to="/models/datasets">{t('openDatasets')}</Link>}
            />
          )}
        {candidate === null &&
          capabilities?.enabled &&
          !invalidEvaluationCount && (
            <CandidateRoutePicker
              baseModelId={baseModelId}
              clusterId={clusterId}
              disabled={disableMutation}
              pending={pending === 'bind'}
              onBind={(data: CandidateBinding) =>
                run('bind', () => bindCandidate(jobId, data))
              }
            />
          )}
        {candidate && (
          <>
            <Descriptions
              column={{ xs: 1, sm: 2, lg: 3 }}
              items={[
                {
                  key: 'route',
                  label: t('testingRoute'),
                  children: route
                },
                {
                  key: 'model',
                  label: t('deployment'),
                  children: (
                    <Link
                      to={`/models/deployments/detail?id=${candidate.model_id}`}
                    >
                      {candidate.model_name}
                    </Link>
                  )
                },
                {
                  key: 'state',
                  label: t('state'),
                  children: (
                    <StatusDot
                      statusValue={{
                        status:
                          candidate.state === 'published'
                            ? 'success'
                            : candidate.state === 'bound'
                              ? 'transitioning'
                              : 'inactive',
                        text: t(`state.${candidate.state}`)
                      }}
                    />
                  )
                },
                {
                  key: 'baseline',
                  label: t('baselineScore'),
                  children: comparison
                    ? score(comparison.baseline_correct, scored)
                    : candidate.baseline_evaluated
                      ? t('scored')
                      : t('notScored')
                },
                {
                  key: 'candidate',
                  label: t('candidateScore'),
                  children: comparison
                    ? score(comparison.candidate_correct, scored)
                    : candidate.ready
                      ? t('notScored')
                      : t('waiting')
                },
                {
                  key: 'gate',
                  label: t('qualityGate'),
                  children: comparison ? (
                    <StatusDot
                      statusValue={{
                        status: comparison.passed ? 'success' : 'error',
                        text: t(comparison.passed ? 'passed' : 'blocked')
                      }}
                    />
                  ) : (
                    t('waiting')
                  )
                }
              ]}
            />
            {comparisonRun && comparisonActive && (
              <Alert
                type="info"
                showIcon
                title={t(
                  comparisonRun.stage === 'baseline'
                    ? 'run.stageBaseline'
                    : 'run.stageCandidate'
                )}
                description={
                  <Flex vertical gap="small">
                    <Flex gap="small" wrap>
                      <Typography.Text>
                        {t(`run.${comparisonRun.state}`)}
                      </Typography.Text>
                      <Typography.Text type="secondary">
                        {progress}
                      </Typography.Text>
                    </Flex>
                    {comparisonRun.state === 'running' && (
                      <Progress
                        aria-label={progress || undefined}
                        percent={
                          comparisonRun.case_count
                            ? Math.round(
                                (100 * comparisonRun.completed_cases) /
                                  comparisonRun.case_count
                              )
                            : 0
                        }
                        showInfo={false}
                        status="active"
                      />
                    )}
                  </Flex>
                }
                action={
                  <Button
                    size="small"
                    onClick={cancelComparison}
                    disabled={!!pending}
                    loading={pending === 'cancel'}
                  >
                    {t('run.cancel')}
                  </Button>
                }
              />
            )}
            {comparisonRun?.state === 'failed' && (
              <Alert
                type="error"
                showIcon
                title={t('run.failed')}
                description={comparisonRun.error}
              />
            )}
            {comparisonRun?.state === 'cancelled' && (
              <Alert type="info" showIcon title={t('run.cancelled')} />
            )}
            {comparison && <CandidateGateDetails comparison={comparison} />}
            {candidate.blocker &&
              (!readinessHint || comparison?.passed === false) && (
                <Alert
                  type={comparison?.passed === false ? 'warning' : 'info'}
                  showIcon
                  title={candidate.blocker}
                  description={gateReasons}
                />
              )}
            {!candidate.blocker && gateReasons && (
              <Alert
                type="warning"
                showIcon
                title={t('gate.failed')}
                description={gateReasons}
              />
            )}
            {readinessHint && (
              <Flex align="center" gap="small" wrap>
                <Typography.Text type="secondary">
                  {t(readinessHint)}
                </Typography.Text>
                <Link to="/models/deployments">{t('openDeployments')}</Link>
              </Flex>
            )}
            <Flex gap="small" wrap>
              {comparison && (
                <EvaluationReview jobId={jobId} version={candidate.version} />
              )}
              {canCompare && !candidate.baseline_evaluated && (
                <Button
                  type="primary"
                  disabled={disableBaseline}
                  loading={pending === 'baseline'}
                  onClick={() => void change('baseline')}
                >
                  {t('compareBaseline')}
                </Button>
              )}
              {canCompare && candidate.baseline_evaluated && (
                <>
                  <Button
                    disabled={disableCandidate}
                    loading={pending === 'candidate'}
                    onClick={() => void change('candidate')}
                  >
                    {t(comparison ? 'compareAgain' : 'compareCandidate')}
                  </Button>
                  {candidate.baseline_ready && (
                    <Popconfirm
                      title={t('baselineConfirm')}
                      onConfirm={() => change('baseline')}
                      okButtonProps={{ disabled: disableBaseline }}
                    >
                      <Button
                        disabled={disableBaseline}
                        loading={pending === 'baseline'}
                      >
                        {t('compareBaselineAgain')}
                      </Button>
                    </Popconfirm>
                  )}
                </>
              )}
              {candidate.state === 'evaluated' && (
                <Popconfirm
                  title={confirmTitle('publish')}
                  onOpenChange={captureReleaseVersion}
                  onConfirm={() => confirmChange('publish')}
                  okButtonProps={{ disabled: disablePublish }}
                >
                  <Button
                    type="primary"
                    disabled={disablePublish}
                    loading={pending === 'publish'}
                  >
                    {t('publish')}
                  </Button>
                </Popconfirm>
              )}
              {candidate.state === 'published' && (
                <Popconfirm
                  title={confirmTitle('rollback')}
                  onOpenChange={captureReleaseVersion}
                  onConfirm={() => confirmChange('rollback')}
                  okButtonProps={{ disabled: disableRollback }}
                >
                  <Button
                    disabled={disableRollback}
                    loading={pending === 'rollback'}
                  >
                    {t('rollback')}
                  </Button>
                </Popconfirm>
              )}
            </Flex>
          </>
        )}
      </Flex>
    </Card>
  );
}

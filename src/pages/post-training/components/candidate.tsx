import { Link, useIntl } from '@umijs/max';
import { useUnmountedRef } from 'ahooks';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Flex,
  Popconfirm,
  Tag,
  Typography
} from 'antd';
import { isAxiosError } from 'axios';
import { useRef, useState } from 'react';
import type {
  CandidateAction,
  CandidateBinding,
  CandidateCapabilities,
  TrainingCandidate
} from '../config/types';
import {
  bindCandidate,
  changeCandidate,
  fetchCandidate,
  fetchCandidateCapabilities
} from '../services/requests';
import useVisibleRefresh from '../services/use-visible-refresh';
import CandidateRoutePicker from './candidate-route-picker';
import EvaluationReview from './evaluation-review';

interface CandidateView {
  capabilities?: CandidateCapabilities;
  candidate?: TrainingCandidate | null;
  failed?: boolean;
}

export default function Candidate({ jobId }: { jobId: number }) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.candidate.${id}` });
  const unmounted = useUnmountedRef();
  const [view, setView] = useState<CandidateView>({});
  const [pending, setPending] = useState<CandidateAction | 'bind'>();
  const [error, setError] = useState<string>();
  const mutating = useRef(false);
  const releaseSnapshot = useRef<TrainingCandidate>();
  const { cancel, reload } = useVisibleRefresh(jobId, async (signal) => {
    if (mutating.current) return;
    let capabilities = view.capabilities;
    try {
      capabilities = capabilities ?? (await fetchCandidateCapabilities(signal));
      const candidate = capabilities.enabled
        ? await fetchCandidate(jobId, signal)
        : null;
      if (!signal.aborted) setView({ capabilities, candidate });
    } catch {
      if (!signal.aborted) {
        setView((previous) => ({ ...previous, capabilities, failed: true }));
      }
    }
  });

  const run = async (
    action: CandidateAction | 'bind',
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

  const { capabilities, candidate, failed } = view;
  if (capabilities?.enabled === false || (!capabilities && !failed))
    return null;

  const change = async (action: CandidateAction) => {
    if (candidate) await run(action, () => changeCandidate(candidate, action));
  };
  const confirmChange = async (action: 'publish' | 'rollback') => {
    const snapshot = releaseSnapshot.current;
    if (snapshot) await run(action, () => changeCandidate(snapshot, action));
  };
  const captureReleaseVersion = (open: boolean) => {
    if (open) releaseSnapshot.current = candidate ?? undefined;
  };
  const route = candidate?.route_name ?? `#${candidate?.route_id}`;
  const confirmTitle = (action: 'publish' | 'rollback') =>
    intl.formatMessage(
      { id: `postTraining.candidate.${action}Confirm` },
      { route }
    );
  const comparison = candidate?.comparison;
  const canCompare =
    candidate &&
    (candidate.state === 'bound' || candidate.state === 'evaluated');
  const disableMutation = !!pending || !!failed;
  const score = (correct: number, evaluated: number) =>
    intl.formatMessage(
      { id: 'postTraining.candidate.score' },
      { correct, evaluated }
    );

  return (
    <Card
      title={t('title')}
      extra={
        <Button type="link" disabled={!!pending} onClick={() => void reload()}>
          {intl.formatMessage({ id: 'common.button.refresh' })}
        </Button>
      }
    >
      <Flex vertical gap="middle">
        {failed && <Alert type="warning" showIcon message={t('loadFailed')} />}
        {error && <Alert type="error" showIcon message={error} />}
        {capabilities && (
          <Typography.Text type="secondary">
            {intl.formatMessage(
              { id: 'postTraining.candidate.gateHelp' },
              { count: capabilities.minimum_cases }
            )}
          </Typography.Text>
        )}
        {candidate === null && capabilities && (
          <CandidateRoutePicker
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
                { key: 'route', label: t('testingRoute'), children: route },
                {
                  key: 'model',
                  label: t('deployment'),
                  children: candidate.model_name
                },
                {
                  key: 'state',
                  label: t('state'),
                  children: <Tag>{t(`state.${candidate.state}`)}</Tag>
                },
                {
                  key: 'baseline',
                  label: t('baselineScore'),
                  children: comparison
                    ? score(comparison.baseline_correct, comparison.evaluated)
                    : candidate.baseline_evaluated
                      ? t('scored')
                      : t('notScored')
                },
                {
                  key: 'candidate',
                  label: t('candidateScore'),
                  children: comparison
                    ? score(comparison.candidate_correct, comparison.evaluated)
                    : candidate.ready
                      ? t('notScored')
                      : t('waiting')
                },
                {
                  key: 'gate',
                  label: t('qualityGate'),
                  children: comparison ? (
                    <Tag color={comparison.passed ? 'success' : 'error'}>
                      {t(comparison.passed ? 'passed' : 'blocked')}
                    </Tag>
                  ) : (
                    t('waiting')
                  )
                }
              ]}
            />
            {candidate.blocker && (
              <Alert type="info" showIcon message={candidate.blocker} />
            )}
            {canCompare && !candidate.ready && (
              <Flex align="center" gap="small" wrap>
                <Typography.Text type="secondary">
                  {t('waitForDeployment')}
                </Typography.Text>
                <Link to="/models/deployments">{t('openDeployments')}</Link>
              </Flex>
            )}
            {!candidate.baseline_ready &&
              (candidate.state === 'published' ||
                (canCompare && !candidate.baseline_evaluated)) && (
                <Flex align="center" gap="small" wrap>
                  <Typography.Text type="secondary">
                    {t('waitForBaseline')}
                  </Typography.Text>
                  <Link to="/models/deployments">{t('openDeployments')}</Link>
                </Flex>
              )}
            <Flex gap="small" wrap>
              {comparison && <EvaluationReview jobId={jobId} />}
              {canCompare && !candidate.baseline_evaluated && (
                <Button
                  type="primary"
                  disabled={disableMutation || !candidate.baseline_ready}
                  loading={pending === 'baseline'}
                  onClick={() => void change('baseline')}
                >
                  {t('compareBaseline')}
                </Button>
              )}
              {canCompare && candidate.baseline_evaluated && (
                <>
                  <Button
                    disabled={disableMutation || !candidate.ready}
                    loading={pending === 'candidate'}
                    onClick={() => void change('candidate')}
                  >
                    {t(comparison ? 'compareAgain' : 'compareCandidate')}
                  </Button>
                  {candidate.baseline_ready && (
                    <Popconfirm
                      title={t('baselineConfirm')}
                      onConfirm={() => change('baseline')}
                    >
                      <Button
                        disabled={disableMutation}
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
                >
                  <Button
                    type="primary"
                    disabled={
                      disableMutation ||
                      !candidate.can_publish ||
                      !candidate.route_version
                    }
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
                >
                  <Button
                    disabled={
                      disableMutation ||
                      !candidate.can_rollback ||
                      !candidate.route_version
                    }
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

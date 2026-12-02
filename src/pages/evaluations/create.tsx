import PageBox from '@/pages/_components/page-box';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from '@umijs/max';
import { useRequest } from 'ahooks';
import { Alert, Button, Flex, Skeleton, Typography } from 'antd';
import { useEffect } from 'react';
import {
  evaluationPath,
  evaluationsListPath,
  evaluationsPath,
  readEvaluationsListQuery
} from './config';
import { canReuseResponses } from './config/run';
import EvaluationForm from './forms';
import useEvaluationText from './hooks/use-evaluation-text';
import { fetchEvaluationTask } from './services/requests';

function readID(params: URLSearchParams, name: string) {
  const raw = params.get(name);
  const value = Number(raw);
  return raw && /^\d+$/.test(raw) && Number.isSafeInteger(value) && value > 0
    ? value
    : undefined;
}

export default function CreateEvaluation() {
  const t = useEvaluationText();
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const sourceId = readID(params, 'source_task_id');
  const reuse = params.has('source_task_id');
  const returnTo =
    params.get('from') === 'list'
      ? evaluationsListPath(readEvaluationsListQuery(params, true))
      : sourceId
        ? evaluationPath(sourceId)
        : evaluationsPath;
  return (
    <PageBox>
      <Flex vertical gap="middle">
        <Flex align="center" gap="small">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            aria-label={t('back')}
            onClick={() => navigate(returnTo)}
          />
          <Typography.Title level={3} style={{ margin: 0 }}>
            {t(reuse ? 'reuse.action' : 'create')}
          </Typography.Title>
        </Flex>
        {reuse ? (
          <ReuseEvaluationForm
            key={search}
            sourceId={sourceId}
            returnTo={returnTo}
          />
        ) : (
          <EvaluationForm
            key={search}
            jobId={readID(params, 'job_id')}
            datasetId={readID(params, 'dataset_id')}
            returnTo={returnTo}
          />
        )}
      </Flex>
    </PageBox>
  );
}

function ReuseEvaluationForm({
  sourceId,
  returnTo
}: {
  sourceId?: number;
  returnTo: string;
}) {
  const t = useEvaluationText();
  const {
    data: source,
    error,
    run,
    refresh
  } = useRequest(fetchEvaluationTask, {
    manual: true
  });
  useEffect(() => {
    const request = new AbortController();
    if (sourceId) run(sourceId, request.signal);
    return () => request.abort();
  }, [sourceId, run]);
  if (!sourceId || error || (source && !canReuseResponses(source))) {
    return (
      <Alert
        type="error"
        showIcon
        message={t(error ? 'loadTaskFailed' : 'reuse.unavailable')}
        action={error && <Button onClick={refresh}>{t('retry')}</Button>}
      />
    );
  }
  return source ? (
    <EvaluationForm source={source} returnTo={returnTo} />
  ) : (
    <Skeleton active />
  );
}

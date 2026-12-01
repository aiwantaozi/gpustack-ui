import { ReloadOutlined } from '@ant-design/icons';
import { BaseSelect, LogsViewer } from '@gpustack/core-ui';
import { request, useIntl } from '@umijs/max';
import { useRequest } from 'ahooks';
import { Alert, Button, Card, Empty, Flex, Skeleton, Typography } from 'antd';
import { useMemo, useState } from 'react';
import type { TrainingJob } from '../config/types';

export default function TrainingLogs({ job }: { job: TrainingJob }) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.logs.${id}` });
  const [pickedAttempt, setPickedAttempt] = useState<number>();
  const attempt = pickedAttempt ?? job.attempt;
  const params = useMemo(() => ({ attempt, follow: false }), [attempt]);
  const url = `/post-training/jobs/${job.id}/logs`;
  const availability = useRequest(
    async () => {
      const response = await request(url, {
        method: 'HEAD',
        params: { attempt },
        getResponse: true,
        skipErrorHandler: true
      });
      return response.status === 200;
    },
    { ready: attempt > 0, refreshDeps: [job.id, attempt] }
  );

  if (!job.attempt) {
    return (
      <Alert
        showIcon
        type="info"
        message={t('waiting')}
        description={job.queue_reason && t(`queue.${job.queue_reason}`)}
      />
    );
  }

  return (
    <Flex vertical gap="middle">
      <Flex wrap gap="small" align="center">
        <BaseSelect
          aria-label={t('attempt')}
          value={attempt}
          options={Array.from({ length: job.attempt }, (_, index) => {
            const value = job.attempt - index;
            return { value, label: `${t('attempt')} ${value}` };
          })}
          onChange={setPickedAttempt}
          style={{ minWidth: 130 }}
        />
        <Button
          icon={<ReloadOutlined />}
          loading={availability.loading}
          onClick={availability.refresh}
        >
          {intl.formatMessage({ id: 'common.button.refresh' })}
        </Button>
        <Typography.Text type="secondary">{t('recent')}</Typography.Text>
      </Flex>
      <Card>
        {availability.loading ? (
          <Skeleton active />
        ) : availability.error ? (
          <Alert type="error" showIcon message={t('loadFailed')} />
        ) : availability.data ? (
          <LogsViewer
            key={`${job.id}-${attempt}`}
            url={url}
            params={params}
            tail={250}
            diffHeight={340}
            enableScorllLoad={false}
            isDownloading={false}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('noSavedLogs')}
          />
        )}
      </Card>
    </Flex>
  );
}

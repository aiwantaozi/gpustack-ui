import { useIntl } from '@umijs/max';
import { Alert, Flex, Progress, Typography } from 'antd';
import type { DatasetUploadIssue } from '../config/types';

/** Upload progress, the request error and the server's line-numbered errors. */
export default function DatasetUploadStatus({
  percent,
  error,
  issues
}: {
  percent?: number;
  error?: string;
  issues: DatasetUploadIssue[];
}) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.upload.${key}` });
  const issueLabel = ({ split, line }: DatasetUploadIssue) =>
    [
      split &&
        intl.formatMessage({ id: `postTraining.dataset.split.${split}` }),
      line &&
        intl.formatMessage(
          { id: 'postTraining.dataset.upload.line' },
          { line: intl.formatNumber(line) }
        )
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <Flex vertical gap="small">
      {percent !== undefined && (
        <Flex vertical>
          <Typography.Text type="secondary">
            {t(percent < 100 ? 'uploading' : 'processing')}
          </Typography.Text>
          <Progress
            percent={percent}
            status={percent < 100 ? 'active' : 'normal'}
            aria-label={t('uploading')}
          />
        </Flex>
      )}
      {(error || !!issues.length) && (
        <Alert
          type="error"
          showIcon
          message={error || t('rejected')}
          description={
            !!issues.length && (
              <Flex vertical gap={4} component="ul" style={{ margin: 0 }}>
                {issues.map((issue, index) => {
                  const label = issueLabel(issue);
                  return (
                    <li key={index}>
                      {label && (
                        <Typography.Text strong>{label}: </Typography.Text>
                      )}
                      {issue.message}
                    </li>
                  );
                })}
              </Flex>
            )
          }
        />
      )}
    </Flex>
  );
}

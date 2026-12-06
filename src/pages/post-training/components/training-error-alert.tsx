import { ThemeTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Collapse, Flex, Typography } from 'antd';
import {
  trainingErrorAdvice,
  trainingErrorCategory
} from '../config/training-error';
import type { TrainingJob } from '../config/types';

/** Explains a classified training error and keeps the raw text expandable. */
export default function TrainingErrorAlert({ job }: { job: TrainingJob }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const category = trainingErrorCategory(job);
  if (!category) {
    return job.error ? (
      <Alert showIcon type="error" message={job.error} />
    ) : null;
  }

  return (
    <Alert
      showIcon
      type={job.state === 'failed' ? 'error' : 'warning'}
      message={
        <Flex gap="small" align="center" wrap>
          <ThemeTag>{t(`error.category.${category}`)}</ThemeTag>
          {t(`error.summary.${category}`)}
        </Flex>
      }
      description={
        <Flex vertical gap="small">
          <Typography.Text strong>{t('error.nextSteps')}</Typography.Text>
          <ul className="m-0" style={{ paddingInlineStart: 20 }}>
            {trainingErrorAdvice[category].map((id) => (
              <li key={id}>{t(`error.advice.${id}`)}</li>
            ))}
          </ul>
          {job.error && (
            <Collapse
              size="small"
              ghost
              items={[
                {
                  key: 'raw',
                  label: t('error.raw'),
                  children: (
                    <Typography.Paragraph
                      className="m-0"
                      copyable={{ text: job.error }}
                      style={{
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere'
                      }}
                    >
                      {job.error}
                    </Typography.Paragraph>
                  )
                }
              ]}
            />
          )}
        </Flex>
      }
    />
  );
}

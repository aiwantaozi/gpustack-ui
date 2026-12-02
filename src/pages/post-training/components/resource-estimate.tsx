import { useIntl } from '@umijs/max';
import { Flex, Typography } from 'antd';
import type { TrainingResourceEstimate } from '../config/types';

interface Props {
  estimate: TrainingResourceEstimate;
  hasOverride: boolean;
}

export default function ResourceEstimate({ estimate, hasOverride }: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.gpu.${key}` });
  const knownMessage = (key: string) => {
    const id = `postTraining.gpu.${key}`;
    return intl.messages[id] ? intl.formatMessage({ id }) : undefined;
  };
  const precisions = [
    { name: 'BF16', gib: estimate.bf16_gib, phase: estimate.bf16_peak_phase },
    { name: 'FP32', gib: estimate.fp32_gib, phase: estimate.fp32_peak_phase }
  ];
  if (
    estimate.method === 'unavailable' ||
    precisions.every(({ gib }) => gib == null)
  ) {
    return <>{t(hasOverride ? 'unavailableManual' : 'unavailable')}</>;
  }
  const assumptions = (estimate.assumptions ?? [])
    .filter(
      (code) =>
        code !== 'assumed_prompt_length' || estimate.prompt_tokens == null
    )
    .map((code) => knownMessage(`assumption.${code}`))
    .filter(Boolean);

  return (
    <Flex vertical gap="small">
      {precisions.map(({ name, gib, phase }) =>
        gib == null ? null : (
          <Typography.Text key={name}>
            {[
              name,
              `${intl.formatNumber(gib)} GiB`,
              phase && knownMessage(`phase.${phase}`)
            ]
              .filter(Boolean)
              .join(' · ')}
          </Typography.Text>
        )
      )}
      <Typography.Text type="secondary">
        {t(hasOverride ? 'manualSelection' : 'precisionSelection')}
      </Typography.Text>
      {(estimate.prompt_tokens != null || assumptions.length > 0) && (
        <details>
          <summary>{t('assumptions')}</summary>
          <ul className="m-b-0">
            {estimate.prompt_tokens != null && (
              <li>
                {intl.formatMessage(
                  {
                    id: estimate.prompt_tokens_assumed
                      ? 'postTraining.gpu.assumedPrompt'
                      : 'postTraining.gpu.prompt'
                  },
                  { count: estimate.prompt_tokens }
                )}
              </li>
            )}
            {assumptions.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </details>
      )}
    </Flex>
  );
}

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
  const unavailable =
    estimate.method === 'unavailable' ||
    precisions.every(({ gib }) => gib == null);
  const assumptions = (estimate.assumptions ?? [])
    .filter(
      (code) =>
        code !== 'assumed_prompt_length' || estimate.prompt_tokens == null
    )
    .map((code) => knownMessage(`assumption.${code}`))
    .filter(Boolean);

  const evidence = estimate.evidence;
  const evidenceLines: string[] = [];
  const message = (key: string, values: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.gpu.${key}` }, values);
  if (estimate.estimator_version != null) {
    evidenceLines.push(
      message('estimatorVersion', { version: estimate.estimator_version })
    );
  }
  if (estimate.schema_version != null) {
    evidenceLines.push(
      message('schemaVersion', { version: estimate.schema_version })
    );
  }
  for (const [label, weights] of [
    ['modelWeights', evidence?.model_weights],
    ['teacherWeights', evidence?.teacher_weights]
  ] as const) {
    if (weights) {
      evidenceLines.push(
        message('weightEvidence', {
          role: t(label),
          source: [
            knownMessage(`source.${weights.source}`) ?? weights.source,
            weights.revision?.slice(0, 12)
          ]
            .filter(Boolean)
            .join(' @ '),
          elements: weights.stored_elements,
          gib: intl.formatNumber(weights.stored_bytes / 1024 ** 3, {
            maximumSignificantDigits: 4
          })
        })
      );
    }
  }
  const measurement = evidence?.prompt_measurement;
  if (measurement) {
    evidenceLines.push(
      message('measuredPrompts', {
        sampled: measurement.sampled_rows,
        total: measurement.total_rows,
        maximum: measurement.max_tokens,
        percentile: measurement.p95_tokens
      })
    );
  }
  for (const observation of evidence?.observations ?? []) {
    evidenceLines.push(
      message('historicalPeak', {
        precision:
          observation.precision === 'unknown'
            ? t('unknownPrecision')
            : observation.precision.toUpperCase(),
        gib: intl.formatNumber(observation.peak_reserved_gib, {
          maximumFractionDigits: 2
        }),
        count: observation.sample_count,
        status: t(
          observation.qualified ? 'qualifiedObservation' : 'advisoryObservation'
        )
      })
    );
  }

  return (
    <Flex vertical gap="small">
      {!unavailable &&
        precisions.map(({ name, gib, phase }) =>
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
        {unavailable
          ? t(hasOverride ? 'unavailableManual' : 'unavailable')
          : t(hasOverride ? 'manualSelection' : 'precisionSelection')}
      </Typography.Text>
      {(estimate.prompt_tokens != null ||
        assumptions.length > 0 ||
        evidenceLines.length > 0) && (
        <details>
          <summary>
            {t(evidenceLines.length ? 'evidence' : 'assumptions')}
          </summary>
          <ul className="m-b-0">
            {evidenceLines.map((line) => (
              <li key={line}>{line}</li>
            ))}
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

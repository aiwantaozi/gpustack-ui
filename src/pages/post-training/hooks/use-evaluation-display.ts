import { useIntl } from '@umijs/max';

const indicatorMetrics = new Set([
  'answer_extracted',
  'json_valid',
  'schema_valid',
  'order_consistent',
  'exact_match',
  'grounded_lookup'
]);

export default function useEvaluationDisplay() {
  const intl = useIntl();
  const label = (name: string) =>
    intl.formatMessage({
      id: `postTraining.evaluation.label.${name}`,
      defaultMessage: name.replaceAll('_', ' ')
    });
  const metricValue = (name: string, value?: number, aggregate = false) => {
    if (value == null) return '—';
    if (indicatorMetrics.has(name) && !aggregate) {
      return intl.formatMessage({
        id: value ? 'postTraining.trace.yes' : 'postTraining.trace.no'
      });
    }
    if (indicatorMetrics.has(name) || name === 'field_accuracy') {
      return intl.formatNumber(value, {
        style: 'percent',
        maximumFractionDigits: 1
      });
    }
    if (name === 'latency_p50_ms') {
      return intl.formatNumber(value, {
        style: 'unit',
        unit: 'millisecond',
        maximumFractionDigits: 0
      });
    }
    return intl.formatNumber(value, { maximumFractionDigits: 2 });
  };

  const detailValue = (name: string, value: unknown) => {
    if (name === 'stop_reason' && typeof value === 'string')
      return label(value);
    if (value == null || value === '') return '—';
    if (
      Array.isArray(value) &&
      value.every((item) => typeof item === 'string')
    ) {
      return value.join(', ') || '—';
    }
    return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  };

  return { label, metricValue, detailValue };
}

import { useIntl } from '@umijs/max';
import { scoreFormatOptions } from '../../config/summary';

export default function useScoreFormat() {
  const intl = useIntl();
  return {
    label: (metric: string) =>
      intl.formatMessage({
        id: `evaluations.score.${metric}`,
        defaultMessage: metric.replaceAll('_', ' ')
      }),
    value: (metric: string, value: number | null | undefined) =>
      value == null ? '—' : intl.formatNumber(value, scoreFormatOptions(metric))
  };
}

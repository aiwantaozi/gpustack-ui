import { useIntl } from '@umijs/max';

export default function useEvaluationText() {
  const intl = useIntl();
  return (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `evaluations.${id}` }, values);
}

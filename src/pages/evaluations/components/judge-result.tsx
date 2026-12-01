import { StatusDot } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Flex, Typography } from 'antd';
import type { JudgeResult } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';

export default function JudgeResultView({
  result,
  compact = false
}: {
  result: JudgeResult;
  compact?: boolean;
}) {
  const intl = useIntl();
  const t = useEvaluationText();
  return (
    <Flex vertical gap="small">
      <Flex gap="small" align="center" wrap>
        <Typography.Text strong>
          {t('judgeScoreValue', {
            score: intl.formatNumber(result.score, { maximumFractionDigits: 4 })
          })}
        </Typography.Text>
        <StatusDot
          statusValue={{
            status: result.passed ? 'success' : 'error',
            text: t(result.passed ? 'judgePassed' : 'judgeFailed')
          }}
        />
      </Flex>
      {!compact && (
        <Typography.Text
          style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
        >
          {result.reason}
        </Typography.Text>
      )}
    </Flex>
  );
}

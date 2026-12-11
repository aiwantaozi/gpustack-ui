import {
  AutoTooltip,
  StatusDot,
  Table,
  TextAttribute
} from '@gpustack/core-ui';
import { convertFileSize } from '@gpustack/core-ui/utils';
import { useIntl } from '@umijs/max';
import { Card, Flex, Tooltip, Typography } from 'antd';
import { shortSha256 } from '../config/dataset-version';
import { outputTime } from '../config/training-outputs';
import type { TrainingOutput } from '../config/types';

/**
 * Checkpoints and artifacts kept in object storage. Renders nothing for an
 * empty list, which is what servers without object storage return.
 */
export default function TrainingOutputs({
  outputs
}: {
  outputs: TrainingOutput[];
}) {
  const intl = useIntl();
  const t = (key: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.outputs.${key}` }, values);

  if (!outputs.length) return null;

  const columns = [
    {
      title: t('kind'),
      dataIndex: 'kind',
      minWidth: 100,
      render: (_: string, output: TrainingOutput) => t(`kind.${output.kind}`)
    },
    {
      title: t('name'),
      dataIndex: 'name',
      minWidth: 220,
      span: 2,
      render: (_: string, output: TrainingOutput) => (
        <Flex align="center" wrap>
          <Typography.Text
            copyable={{ text: output.name }}
            style={{ overflowWrap: 'anywhere', minWidth: 0 }}
          >
            {output.name}
          </Typography.Text>
          {output.current && (
            <Tooltip title={t(`currentHelp.${output.kind}`)}>
              <span>
                <TextAttribute>{t('current')}</TextAttribute>
              </span>
            </Tooltip>
          )}
        </Flex>
      )
    },
    {
      title: t('step'),
      dataIndex: 'step',
      minWidth: 70,
      render: (step: number | null) =>
        step == null ? '—' : intl.formatNumber(step)
    },
    {
      title: intl.formatMessage({ id: 'postTraining.job.attempt' }),
      dataIndex: 'attempt',
      minWidth: 70
    },
    {
      title: t('size'),
      dataIndex: 'size_bytes',
      minWidth: 140,
      render: (_: number, output: TrainingOutput) =>
        [
          convertFileSize(output.size_bytes),
          t('files', { count: output.file_count })
        ].join(' · ')
    },
    {
      title: 'SHA-256',
      dataIndex: 'manifest_sha256',
      minWidth: 150,
      render: (sha256: string | null) =>
        sha256 ? (
          <Tooltip title={t('sha256Help')}>
            <Typography.Text code copyable={{ text: sha256 }}>
              {shortSha256(sha256)}
            </Typography.Text>
          </Tooltip>
        ) : (
          '—'
        )
    },
    {
      title: intl.formatMessage({ id: 'common.table.status' }),
      dataIndex: 'state',
      minWidth: 110,
      render: (_: string, output: TrainingOutput) => (
        <StatusDot
          statusValue={{
            status: output.state === 'ready' ? 'success' : 'transitioning',
            text: t(`state.${output.state}`)
          }}
        />
      )
    },
    {
      title: t('time'),
      dataIndex: 'completed_at',
      minWidth: 170,
      render: (_: unknown, output: TrainingOutput) => (
        <AutoTooltip ghost>{outputTime(output)}</AutoTooltip>
      )
    }
  ];

  return (
    <Card title={t('title')}>
      <Table
        rowKey="id"
        dataSource={outputs}
        loading={false}
        loadend
        scroll={{ x: true }}
        columns={columns}
      />
    </Card>
  );
}

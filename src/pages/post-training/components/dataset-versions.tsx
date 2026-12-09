import { listCreatedAtColumn } from '@/pages/_components/list-table-columns';
import { DeleteOutlined, EyeOutlined, UploadOutlined } from '@ant-design/icons';
import {
  DeleteModal,
  SectionTitle,
  StatusDot,
  Table,
  TextAttribute,
  ThemeTag
} from '@gpustack/core-ui';
import { convertFileSize } from '@gpustack/core-ui/utils';
import { useIntl } from '@umijs/max';
import { Alert, App, Button, Flex, Tooltip, Typography } from 'antd';
import { useRef } from 'react';
import {
  datasetDeleteError,
  escapeHtml,
  isReadOnlyVersion,
  shortSha256
} from '../config/dataset-version';
import type {
  DatasetVersion,
  DatasetVersionSplitName,
  TrainingDataset
} from '../config/types';
import { deleteDatasetVersion } from '../services/requests';

const splitOrder: DatasetVersionSplitName[] = [
  'train',
  'validation',
  'evaluation'
];

interface Props {
  dataset: TrainingDataset;
  versions?: DatasetVersion[];
  latest?: DatasetVersion;
  selected?: DatasetVersion;
  loading: boolean;
  failed: boolean;
  /** Object storage is configured and the dataset is active. */
  canUpload: boolean;
  onRetry: () => void;
  onSelect: (version: DatasetVersion) => void;
  onUpload: () => void;
  onDeleted: (version: DatasetVersion) => void;
}

/** Version list of one dataset with preview, upload and delete actions. */
export default function DatasetVersions({
  dataset,
  versions,
  latest,
  selected,
  loading,
  failed,
  canUpload,
  onRetry,
  onSelect,
  onUpload,
  onDeleted
}: Props) {
  const intl = useIntl();
  const { message, modal } = App.useApp();
  const deleteRef = useRef<any>(null);
  const t = (key: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.dataset.version.${key}` }, values);
  const versionLabel = (version: DatasetVersion) =>
    t('label', { version: version.version });

  const confirmDelete = (version: DatasetVersion) => {
    deleteRef.current?.show({
      content: 'postTraining.dataset.version.type',
      operation: 'common.delete.single.confirm',
      name: escapeHtml(`${dataset.name} · ${versionLabel(version)}`),
      tips: t('deleteTips'),
      async onOk() {
        try {
          await deleteDatasetVersion(dataset.id, version.version);
        } catch (reason) {
          const { conflict, message: text } = datasetDeleteError(
            reason,
            t('deleteFailed')
          );
          if (conflict) {
            modal.error({ title: t('deleteBlocked'), content: text });
          } else {
            void message.error(text);
          }
          // Rethrown so the confirmation does not report success.
          throw reason;
        }
        onDeleted(version);
      }
    });
  };

  const columns = [
    {
      title: t('column'),
      dataIndex: 'version',
      minWidth: 150,
      span: 2,
      render: (_: number, version: DatasetVersion) => (
        <Flex align="center" wrap>
          <Typography.Text strong={version.version === selected?.version}>
            {versionLabel(version)}
          </Typography.Text>
          {version.version === latest?.version && (
            <TextAttribute>{t('latest')}</TextAttribute>
          )}
          {version.version === selected?.version && (
            <TextAttribute variant="outlined">{t('previewing')}</TextAttribute>
          )}
        </Flex>
      )
    },
    {
      title: t('storage'),
      dataIndex: 'storage',
      minWidth: 110,
      span: 2,
      render: (_: string, version: DatasetVersion) =>
        version.state === 'deleted' ? (
          <StatusDot statusValue={{ status: 'inactive', text: t('deleted') }} />
        ) : (
          <ThemeTag>{t(`storage.${version.storage}`)}</ThemeTag>
        )
    },
    {
      title: t('splits'),
      dataIndex: 'splits',
      minWidth: 280,
      span: 5,
      render: (_: unknown, version: DatasetVersion) => (
        <Flex vertical gap={2}>
          {splitOrder.map((name) => {
            const split = version.splits[name];
            if (!split) return null;
            const summary = [
              intl.formatMessage({ id: `postTraining.dataset.split.${name}` }),
              t('rows', { count: split.row_count }),
              ...(split.size_bytes ? [convertFileSize(split.size_bytes)] : [])
            ].join(' · ');
            return (
              <Flex key={name} align="center" gap="small" wrap>
                <Typography.Text type="secondary">{summary}</Typography.Text>
                {split.sha256 && (
                  <Typography.Text
                    type="secondary"
                    code
                    copyable={{ text: split.sha256 }}
                  >
                    {shortSha256(split.sha256)}
                  </Typography.Text>
                )}
              </Flex>
            );
          })}
        </Flex>
      )
    },
    {
      title: t('jobs'),
      dataIndex: 'job_count',
      minWidth: 90,
      span: 1,
      render: (_: unknown, version: DatasetVersion) =>
        version.job_count == null ? (
          '—'
        ) : (
          <Tooltip
            title={
              version.active_job_count
                ? t('activeJobs', { count: version.active_job_count })
                : undefined
            }
          >
            {intl.formatNumber(version.job_count)}
            {!!version.active_job_count && ` (${version.active_job_count})`}
          </Tooltip>
        )
    },
    {
      title: intl.formatMessage({ id: 'common.table.createTime' }),
      ...listCreatedAtColumn,
      minWidth: 170,
      span: 2
    },
    {
      title: intl.formatMessage({ id: 'common.table.operation' }),
      dataIndex: 'operation',
      minWidth: 96,
      span: 1,
      render: (_: unknown, version: DatasetVersion) => (
        <Flex gap={4}>
          <Tooltip title={t('preview')}>
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              aria-label={`${t('preview')} ${versionLabel(version)}`}
              disabled={
                version.state !== 'ready' ||
                version.version === selected?.version
              }
              onClick={() => onSelect(version)}
            />
          </Tooltip>
          {!isReadOnlyVersion(version) && version.state === 'ready' && (
            <Tooltip title={t('delete')}>
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label={`${t('delete')} ${versionLabel(version)}`}
                onClick={() => confirmDelete(version)}
              />
            </Tooltip>
          )}
        </Flex>
      )
    }
  ];

  return (
    <Flex vertical gap="small">
      <SectionTitle
        extra={
          canUpload && (
            <Button icon={<UploadOutlined />} onClick={onUpload}>
              {t('upload')}
            </Button>
          )
        }
      >
        {t('title')}
      </SectionTitle>
      {versions?.some(isReadOnlyVersion) && (
        <Typography.Text type="secondary">{t('inlineHelp')}</Typography.Text>
      )}
      {failed ? (
        <Alert
          type="error"
          showIcon
          message={t('loadFailed')}
          action={
            <Button size="small" onClick={onRetry}>
              {intl.formatMessage({ id: 'common.button.retry' })}
            </Button>
          }
        />
      ) : (
        <Table
          rowKey="version"
          dataSource={versions ?? []}
          loading={loading}
          loadend={!loading}
          scroll={{ x: true }}
          columns={columns}
        />
      )}
      <DeleteModal ref={deleteRef} />
    </Flex>
  );
}

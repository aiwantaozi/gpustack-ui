import { downloadFile, filenameFromDisposition } from '@/utils/download-stream';
import { ArrowLeftOutlined, DownloadOutlined } from '@ant-design/icons';
import { GSDrawer, Table, ThemeTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Alert,
  App,
  Button,
  Card,
  Collapse,
  Descriptions,
  Empty,
  Flex,
  Pagination,
  Skeleton,
  Tabs,
  Typography
} from 'antd';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  DatasetSource,
  DatasetSplit,
  DatasetPreview as Preview,
  TrainingDataset,
  TrainingRow
} from '../config/types';
import {
  downloadDatasetSplit,
  fetchDatasetPreview
} from '../services/requests';

const pageSize = 10;
const splits: DatasetSplit[] = ['rows', 'validation_rows', 'evaluation_rows'];
const providers = {
  huggingface: 'Hugging Face',
  modelscope: 'ModelScope'
};
const wrap = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } as const;

interface Sample {
  number: number;
  row: TrainingRow;
}

interface View {
  split: DatasetSplit;
  page: number;
  preview?: Preview;
  loading?: boolean;
  failed?: boolean;
}

function SampleDetails({ row }: { row: TrainingRow }) {
  const intl = useIntl();
  const evaluation = (key: string) =>
    intl.formatMessage({ id: `postTraining.evaluation.${key}` });
  const items = [
    {
      key: 'reference',
      label: evaluation('reference'),
      value: row.answer
    },
    { key: 'chosen', label: evaluation('chosen'), value: row.chosen },
    { key: 'rejected', label: evaluation('rejected'), value: row.rejected },
    {
      key: 'facts',
      label: intl.formatMessage({ id: 'postTraining.dataset.preview.facts' }),
      value: row.facts && JSON.stringify(row.facts, null, 2)
    },
    {
      key: 'method',
      label: evaluation('method'),
      value:
        row.evaluation_method && evaluation(`method.${row.evaluation_method}`)
    },
    { key: 'group', label: evaluation('group'), value: row.group }
  ].filter(({ value }) => value != null && value !== '');

  return (
    <Flex vertical gap="middle">
      <Card
        size="small"
        title={intl.formatMessage({
          id: 'postTraining.dataset.preview.messages'
        })}
      >
        <Flex vertical gap="middle">
          {row.messages.map(({ role, content }, index) => (
            <Flex key={index} vertical gap="small" align="start">
              <ThemeTag>{evaluation(`role.${role}`)}</ThemeTag>
              <Typography.Text style={wrap}>{content}</Typography.Text>
            </Flex>
          ))}
        </Flex>
      </Card>
      {!!items.length && (
        <Descriptions
          size="small"
          column={1}
          items={items.map(({ key, label, value }) => ({
            key,
            label,
            children: <Typography.Text style={wrap}>{value}</Typography.Text>
          }))}
        />
      )}
    </Flex>
  );
}

function SourceDetails({ source }: { source: DatasetSource | null }) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.preview.${key}` });
  const groupedFiles =
    source?.files && source.files.length > 1 ? source.files : undefined;
  const provenance = source
    ? [
        { key: 'repository', value: source.repository },
        { key: 'revision', value: source.revision },
        ...(source.config ? [{ key: 'subset', value: source.config }] : []),
        ...(source.split ? [{ key: 'hubSplit', value: source.split }] : []),
        ...(groupedFiles
          ? []
          : [
              { key: 'path', value: source.path },
              { key: 'sha256', value: source.sha256 }
            ])
      ]
    : [];
  return (
    <Descriptions
      size="small"
      column={{ xs: 1, md: 2 }}
      items={[
        {
          key: 'source',
          label: t('source'),
          children: (
            <ThemeTag>
              {source ? providers[source.provider] : t('local')}
            </ThemeTag>
          ),
          span: 'filled'
        },
        ...provenance.map(({ key, value }) => ({
          key,
          label: t(key),
          children: (
            <Typography.Text copyable style={wrap}>
              {value}
            </Typography.Text>
          )
        })),
        ...(groupedFiles
          ? [
              {
                key: 'files',
                label: t('files'),
                span: 'filled' as const,
                children: (
                  <Collapse
                    ghost
                    size="small"
                    items={[
                      {
                        key: 'manifest',
                        label: intl.formatMessage(
                          { id: 'postTraining.dataset.preview.fileCount' },
                          { count: groupedFiles.length }
                        ),
                        children: (
                          <Flex vertical gap="small">
                            {groupedFiles.map(({ path, sha256 }) => (
                              <Flex key={path} vertical>
                                <Typography.Text copyable style={wrap}>
                                  {path}
                                </Typography.Text>
                                <Typography.Text
                                  type="secondary"
                                  copyable
                                  style={wrap}
                                >
                                  {sha256}
                                </Typography.Text>
                              </Flex>
                            ))}
                          </Flex>
                        )
                      }
                    ]}
                  />
                )
              }
            ]
          : [])
      ]}
    />
  );
}

export default function DatasetPreview({
  dataset,
  onClose
}: {
  dataset: TrainingDataset;
  onClose: () => void;
}) {
  const intl = useIntl();
  const { message } = App.useApp();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.preview.${key}` });
  const [view, setView] = useState<View>({
    split: 'rows',
    page: 1,
    loading: true
  });
  const [downloading, setDownloading] = useState<DatasetSplit>();
  const [selected, setSelected] = useState<Sample>();
  const content = useRef<HTMLDivElement>(null);
  const active = useRef<AbortController>();
  const returnTo = useRef<{ number: number; scrollTop: number }>();
  const counts: Record<DatasetSplit, number> = {
    rows: dataset.row_count,
    validation_rows: dataset.validation_row_count,
    evaluation_rows: dataset.evaluation_row_count
  };

  const load = async (split: DatasetSplit, page: number) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    returnTo.current = undefined;
    setSelected(undefined);
    setView({ split, page, loading: true });
    try {
      const preview = await fetchDatasetPreview(
        dataset.id,
        split,
        (page - 1) * pageSize,
        pageSize,
        controller.signal
      );
      if (!controller.signal.aborted) setView({ split, page, preview });
    } catch {
      if (!controller.signal.aborted) setView({ split, page, failed: true });
    }
  };

  useEffect(() => {
    void load('rows', 1);
    return () => active.current?.abort();
  }, [dataset.id]);

  useLayoutEffect(() => {
    const body = content.current?.closest('.ant-drawer-body');
    if (selected) {
      body?.scrollTo({ top: 0 });
      content.current
        ?.querySelector<HTMLButtonElement>('[data-dataset-back]')
        ?.focus({ preventScroll: true });
    } else if (returnTo.current) {
      const { number, scrollTop } = returnTo.current;
      body?.scrollTo({ top: scrollTop });
      content.current
        ?.querySelector<HTMLButtonElement>(`[data-dataset-sample="${number}"]`)
        ?.focus({ preventScroll: true });
      returnTo.current = undefined;
    }
  }, [selected]);

  const openSample = (sample: Sample) => {
    returnTo.current = {
      number: sample.number,
      scrollTop: content.current?.closest('.ant-drawer-body')?.scrollTop ?? 0
    };
    setSelected(sample);
  };

  const { split, page, preview, loading, failed } = view;
  const download = async () => {
    setDownloading(split);
    try {
      const { data, headers } = await downloadDatasetSplit(dataset.id, split);
      const filename = filenameFromDisposition(headers['content-disposition']);
      downloadFile(data, filename || `dataset-${dataset.id}-${split}.jsonl`);
    } catch {
      void message.error(t('downloadFailed'));
    } finally {
      setDownloading(undefined);
    }
  };
  const source = preview ? preview.source : (dataset.sources?.[split] ?? null);
  const samples: Sample[] = (preview?.rows ?? []).map((row, index) => ({
    number: (page - 1) * pageSize + index + 1,
    row
  }));

  const summary = (text?: string) => (
    <Typography.Paragraph
      ellipsis={{ rows: 2 }}
      style={{ ...wrap, margin: 0, width: '100%' }}
    >
      {text ?? '—'}
    </Typography.Paragraph>
  );

  const rowLabel = (number: number) =>
    intl.formatMessage(
      { id: 'postTraining.dataset.preview.rowNumber' },
      { number: intl.formatNumber(number) }
    );

  return (
    <GSDrawer
      open
      onClose={onClose}
      title={
        <Typography.Text ellipsis={{ tooltip: dataset.name }}>
          {intl.formatMessage(
            { id: 'postTraining.dataset.preview.title' },
            { name: dataset.name }
          )}
        </Typography.Text>
      }
      styles={{
        wrapper: { width: 'min(960px, 100vw)' },
        body: { paddingInline: 'var(--ant-padding-lg)' }
      }}
      destroyOnHidden
    >
      <Tabs
        activeKey={split}
        onChange={(key) => void load(key as DatasetSplit, 1)}
        tabBarExtraContent={
          (preview?.total ?? counts[split]) > 0 && (
            <Button
              icon={<DownloadOutlined />}
              loading={downloading === split}
              disabled={!!downloading}
              onClick={() => void download()}
            >
              {t('download')}
            </Button>
          )
        }
        items={splits.map((key) => ({
          key,
          label: intl.formatMessage(
            { id: 'postTraining.dataset.preview.tab' },
            {
              split: t(key),
              count: intl.formatNumber(
                key === split ? (preview?.total ?? counts[key]) : counts[key]
              )
            }
          ),
          children: key === split && (
            <Flex ref={content} vertical gap="middle">
              {selected ? (
                <>
                  <Flex align="center" gap="small" wrap>
                    <Button
                      data-dataset-back
                      icon={<ArrowLeftOutlined />}
                      onClick={() => setSelected(undefined)}
                    >
                      {intl.formatMessage({ id: 'common.button.back' })}
                    </Button>
                    <Typography.Text strong>
                      {rowLabel(selected.number)}
                    </Typography.Text>
                    {selected.row.critical && (
                      <ThemeTag>
                        {intl.formatMessage({
                          id: 'postTraining.evaluation.critical'
                        })}
                      </ThemeTag>
                    )}
                  </Flex>
                  <SampleDetails row={selected.row} />
                </>
              ) : (
                <>
                  {(source || (preview?.total ?? counts[split]) > 0) && (
                    <SourceDetails source={source} />
                  )}
                  {loading ? (
                    <Skeleton active />
                  ) : failed ? (
                    <Alert
                      type="error"
                      showIcon
                      message={t('failed')}
                      action={
                        <Button
                          size="small"
                          onClick={() => void load(split, page)}
                        >
                          {intl.formatMessage({ id: 'common.button.retry' })}
                        </Button>
                      }
                    />
                  ) : (
                    <>
                      <Table
                        rowKey="number"
                        dataSource={samples}
                        loading={!!loading}
                        loadend={!loading}
                        scroll={{ x: true }}
                        empty={
                          <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description={t('empty')}
                          />
                        }
                        columns={[
                          {
                            title: t('row'),
                            dataIndex: 'number',
                            minWidth: 72,
                            span: 1,
                            render: (_, sample: Sample) => (
                              <Button
                                type="link"
                                size="small"
                                data-dataset-sample={sample.number}
                                aria-label={rowLabel(sample.number)}
                                onClick={() => openSample(sample)}
                              >
                                #{intl.formatNumber(sample.number)}
                              </Button>
                            )
                          },
                          {
                            title: t('prompt'),
                            dataIndex: 'prompt',
                            minWidth: 160,
                            span: 3,
                            render: (_, { row }: Sample) =>
                              summary(
                                row.messages.findLast(
                                  ({ role }) => role === 'user'
                                )?.content
                              )
                          },
                          {
                            title: t('response'),
                            dataIndex: 'response',
                            minWidth: 160,
                            span: 3,
                            render: (_, { row }: Sample) =>
                              summary(
                                row.answer ??
                                  row.chosen ??
                                  row.messages.findLast(
                                    ({ role }) => role === 'assistant'
                                  )?.content
                              )
                          }
                        ]}
                      />
                      <Flex justify="end">
                        <Pagination
                          current={page}
                          total={preview?.total ?? counts[split]}
                          pageSize={pageSize}
                          showSizeChanger={false}
                          disabled={loading}
                          hideOnSinglePage
                          onChange={(next) => void load(split, next)}
                        />
                      </Flex>
                    </>
                  )}
                </>
              )}
            </Flex>
          )
        }))}
      />
    </GSDrawer>
  );
}

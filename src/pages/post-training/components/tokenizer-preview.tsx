import { FileSearchOutlined } from '@ant-design/icons';
import { NoResult, Table } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Button, Flex, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import type {
  PreviewSequence,
  TokenizerPreview,
  TokenizerPreviewInput
} from '../config/tokenizer-preview';
import {
  createTokenizerPreview,
  fetchTokenizerPreview
} from '../services/tokenizer-preview';
import useVisibleRefresh from '../services/use-visible-refresh';
import { formErrorMessage } from './form-error';

const sequenceNames: PreviewSequence[] = ['completion', 'chosen', 'rejected'];

type PreviewResult = NonNullable<TokenizerPreview['result']>;

export default function TokenizerPreviewPanel({
  input,
  validate
}: {
  input?: TokenizerPreviewInput;
  validate: () => Promise<boolean>;
}) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.tokenizerPreview.${id}` });
  const [preview, setPreview] = useState<TokenizerPreview>();
  const [starting, setStarting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const creation = useRef<AbortController>();
  const runningId =
    preview?.state === 'queued' || preview?.state === 'running'
      ? preview.id
      : undefined;

  useEffect(() => () => creation.current?.abort(), []);
  const { reload } = useVisibleRefresh(runningId ?? 'idle', async (signal) => {
    if (runningId === undefined) return;
    try {
      const updated = await fetchTokenizerPreview(runningId, signal);
      if (signal.aborted) return;
      setRequestError('');
      setPreview(updated);
    } catch (error) {
      if (!signal.aborted)
        setRequestError(formErrorMessage(error, t('readFailed')));
    }
  });

  const start = async () => {
    if (!input || creation.current || runningId !== undefined) return;
    const controller = new AbortController();
    creation.current = controller;
    setStarting(true);
    setRequestError('');
    setPreview(undefined);
    try {
      if (!(await validate()) || controller.signal.aborted) return;
      const created = await createTokenizerPreview(input, controller.signal);
      if (!controller.signal.aborted) setPreview(created);
    } catch (error) {
      if (!controller.signal.aborted)
        setRequestError(formErrorMessage(error, t('createFailed')));
    } finally {
      creation.current = undefined;
      if (!controller.signal.aborted) setStarting(false);
    }
  };

  return (
    <Flex vertical gap="small" className="m-b-16" align="stretch">
      <Flex gap="small" align="center" wrap>
        <Button
          htmlType="button"
          icon={<FileSearchOutlined />}
          disabled={!input}
          loading={starting || runningId !== undefined}
          onClick={() => void start()}
        >
          {t('action')}
        </Button>
        {runningId !== undefined && preview && (
          <Typography.Text role="status">{t(preview.state)}</Typography.Text>
        )}
      </Flex>
      {!input && (
        <Typography.Text type="secondary">{t('chooseInput')}</Typography.Text>
      )}
      {requestError && (
        <Alert
          type="error"
          message={requestError}
          showIcon
          action={
            runningId !== undefined && (
              <Button size="small" onClick={() => void reload()}>
                {intl.formatMessage({ id: 'common.button.refresh' })}
              </Button>
            )
          }
        />
      )}
      {preview?.state === 'failed' && (
        <Alert type="error" showIcon message={preview.error || t('failed')} />
      )}
      {preview?.state === 'succeeded' && preview.result && (
        <PreviewTokenCounts result={preview.result} />
      )}
    </Flex>
  );
}

function PreviewTokenCounts({ result }: { result: PreviewResult }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.tokenizerPreview.${id}` }, values);
  const rows = result.rows.flatMap((row) =>
    sequenceNames.flatMap((sequence) => {
      const counts = row.sequences?.[sequence];
      return counts
        ? [
            {
              key: `${row.split}-${row.row_number}-${sequence}`,
              sample: t('sample', { split: t(row.split), row: row.row_number }),
              sequence: t(sequence),
              prompt_tokens: row.prompt_tokens,
              ...counts
            }
          ]
        : [];
    })
  );
  const formatNumber = (value?: number | null) =>
    value == null ? '—' : intl.formatNumber(value);

  return (
    <Flex vertical gap="small">
      {result.model_revision && (
        <Typography.Text type="secondary" style={{ overflowWrap: 'anywhere' }}>
          {t('revision', { revision: result.model_revision })}
        </Typography.Text>
      )}
      <Typography.Text type="secondary">
        {t('sampleLimit', { length: intl.formatNumber(result.max_length) })}
      </Typography.Text>
      <Table
        rowKey="key"
        dataSource={rows}
        loadend
        scroll={{ x: true }}
        empty={<NoResult description={t('noRows')} />}
        columns={[
          {
            title: t('row'),
            dataIndex: 'sample',
            minWidth: 132,
            render: (sample: string, row: (typeof rows)[number]) => (
              <Flex vertical>
                <Typography.Text>{sample}</Typography.Text>
                <Typography.Text type="secondary">
                  {row.sequence}
                </Typography.Text>
              </Flex>
            )
          },
          ...(
            [
              ['prompt_tokens', 'prompt'],
              ['input_tokens', 'input'],
              ['retained_tokens', 'retained'],
              ['target_tokens', 'target']
            ] as const
          ).map(([field, label]) => ({
            title: t(label),
            dataIndex: field,
            align: 'right' as const,
            minWidth: 72,
            width: 72,
            render: formatNumber
          }))
        ]}
      />
      {result.rows
        .filter(({ error }) => error)
        .map(({ split, row_number, error }) => (
          <Alert
            key={`${split}-${row_number}`}
            type="warning"
            showIcon
            message={t('sample', { split: t(split), row: row_number })}
            description={error}
          />
        ))}
    </Flex>
  );
}

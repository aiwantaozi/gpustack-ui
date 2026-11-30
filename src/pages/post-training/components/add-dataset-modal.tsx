import { FormDrawer, useSubmitLock } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Collapse, Form, Input, Typography } from 'antd';
import { useRef, useState } from 'react';
import {
  DatasetFormatError,
  parseDataset,
  parseToolUseGame
} from '../config/dataset';
import type {
  DatasetInput,
  TrainingDataset,
  TrainingRow
} from '../config/types';
import { createDataset } from '../services/requests';

const maxBytes = 1024 * 1024;
const maxRows = 1000;
const parts = ['rows', 'validation_rows', 'evaluation_rows'] as const;
type Part = (typeof parts)[number];
type FileState = {
  reading?: boolean;
  rows?: TrainingRow[];
  skippedTasks?: number;
  error?: string;
};

const agenticSample = JSON.stringify({
  messages: [{ role: 'user', content: 'What is the price for lot HF-331?' }],
  answer: '42917',
  facts: { hf331_price_cents: '42917' }
});

interface Props {
  onClose: () => void;
  onCreated: (dataset: TrainingDataset) => void;
}

export default function AddDatasetModal({ onClose, onCreated }: Props) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const [form] = Form.useForm<{ name: string }>();
  const [files, setFiles] = useState<Partial<Record<Part, FileState>>>({});
  const selected = useRef<Partial<Record<Part, File>>>({});
  const [error, setError] = useState('');
  const { loading, guard, release, run } = useSubmitLock();

  const readFile = async (part: Part, file?: File) => {
    selected.current[part] = file;
    setError('');
    setFiles((previous) => ({ ...previous, [part]: { reading: !!file } }));
    if (!file) return;

    let state: FileState;
    try {
      if (file.size > maxBytes) {
        state = { error: t('dataset.payloadTooLarge') };
      } else {
        const text = await file.text();
        const isToolUseGame = file.name.toLowerCase().endsWith('.json');
        const { rows, skippedTasks } = isToolUseGame
          ? parseToolUseGame(text)
          : { rows: parseDataset(text), skippedTasks: 0 };
        state = rows.length
          ? rows.length > maxRows
            ? { error: t('dataset.tooManyRows') }
            : { rows, skippedTasks }
          : {
              error: t(
                isToolUseGame ? 'dataset.noLookupTasks' : 'dataset.emptyFile'
              )
            };
      }
    } catch (reason) {
      state = {
        error:
          reason instanceof DatasetFormatError
            ? intl.formatMessage(
                {
                  id:
                    reason.source === 'task'
                      ? 'postTraining.dataset.badTask'
                      : 'postTraining.dataset.badRow'
                },
                { line: reason.line }
              )
            : t(
                reason instanceof SyntaxError
                  ? 'dataset.badTasksFile'
                  : 'dataset.readFailed'
              )
      };
    }
    if (selected.current[part] === file) {
      setFiles((previous) => ({ ...previous, [part]: state }));
    }
  };

  const submit = ({ name }: { name: string }) =>
    run(async () => {
      if (parts.some((part) => files[part]?.reading || files[part]?.error)) {
        setError(t('dataset.fixFiles'));
        return;
      }
      if (!files.rows?.rows?.length) {
        setError(t('dataset.trainRequired'));
        return;
      }
      const input: DatasetInput = {
        name: name.trim(),
        rows: files.rows.rows,
        validation_rows: files.validation_rows?.rows,
        evaluation_rows: files.evaluation_rows?.rows
      };
      if (new TextEncoder().encode(JSON.stringify(input)).length > maxBytes) {
        setError(t('dataset.payloadTooLarge'));
        return;
      }
      try {
        onCreated(await createDataset(input));
      } catch {
        setError(t('dataset.createFailed'));
      }
    });

  return (
    <FormDrawer
      open
      title={t('dataset.add')}
      width={560}
      onCancel={() => {
        if (!loading) onClose();
      }}
      loading={loading}
      onSubmit={() => guard(() => form.submit())}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={submit}
        onFinishFailed={release}
      >
        <Form.Item
          name="name"
          label={intl.formatMessage({ id: 'common.table.name' })}
          rules={[{ required: true, whitespace: true, max: 120 }]}
        >
          <Input maxLength={120} />
        </Form.Item>
        <Typography.Paragraph type="secondary">
          {t('dataset.help')}
        </Typography.Paragraph>
        <Collapse
          ghost
          items={[
            {
              key: 'agentic',
              label: t('dataset.agenticFormat'),
              children: (
                <>
                  <Typography.Paragraph type="secondary">
                    {t('dataset.agenticHelp')}
                  </Typography.Paragraph>
                  <Typography.Paragraph code copyable>
                    {agenticSample}
                  </Typography.Paragraph>
                </>
              )
            }
          ]}
        />
        {parts.map((part) => {
          const state = files[part];
          return (
            <Form.Item
              key={part}
              htmlFor={`dataset-${part}`}
              label={t(`dataset.${part}`)}
              required={part === 'rows'}
              validateStatus={state?.error ? 'error' : undefined}
              help={
                state?.error ??
                (state?.reading
                  ? t('dataset.reading')
                  : state?.rows
                    ? intl.formatMessage(
                        { id: 'postTraining.dataset.rowsLoaded' },
                        { count: state.rows.length }
                      )
                    : undefined)
              }
              extra={
                !!state?.skippedTasks &&
                intl.formatMessage(
                  { id: 'postTraining.dataset.tasksSkipped' },
                  { count: state.skippedTasks }
                )
              }
            >
              <Input
                id={`dataset-${part}`}
                type="file"
                accept=".jsonl,.ndjson,.json"
                disabled={loading}
                onChange={(event) => {
                  void readFile(part, event.target.files?.[0]);
                }}
              />
            </Form.Item>
          );
        })}
        {error && <Alert type="error" showIcon message={error} />}
      </Form>
    </FormDrawer>
  );
}

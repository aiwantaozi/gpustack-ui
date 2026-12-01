import { UploadOutlined } from '@ant-design/icons';
import { FormDrawer, ModalFooter, useSubmitLock } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Button, Flex, Form, Input, Typography, Upload } from 'antd';
import type { RcFile } from 'antd/es/upload';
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
import DatasetFormatHelp from './dataset-format-help';
import { formErrorMessage } from './form-error';

const maxBytes = 1024 * 1024;
const maxRows = 1000;
const parts = ['rows', 'validation_rows', 'evaluation_rows'] as const;
type Part = (typeof parts)[number];
type FileState = {
  file?: RcFile;
  reading?: boolean;
  rows?: TrainingRow[];
  skippedTasks?: number;
  error?: string;
};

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
  const [missingTrainingFile, setMissingTrainingFile] = useState(false);
  const { loading, guard, release, run } = useSubmitLock();
  const hasFileErrors = parts.some(
    (part) => files[part]?.reading || files[part]?.error
  );

  const readFile = async (part: Part, file?: RcFile) => {
    selected.current[part] = file;
    setError('');
    if (part === 'rows') setMissingTrainingFile(false);
    setFiles((previous) => ({
      ...previous,
      [part]: { file, reading: !!file }
    }));
    if (!file) return;

    let state: FileState;
    try {
      if (file.size > maxBytes) {
        state = { error: t('dataset.fileTooLarge') };
      } else if (!/\.(?:jsonl|ndjson|json)$/i.test(file.name)) {
        state = { error: t('dataset.unsupportedFile') };
      } else {
        const text = await file.text();
        const isToolUseGame = file.name.toLowerCase().endsWith('.json');
        const { rows, skippedTasks } = isToolUseGame
          ? parseToolUseGame(text)
          : {
              rows: parseDataset(text, part === 'evaluation_rows'),
              skippedTasks: 0
            };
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
                    reason.source === 'evaluation'
                      ? 'postTraining.dataset.badEvaluationRow'
                      : reason.source === 'task'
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
      setFiles((previous) => ({ ...previous, [part]: { ...state, file } }));
    }
  };

  const submit = ({ name }: { name: string }) =>
    run(async () => {
      if (hasFileErrors) return;
      if (!files.rows?.rows?.length) {
        setMissingTrainingFile(true);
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
      } catch (cause) {
        setError(formErrorMessage(cause, t('dataset.createFailed')));
      }
    });

  const cancel = () => {
    if (!loading) onClose();
  };
  const submitForm = () => guard(() => form.submit());
  return (
    <FormDrawer
      open
      title={t('dataset.add')}
      width={560}
      onCancel={cancel}
      footer={
        <ModalFooter
          onCancel={cancel}
          onOk={submitForm}
          loading={loading}
          okBtnProps={{ disabled: hasFileErrors }}
          okText={intl.formatMessage({ id: 'common.button.import' })}
        />
      }
    >
      <Form
        form={form}
        layout="vertical"
        disabled={loading}
        onValuesChange={() => setError('')}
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
        <Flex
          align="baseline"
          justify="space-between"
          gap="small"
          wrap
          className="m-b-16"
        >
          <Typography.Text type="secondary">
            {t('dataset.inputFormats')}
          </Typography.Text>
          <DatasetFormatHelp />
        </Flex>
        {parts.map((part) => {
          const state = files[part];
          const fileError =
            state?.error ??
            (part === 'rows' && missingTrainingFile
              ? t('dataset.trainRequired')
              : undefined);
          const evaluationCount =
            part === 'evaluation_rows' ? state?.rows?.length : undefined;
          const evaluationCountWarning =
            evaluationCount !== undefined &&
            (evaluationCount < 20 || evaluationCount > 200);
          return (
            <Form.Item
              key={part}
              label={t(`dataset.${part}`)}
              required={part === 'rows'}
              validateStatus={
                fileError
                  ? 'error'
                  : evaluationCountWarning
                    ? 'warning'
                    : undefined
              }
              help={
                fileError ??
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
                !!state?.skippedTasks || evaluationCountWarning ? (
                  <>
                    {!!state?.skippedTasks && (
                      <div>
                        {intl.formatMessage(
                          { id: 'postTraining.dataset.tasksSkipped' },
                          { count: state.skippedTasks }
                        )}
                      </div>
                    )}
                    {evaluationCountWarning && t('dataset.evaluationCount')}
                  </>
                ) : undefined
              }
            >
              <Upload
                id={`dataset-${part}`}
                accept=".jsonl,.ndjson,.json"
                maxCount={1}
                disabled={loading}
                fileList={state?.file ? [state.file] : []}
                beforeUpload={(file) => {
                  void readFile(part, file);
                  return false;
                }}
                onRemove={() => {
                  void readFile(part);
                }}
              >
                <Button
                  icon={<UploadOutlined />}
                  aria-label={`${intl.formatMessage({ id: 'common.button.select' })} — ${t(`dataset.${part}`)}`}
                >
                  {t('dataset.selectFile')}
                </Button>
              </Upload>
            </Form.Item>
          );
        })}
        {error && <Alert type="error" showIcon message={error} />}
      </Form>
    </FormDrawer>
  );
}

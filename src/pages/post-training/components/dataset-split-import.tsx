import { UploadOutlined } from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Button, Flex, Form, Segmented, Upload } from 'antd';
import type { RcFile } from 'antd/es/upload';
import { useRef, useState } from 'react';
import { DatasetFormatError } from '../config/dataset';
import {
  defaultColumnMapping,
  parseDatasetFile,
  trainingRowsFromFile,
  type ColumnMapping,
  type DatasetFile
} from '../config/dataset-import';
import type {
  DatasetSource,
  DatasetSourceProvider,
  DatasetSplit,
  TrainingRow
} from '../config/types';
import DatasetHubFilePicker from './dataset-hub-file-picker';
import DatasetImportPreview from './dataset-import-preview';

const maxBytes = 1024 * 1024;
const maxRows = 1000;

type SourceKind = 'local' | DatasetSourceProvider;

export interface ImportedSplit {
  rows?: TrainingRow[];
  source?: DatasetSource;
  reading?: boolean;
  error?: string;
}

interface Props {
  split: DatasetSplit;
  disabled?: boolean;
  missingTrainingFile?: boolean;
  onChange: (state: ImportedSplit) => void;
}

export default function DatasetSplitImport({
  split,
  disabled,
  missingTrainingFile,
  onChange
}: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.${key}` });
  const [kind, setKind] = useState<SourceKind>('local');
  const [file, setFile] = useState<RcFile>();
  const [view, setView] = useState<
    ImportedSplit & {
      dataset?: DatasetFile;
      mapping?: ColumnMapping;
    }
  >({});
  const selected = useRef<RcFile>();

  const update = (state: typeof view) => {
    setView(state);
    const { rows, source, reading, error } = state;
    onChange({ rows, source, reading, error });
  };

  const formatError = (reason: unknown) =>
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
      : t(reason instanceof SyntaxError ? 'badTasksFile' : 'readFailed');

  const prepare = (
    dataset: DatasetFile,
    mapping: ColumnMapping | undefined,
    source?: DatasetSource
  ) => {
    if (mapping && !mapping.prompt) {
      update({ dataset, mapping, source, error: t('import.promptRequired') });
      return;
    }
    try {
      update({
        dataset,
        mapping,
        source,
        rows: trainingRowsFromFile(
          dataset,
          split === 'evaluation_rows',
          mapping
        )
      });
    } catch (reason) {
      update({ dataset, mapping, source, error: formatError(reason) });
    }
  };

  const load = (content: string, name: string, source?: DatasetSource) => {
    if (!/\.(?:jsonl|ndjson|json|csv)$/i.test(name)) {
      update({ error: t('unsupportedFile') });
      return;
    }
    try {
      const dataset = parseDatasetFile(content, name);
      if (!dataset.records.length) {
        update({
          error: t(dataset.toolUseGame ? 'noLookupTasks' : 'emptyFile')
        });
      } else if (dataset.records.length > maxRows) {
        update({ error: t('tooManyRows') });
      } else {
        prepare(dataset, defaultColumnMapping(dataset), source);
      }
    } catch (reason) {
      update({ error: formatError(reason) });
    }
  };

  const readFile = async (chosen?: RcFile) => {
    selected.current = chosen;
    setFile(chosen);
    update({ reading: !!chosen });
    if (!chosen) return;
    if (chosen.size > maxBytes) {
      update({ error: t('fileTooLarge') });
      return;
    }
    try {
      const content = await chosen.text();
      if (selected.current === chosen) load(content, chosen.name);
    } catch (reason) {
      if (selected.current === chosen) update({ error: formatError(reason) });
    }
  };

  const error =
    view.error ??
    (missingTrainingFile && !view.rows?.length
      ? t('trainRequired')
      : undefined);
  const evaluationCount =
    split === 'evaluation_rows' ? view.rows?.length : undefined;
  const evaluationCountWarning =
    evaluationCount !== undefined &&
    (evaluationCount < 20 || evaluationCount > 200);
  const sourceLabelId = `dataset-source-label-${split}`;

  return (
    <Form.Item
      label={<span id={sourceLabelId}>{t(split)}</span>}
      required={split === 'rows'}
      validateStatus={
        error ? 'error' : evaluationCountWarning ? 'warning' : undefined
      }
      help={
        error ??
        (view.reading
          ? t('reading')
          : view.rows?.length
            ? intl.formatMessage(
                { id: 'postTraining.dataset.rowsLoaded' },
                { count: view.rows.length }
              )
            : undefined)
      }
      extra={
        !!view.dataset?.skippedTasks || evaluationCountWarning ? (
          <>
            {!!view.dataset?.skippedTasks && (
              <div>
                {intl.formatMessage(
                  { id: 'postTraining.dataset.tasksSkipped' },
                  { count: view.dataset.skippedTasks }
                )}
              </div>
            )}
            {evaluationCountWarning && t('evaluationCount')}
          </>
        ) : undefined
      }
    >
      <Flex vertical gap="small">
        <Segmented<SourceKind>
          aria-labelledby={sourceLabelId}
          block
          value={kind}
          disabled={disabled}
          options={[
            { value: 'local', label: t('catalogLocal') },
            { value: 'huggingface', label: 'Hugging Face' },
            { value: 'modelscope', label: 'ModelScope' }
          ]}
          onChange={(value) => {
            selected.current = undefined;
            setFile(undefined);
            setKind(value);
            update({});
          }}
        />
        {kind === 'local' ? (
          <Upload
            id={`dataset-${split}`}
            accept=".jsonl,.ndjson,.json,.csv"
            maxCount={1}
            disabled={disabled}
            fileList={file ? [file] : []}
            beforeUpload={(chosen) => {
              void readFile(chosen);
              return false;
            }}
            onRemove={() => {
              void readFile();
            }}
          >
            <Button icon={<UploadOutlined />} aria-label={t(split)}>
              {t('selectFile')}
            </Button>
          </Upload>
        ) : (
          <DatasetHubFilePicker
            key={kind}
            provider={kind}
            disabled={disabled}
            onClear={() => update({})}
            onBusy={() => update({ reading: true })}
            onLoad={(content, source) => load(content, source.path, source)}
          />
        )}
        {view.dataset && (
          <DatasetImportPreview
            dataset={view.dataset}
            mapping={view.mapping}
            rows={view.rows}
            disabled={disabled}
            onMappingChange={(mapping) => {
              if (view.dataset) prepare(view.dataset, mapping, view.source);
            }}
          />
        )}
      </Flex>
    </Form.Item>
  );
}

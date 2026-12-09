import { UploadOutlined } from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Button, Flex, Form, Modal, Typography, Upload } from 'antd';
import type { RcFile } from 'antd/es/upload';
import { type ReactNode, useState } from 'react';
import type { ColumnMapping, DatasetFile } from '../config/dataset-import';
import type { DatasetSource, DatasetSplit, TrainingRow } from '../config/types';
import DatasetImportPreview from './dataset-import-preview';

export interface ImportedSplit {
  rows?: TrainingRow[];
  source?: DatasetSource;
  localFile?: RcFile;
  reading?: boolean;
  error?: string;
  dataset?: DatasetFile;
  mapping?: ColumnMapping;
  /**
   * The file is uploaded as-is to object storage; `rows` and `dataset` only
   * hold its first lines for the local check and preview.
   */
  headOnly?: boolean;
}

interface Props {
  label: string;
  split: DatasetSplit;
  disabled?: boolean;
  missingTrainingFile?: boolean;
  view?: ImportedSplit;
  children?: ReactNode;
  onFileChange?: (file?: RcFile) => void;
  onMappingChange: (mapping?: ColumnMapping) => void;
}

export default function DatasetSplitImport({
  label,
  split,
  disabled,
  missingTrainingFile,
  view,
  children,
  onFileChange,
  onMappingChange
}: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.${key}` });
  const [previewOpen, setPreviewOpen] = useState(false);
  const error =
    view?.error ?? (missingTrainingFile ? t('trainRequired') : undefined);
  const count = view?.rows?.length;
  const headOnly = !!view?.headOnly;
  const evaluationCountWarning =
    !headOnly &&
    split === 'evaluation_rows' &&
    count !== undefined &&
    (count < 20 || count > 200);
  const skipped = view?.dataset?.skippedTasks;

  return (
    <Form.Item
      label={label}
      required={split === 'rows'}
      validateStatus={
        error ? 'error' : evaluationCountWarning ? 'warning' : undefined
      }
      help={
        error ??
        (view?.reading
          ? t('reading')
          : count
            ? intl.formatMessage(
                {
                  id: headOnly
                    ? 'postTraining.dataset.upload.headChecked'
                    : 'postTraining.dataset.rowsLoaded'
                },
                { count }
              )
            : undefined)
      }
      extra={
        !!skipped || evaluationCountWarning ? (
          <>
            {!!skipped && (
              <div>
                {intl.formatMessage(
                  { id: 'postTraining.dataset.tasksSkipped' },
                  { count: skipped }
                )}
              </div>
            )}
            {evaluationCountWarning && t('evaluationCount')}
          </>
        ) : undefined
      }
    >
      <Flex vertical gap="small">
        {children}
        {onFileChange && (
          <Upload
            id={`dataset-${split}`}
            accept=".jsonl,.ndjson,.json,.csv"
            maxCount={1}
            disabled={disabled}
            fileList={view?.localFile ? [view.localFile] : []}
            beforeUpload={(file) => {
              onFileChange(file);
              return false;
            }}
            onRemove={() => onFileChange()}
          >
            <Button icon={<UploadOutlined />} aria-label={label}>
              {t('selectFile')}
            </Button>
          </Upload>
        )}
        {view?.dataset && (
          <>
            <Button
              type="link"
              size="small"
              onClick={() => setPreviewOpen(true)}
              style={{ alignSelf: 'flex-start', paddingInline: 0 }}
              disabled={disabled}
            >
              {t('compact.preview')}
            </Button>
            <Modal
              open={previewOpen}
              width={740}
              title={label}
              centered
              destroyOnHidden
              onCancel={() => setPreviewOpen(false)}
              footer={
                <Button onClick={() => setPreviewOpen(false)}>
                  {intl.formatMessage({ id: 'common.button.close' })}
                </Button>
              }
            >
              <Flex vertical gap="small">
                {error && (
                  <Typography.Text type="danger">{error}</Typography.Text>
                )}
                <DatasetImportPreview
                  dataset={view.dataset}
                  mapping={view.mapping}
                  rows={view.rows}
                  mappable={!headOnly}
                  disabled={disabled}
                  onMappingChange={onMappingChange}
                />
              </Flex>
            </Modal>
          </>
        )}
      </Flex>
    </Form.Item>
  );
}

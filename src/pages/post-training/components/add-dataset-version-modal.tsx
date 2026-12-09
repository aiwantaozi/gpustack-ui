import { FormDrawer, ModalFooter, useSubmitLock } from '@gpustack/core-ui';
import { convertFileSize } from '@gpustack/core-ui/utils';
import { useIntl } from '@umijs/max';
import { Col, Form, Row, Typography } from 'antd';
import { useState } from 'react';
import { maxDatasetBytes } from '../config/dataset-import';
import {
  buildDatasetUploadForm,
  datasetUploadIssues,
  uploadPercent
} from '../config/dataset-upload';
import { datasetSplits, splitUploadLimit } from '../config/dataset-version';
import type {
  DatasetStorage,
  DatasetUploadIssue,
  DatasetVersion,
  TrainingDataset
} from '../config/types';
import useReadDatasetFiles, {
  splitUploadContent
} from '../hooks/use-read-dataset-files';
import { uploadDatasetVersion } from '../services/requests';
import DatasetFormatHelp from './dataset-format-help';
import DatasetSplitImport from './dataset-split-import';
import DatasetUploadStatus from './dataset-upload-status';
import { formErrorMessage } from './form-error';

interface UploadState {
  percent?: number;
  error?: string;
  issues: DatasetUploadIssue[];
  missingTrainingFile?: boolean;
}

/** Uploads files to object storage as the dataset's next version. */
export default function AddDatasetVersionModal({
  dataset,
  storage,
  onClose,
  onCreated
}: {
  dataset: TrainingDataset;
  storage: DatasetStorage;
  onClose: () => void;
  onCreated: (version: DatasetVersion) => void;
}) {
  const intl = useIntl();
  const t = (key: string, values?: Record<string, string>) =>
    intl.formatMessage({ id: `postTraining.dataset.${key}` }, values);
  const [state, setState] = useState<UploadState>({ issues: [] });
  const { loading, guard, run } = useSubmitLock();
  const { files, prepare, loadLocal } = useReadDatasetFiles({
    storage,
    onChange: () => setState({ issues: [] })
  });
  const hasFileErrors = datasetSplits.some(
    (split) => files[split]?.reading || files[split]?.error
  );

  const submit = () =>
    run(async () => {
      if (hasFileErrors) return;
      const train = splitUploadContent(files.rows);
      if (!train) {
        setState({ issues: [], missingTrainingFile: true });
        return;
      }
      const data = buildDatasetUploadForm({
        splits: Object.fromEntries(
          datasetSplits.map((split) => [
            split,
            splitUploadContent(files[split])
          ])
        )
      });
      setState({ percent: 0, issues: [] });
      try {
        onCreated(
          await uploadDatasetVersion(dataset.id, data, ({ loaded, total }) =>
            setState({ percent: uploadPercent(loaded, total), issues: [] })
          )
        );
      } catch (reason) {
        setState({
          issues: datasetUploadIssues(reason),
          error: formErrorMessage(reason, t('version.uploadFailed'))
        });
      }
    });

  const cancel = () => {
    if (!loading) onClose();
  };

  return (
    <FormDrawer
      open
      title={intl.formatMessage(
        { id: 'postTraining.dataset.version.uploadTitle' },
        { name: dataset.name }
      )}
      width="min(820px, 100vw)"
      onCancel={cancel}
      footer={
        <ModalFooter
          onCancel={cancel}
          onOk={() => guard(submit)}
          loading={loading}
          okBtnProps={{ disabled: hasFileErrors }}
          okText={t('version.upload')}
        />
      }
    >
      <Form layout="vertical" disabled={loading} component="div">
        <Typography.Paragraph type="secondary">
          {t('upload.inputFormats', {
            small: String(convertFileSize(maxDatasetBytes)),
            size: String(convertFileSize(splitUploadLimit(storage)))
          })}{' '}
          <DatasetFormatHelp />
        </Typography.Paragraph>
        <Row gutter={[12, 0]}>
          {datasetSplits.map((split) => (
            <Col key={split} xs={24} sm={8}>
              <DatasetSplitImport
                label={t(`compact.${split}`)}
                split={split}
                disabled={loading}
                missingTrainingFile={
                  split === 'rows' && state.missingTrainingFile
                }
                view={files[split]}
                onFileChange={(file) => void loadLocal(split, file)}
                onMappingChange={(mapping) => {
                  const view = files[split];
                  if (view) prepare(split, view, mapping);
                }}
              />
            </Col>
          ))}
        </Row>
        <DatasetUploadStatus
          percent={state.percent}
          error={state.error}
          issues={state.issues}
        />
      </Form>
    </FormDrawer>
  );
}

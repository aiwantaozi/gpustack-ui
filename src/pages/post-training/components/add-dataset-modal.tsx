import { FormDrawer, ModalFooter, useSubmitLock } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Flex, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import type {
  DatasetInput,
  DatasetSource,
  DatasetSplit,
  TrainingDataset
} from '../config/types';
import { createDataset } from '../services/requests';
import DatasetFormatHelp from './dataset-format-help';
import DatasetSplitImport, { type ImportedSplit } from './dataset-split-import';
import { formErrorMessage } from './form-error';

const maxBytes = 1024 * 1024;
const splits: DatasetSplit[] = ['rows', 'validation_rows', 'evaluation_rows'];

interface Props {
  onClose: () => void;
  onCreated: (dataset: TrainingDataset) => void;
}

export default function AddDatasetModal({ onClose, onCreated }: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.${key}` });
  const [form] = Form.useForm<{ name: string }>();
  const [files, setFiles] = useState<
    Partial<Record<DatasetSplit, ImportedSplit>>
  >({});
  const [error, setError] = useState('');
  const [missingTrainingFile, setMissingTrainingFile] = useState(false);
  const { loading, guard, release, run } = useSubmitLock();
  const hasFileErrors = splits.some(
    (split) => files[split]?.reading || files[split]?.error
  );

  const submit = ({ name }: { name: string }) =>
    run(async () => {
      if (hasFileErrors) return;
      if (!files.rows?.rows?.length) {
        setMissingTrainingFile(true);
        return;
      }
      const sources: Partial<Record<DatasetSplit, DatasetSource>> = {};
      for (const split of splits) {
        const selected = files[split];
        if (selected?.rows?.length && selected.source)
          sources[split] = selected.source;
      }
      const input: DatasetInput = {
        name: name.trim(),
        rows: files.rows.rows,
        validation_rows: files.validation_rows?.rows,
        evaluation_rows: files.evaluation_rows?.rows,
        ...(Object.keys(sources).length ? { sources } : {})
      };
      if (new TextEncoder().encode(JSON.stringify(input)).length > maxBytes) {
        setError(t('payloadTooLarge'));
        return;
      }
      try {
        onCreated(await createDataset(input));
      } catch (reason) {
        setError(formErrorMessage(reason, t('createFailed')));
      }
    });

  const cancel = () => {
    if (!loading) onClose();
  };
  return (
    <FormDrawer
      open
      title={t('add')}
      width="min(820px, 100vw)"
      onCancel={cancel}
      footer={
        <ModalFooter
          onCancel={cancel}
          onOk={() => guard(() => form.submit())}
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
            {t('inputFormats')}
          </Typography.Text>
          <DatasetFormatHelp />
        </Flex>
        {splits.map((split) => (
          <DatasetSplitImport
            key={split}
            split={split}
            disabled={loading}
            missingTrainingFile={split === 'rows' && missingTrainingFile}
            onChange={(state) => {
              setFiles((previous) => ({ ...previous, [split]: state }));
              setError('');
              if (split === 'rows') setMissingTrainingFile(false);
            }}
          />
        ))}
        {error && <Alert type="error" showIcon message={error} />}
      </Form>
    </FormDrawer>
  );
}

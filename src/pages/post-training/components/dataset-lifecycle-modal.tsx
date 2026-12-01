import { useIntl } from '@umijs/max';
import { Alert, Form, Input, Modal } from 'antd';
import { useState } from 'react';
import type { TrainingDataset } from '../config/types';
import { updateDataset } from '../services/requests';
import { formErrorMessage } from './form-error';

export type DatasetAction = 'rename' | 'archive' | 'restore';

export default function DatasetLifecycleModal({
  action,
  dataset,
  onClose,
  onSaved
}: {
  action: DatasetAction;
  dataset: TrainingDataset;
  onClose: () => void;
  onSaved: (dataset: TrainingDataset) => void;
}) {
  const intl = useIntl();
  const [form] = Form.useForm<{ name: string }>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const t = (key: string) =>
    intl.formatMessage(
      { id: `postTraining.dataset.lifecycle.${key}` },
      { name: dataset.name }
    );
  const rename = action === 'rename';

  const save = async (data: { name: string } | { archived: boolean }) => {
    setSaving(true);
    setError('');
    try {
      onSaved(await updateDataset(dataset.id, data));
    } catch (error) {
      setError(formErrorMessage(error, t('failed')));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={t(`${action}Title`)}
      confirmLoading={saving}
      okText={
        rename ? intl.formatMessage({ id: 'common.button.save' }) : t(action)
      }
      onOk={() =>
        rename ? form.submit() : void save({ archived: action === 'archive' })
      }
      onCancel={() => {
        if (!saving) onClose();
      }}
    >
      {error && (
        <Alert showIcon type="error" message={error} className="m-b-16" />
      )}
      {rename ? (
        <Form
          form={form}
          layout="vertical"
          initialValues={{ name: dataset.name }}
          onFinish={({ name }) => void save({ name: name.trim() })}
        >
          <Form.Item
            name="name"
            label={intl.formatMessage({ id: 'common.table.name' })}
            rules={[
              { required: true, whitespace: true, message: t('nameRequired') }
            ]}
          >
            <Input autoFocus maxLength={120} disabled={saving} />
          </Form.Item>
        </Form>
      ) : (
        t(`${action}Body`)
      )}
    </Modal>
  );
}

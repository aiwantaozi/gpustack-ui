import { FormDrawer, useSubmitLock } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Form, Input, InputNumber, Select, Typography } from 'antd';
import { useState } from 'react';
import type {
  TrainingDataset,
  TrainingJob,
  TrainingJobInput,
  TrainingRecipe
} from '../config/types';
import { createJob } from '../services/requests';

const datasetHints: Record<string, string> = {
  'sft-lora': 'job.sftHelp',
  grpo: 'job.grpoHelp',
  dpo: 'job.dpoHelp',
  'agentic-grpo': 'job.agenticHelp'
};

interface Props {
  recipes: TrainingRecipe[];
  datasets: TrainingDataset[];
  datasetId?: number;
  onClose: () => void;
  onCreated: (job: TrainingJob) => void;
}

export default function AddJobModal({
  recipes,
  datasets,
  datasetId,
  onClose,
  onCreated
}: Props) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const [form] = Form.useForm<TrainingJobInput>();
  const initialRecipe = recipes[0]?.id;
  const [recipeId, setRecipeId] = useState(initialRecipe);
  const [error, setError] = useState(false);
  const { loading, guard, release, run } = useSubmitLock();
  const recipe = recipes.find((item) => item.id === recipeId);
  const datasetHint = recipeId ? datasetHints[recipeId] : undefined;

  const submit = (data: TrainingJobInput) =>
    run(async () => {
      setError(false);
      try {
        onCreated(await createJob({ ...data, name: data.name.trim() }));
      } catch {
        setError(true);
      }
    });

  return (
    <FormDrawer
      open
      title={t('job.add')}
      width={520}
      onCancel={() => {
        if (!loading) onClose();
      }}
      loading={loading}
      onSubmit={() => guard(() => form.submit())}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          recipe: initialRecipe,
          dataset_id: datasetId,
          max_steps: 5
        }}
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
        <Form.Item
          name="recipe"
          label={t('job.recipe')}
          rules={[{ required: true }]}
        >
          <Select
            options={recipes.map(({ id, name }) => ({
              value: id,
              label: name
            }))}
            onChange={setRecipeId}
          />
        </Form.Item>
        <Form.Item label={t('job.model')}>
          <Typography.Text code copyable={!!recipe?.model_id}>
            {recipe?.model_id ?? '—'}
          </Typography.Text>
        </Form.Item>
        <Form.Item
          name="dataset_id"
          label={t('job.dataset')}
          rules={[{ required: true }]}
          extra={datasetHint && t(datasetHint)}
        >
          <Select
            showSearch={{ optionFilterProp: 'label' }}
            options={datasets.map(({ id, name }) => ({
              value: id,
              label: `${name} (#${id})`
            }))}
          />
        </Form.Item>
        <Form.Item
          name="max_steps"
          label={t('job.maxSteps')}
          rules={[{ required: true, type: 'integer', min: 1, max: 200 }]}
        >
          <InputNumber min={1} max={200} precision={0} />
        </Form.Item>
        {error && (
          <Alert type="error" showIcon message={t('job.createFailed')} />
        )}
      </Form>
    </FormDrawer>
  );
}

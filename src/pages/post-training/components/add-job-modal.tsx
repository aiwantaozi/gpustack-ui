import { queryClusterList } from '@/pages/cluster-management/apis';
import type { ClusterListItem } from '@/pages/cluster-management/config/types';
import { queryWorkersList } from '@/pages/resources/apis';
import type { ListItem as WorkerListItem } from '@/pages/resources/config/types';
import {
  BaseSelect,
  FormDrawer,
  ModalFooter,
  useSubmitLock
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useRequest } from 'ahooks';
import { Alert, Button, Form, Input, InputNumber } from 'antd';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import type {
  TrainingDataset,
  TrainingJob,
  TrainingJobInput,
  TrainingRecipe
} from '../config/types';
import { createJob } from '../services/requests';
import { formErrorMessage } from './form-error';
import OpdOptionsFields from './opd-options-fields';

const datasetHints: Record<string, string> = {
  'sft-lora': 'job.sftHelp',
  grpo: 'job.grpoHelp',
  dpo: 'job.dpoHelp',
  'agentic-grpo': 'job.agenticHelp',
  opd: 'job.opdHelp'
};

async function fetchTrainingClusters() {
  const { items }: Global.PageResponse<ClusterListItem> =
    await queryClusterList({ page: -1 }, { skipErrorHandler: true });
  if (items.length < 2) return [];

  const { items: workers }: Global.PageResponse<WorkerListItem> =
    await queryWorkersList(
      { page: -1, label: 'post-training=enabled' },
      { skipErrorHandler: true }
    );
  const trainingClusterIds = new Set(
    workers.map((worker) => worker.cluster_id)
  );
  return items
    .filter((cluster) => trainingClusterIds.has(cluster.id))
    .map((cluster) => ({ label: cluster.name, value: cluster.id }));
}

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
  const initialRecipe = recipes[0];
  const [recipeId, setRecipeId] = useState(initialRecipe?.id);
  const [error, setError] = useState('');
  const [opdOptionsOpen, setOpdOptionsOpen] = useState(false);
  const { loading, guard, release, run } = useSubmitLock();
  const {
    data: clusters,
    error: clusterError,
    run: retryClusters
  } = useRequest(fetchTrainingClusters);
  const recipe = recipes.find((item) => item.id === recipeId);
  const isOpd = recipe?.id === 'opd';
  const opdDefaults = isOpd ? recipe.opd_options : undefined;
  const modelOptions = recipe
    ? [...new Set([recipe.model_id, ...(recipe.model_ids ?? [])])].map(
        (modelId) => ({ label: modelId, value: modelId })
      )
    : [];
  const datasetHint = recipeId ? datasetHints[recipeId] : undefined;

  const submit = (data: TrainingJobInput) =>
    run(async () => {
      setError('');
      try {
        const { opd_options, ...jobInput } = data;
        onCreated(
          await createJob({
            ...jobInput,
            name: data.name.trim(),
            ...(data.recipe === 'opd' && opdDefaults ? { opd_options } : {})
          })
        );
      } catch (cause) {
        const message = formErrorMessage(cause, t('job.createFailed'));
        if (
          isAxiosError(cause) &&
          cause.response?.status === 422 &&
          /\b(?:train|validation) record \d+\b/.test(message)
        ) {
          form.setFields([{ name: 'dataset_id', errors: [message] }]);
          form.scrollToField('dataset_id', { focus: true });
        } else {
          setError(message);
        }
      }
    });

  const cancel = () => {
    if (!loading) onClose();
  };
  return (
    <FormDrawer
      open
      title={t('job.add')}
      width={520}
      onCancel={cancel}
      footer={
        <ModalFooter
          onCancel={cancel}
          onOk={() => guard(() => form.submit())}
          loading={loading}
          okText={intl.formatMessage({ id: 'common.button.create' })}
        />
      }
    >
      <Form
        form={form}
        layout="vertical"
        disabled={loading}
        initialValues={{
          recipe: initialRecipe?.id,
          model_id: initialRecipe?.model_id,
          dataset_id: datasetId,
          max_steps: 5,
          opd_options: initialRecipe?.opd_options
        }}
        onFinish={submit}
        onFinishFailed={({ errorFields }) => {
          release();
          if (errorFields.some(({ name }) => name[0] === 'opd_options')) {
            setOpdOptionsOpen(true);
          }
        }}
        onValuesChange={() => setError('')}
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
          <BaseSelect
            options={recipes.map(({ id, name }) => ({
              value: id,
              label: name
            }))}
            onChange={(value: string) => {
              const nextRecipe = recipes.find((item) => item.id === value);
              setRecipeId(value);
              setOpdOptionsOpen(false);
              form.setFields([
                { name: 'dataset_id', errors: [] },
                { name: 'model_id', value: nextRecipe?.model_id, errors: [] },
                {
                  name: 'opd_options',
                  value: nextRecipe?.opd_options,
                  errors: []
                }
              ]);
            }}
          />
        </Form.Item>
        <Form.Item
          name="model_id"
          label={t(isOpd ? 'job.student' : 'job.model')}
          rules={[{ required: true }]}
          extra={modelOptions.length === 1 && t('job.singleModel')}
        >
          <BaseSelect
            showSearch={{ optionFilterProp: 'label' }}
            options={modelOptions}
          />
        </Form.Item>
        {isOpd && (
          <Form.Item
            label={t('job.teacher')}
            htmlFor="opd-teacher-model"
            extra={<span id="opd-teacher-help">{t('job.teacherHelp')}</span>}
          >
            <Input
              id="opd-teacher-model"
              aria-describedby="opd-teacher-help"
              readOnly
              value={
                recipe.teacher_model_id ?? t('job.teacherServerConfigured')
              }
              title={recipe.teacher_model_id ?? undefined}
            />
          </Form.Item>
        )}
        {clusters && clusters.length > 1 && (
          <Form.Item
            name="cluster_id"
            label={intl.formatMessage({ id: 'modelMonitoring.cluster' })}
            rules={[{ required: true }]}
          >
            <BaseSelect options={clusters} />
          </Form.Item>
        )}
        {clusterError && (
          <Alert
            className="m-b-16"
            type="warning"
            showIcon
            message={t('job.clustersFailed')}
            action={
              <Button size="small" onClick={() => retryClusters()}>
                {intl.formatMessage({ id: 'common.button.retry' })}
              </Button>
            }
          />
        )}
        <Form.Item
          name="dataset_id"
          label={t('job.dataset')}
          rules={[{ required: true }]}
          extra={datasetHint && t(datasetHint)}
        >
          <BaseSelect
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
        {opdDefaults && (
          <OpdOptionsFields
            open={opdOptionsOpen}
            onOpenChange={setOpdOptionsOpen}
            onReset={() => form.setFieldsValue({ opd_options: opdDefaults })}
          />
        )}
        {error && <Alert type="error" showIcon message={error} />}
      </Form>
    </FormDrawer>
  );
}

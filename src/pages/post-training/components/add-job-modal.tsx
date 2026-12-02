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
import { Alert, Button, Collapse, Form, Input, InputNumber } from 'antd';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import {
  configuredModelSelections,
  copiedJobModelSelections,
  modelSelectionError,
  modelSelectionPayload,
  type TrainingModelSelection
} from '../config/model-selection';
import {
  buildTokenizerPreviewInput,
  isPreviewRecipe
} from '../config/tokenizer-preview';
import type {
  TrainingDataset,
  TrainingJob,
  TrainingJobInput,
  TrainingRecipe
} from '../config/types';
import { createJob } from '../services/requests';
import { fetchTokenizerPreviewCapabilities } from '../services/tokenizer-preview';
import { formErrorMessage } from './form-error';
import TokenizerPreviewPanel from './tokenizer-preview';
import TrainingModelField from './training-model-field';
import TrainingOptionsFields from './training-options-fields';

const datasetHints: Record<string, string> = {
  'sft-lora': 'job.sftHelp',
  grpo: 'job.grpoHelp',
  dpo: 'job.dpoHelp',
  'agentic-grpo': 'job.agenticHelp',
  opd: 'job.opdHelp'
};
const minimumGpuMemoryRange = { min: 1, max: 1024 };

async function fetchTrainingClusters() {
  const [clusters, workers]: [
    Global.PageResponse<ClusterListItem>,
    Global.PageResponse<WorkerListItem>
  ] = await Promise.all([
    queryClusterList({ page: -1 }, { skipErrorHandler: true }),
    queryWorkersList(
      { page: -1, label: 'post-training=enabled' },
      { skipErrorHandler: true }
    )
  ]);
  const options = clusters.items.map(({ name, id }) => ({
    label: name,
    value: id
  }));
  const ready = new Set(
    workers.items
      .filter(
        (worker) =>
          worker.labels?.['post-training'] === 'enabled' &&
          worker.state === 'ready' &&
          worker.status?.gpu_devices?.some((gpu) => gpu.type === 'cuda')
      )
      .map((worker) => worker.cluster_id)
  );
  return { options, ready };
}

interface Props {
  recipes: TrainingRecipe[];
  datasets: TrainingDataset[];
  datasetId?: number;
  sourceJob?: TrainingJob;
  onClose: () => void;
  onCreated: (job: TrainingJob) => void;
}

type JobForm = Omit<
  TrainingJobInput,
  'model_id' | 'model_source' | 'teacher_model_id' | 'teacher_model_source'
> & {
  baseModel?: TrainingModelSelection;
  teacherModel?: TrainingModelSelection;
};

export default function AddJobModal({
  recipes,
  datasets,
  datasetId,
  sourceJob,
  onClose,
  onCreated
}: Props) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const [form] = Form.useForm<JobForm>();
  const initialRecipe = sourceJob
    ? recipes.find((item) => item.id === sourceJob.recipe)
    : recipes[0];
  const originalDataset = sourceJob?.dataset_id ?? datasetId;
  const initialDataset = datasets.some(({ id }) => id === originalDataset)
    ? originalDataset
    : undefined;
  const suffix = t('job.copySuffix');
  const [recipeId, setRecipeId] = useState(initialRecipe?.id);
  const [error, setError] = useState('');
  const [optionsOpen, setOptionsOpen] = useState(
    !!(sourceJob?.opd_options || sourceJob?.dpo_options)
  );
  const [gpuOptionsOpen, setGpuOptionsOpen] = useState(
    sourceJob?.min_gpu_memory_gib != null
  );
  const { loading, guard, release, run } = useSubmitLock();
  const {
    data: trainingClusters,
    error: clusterError,
    run: retryClusters
  } = useRequest(fetchTrainingClusters);
  const clusterId = Form.useWatch('cluster_id', form);
  const minimumGpuMemory = Form.useWatch('min_gpu_memory_gib', form);
  const selectedBaseModel = Form.useWatch('baseModel', form);
  const selectedDataset = Form.useWatch('dataset_id', form);
  const selectedDpoOptions = Form.useWatch('dpo_options', form);
  const { data: previewEnabled } = useRequest(
    fetchTokenizerPreviewCapabilities
  );
  const clusterOptions = trainingClusters?.options ?? [];
  const selectedCluster =
    clusterId ??
    (clusterOptions.length === 1 ? clusterOptions[0].value : undefined);
  const awaitingWorker =
    trainingClusters &&
    (selectedCluster !== undefined
      ? !trainingClusters.ready.has(selectedCluster)
      : trainingClusters.ready.size === 0);
  const recipe = recipes.find((item) => item.id === recipeId);
  const isOpd = recipe?.id === 'opd';
  const optionsRecipe = isOpd
    ? 'opd'
    : recipe?.id === 'dpo'
      ? 'dpo'
      : undefined;
  const optionDefaults = optionsRecipe
    ? recipe?.[`${optionsRecipe}_options`]
    : undefined;
  const previewInput =
    clusterOptions.length > 1 && selectedCluster === undefined
      ? undefined
      : buildTokenizerPreviewInput({
          recipe: recipeId,
          baseModel: selectedBaseModel,
          datasetId: selectedDataset,
          clusterId: selectedCluster,
          dpoOptions: selectedDpoOptions
        });
  const configuredIds = recipe
    ? [...new Set([recipe.model_id, ...(recipe.model_ids ?? [])])]
    : [];
  const modelLabel = t(isOpd ? 'job.student' : 'job.model');
  const teacherLabel = t('job.teacher');
  const datasetHint = recipeId ? datasetHints[recipeId] : undefined;
  const validateModel = async (
    selection?: TrainingModelSelection,
    teacher = false
  ) => {
    const error = modelSelectionError(selection, teacher);
    if (error) throw new Error(t(`job.modelSelection.${error}`));
  };
  const validatePreview = async () => {
    try {
      await form.validateFields(
        [
          'baseModel',
          'dataset_id',
          ...(clusterOptions.length > 1 ? ['cluster_id' as const] : []),
          ...(optionsRecipe === 'dpo' && optionDefaults
            ? ['dpo_options' as const]
            : [])
        ],
        { recursive: true }
      );
      return true;
    } catch {
      if (optionsRecipe === 'dpo') setOptionsOpen(true);
      return false;
    }
  };

  const submit = (data: JobForm) =>
    run(async () => {
      setError('');
      try {
        const {
          opd_options,
          dpo_options,
          min_gpu_memory_gib,
          baseModel,
          teacherModel,
          ...jobInput
        } = data;
        onCreated(
          await createJob({
            ...jobInput,
            ...modelSelectionPayload(data.recipe, { baseModel, teacherModel }),
            name: data.name.trim(),
            ...(min_gpu_memory_gib == null ? {} : { min_gpu_memory_gib }),
            ...(data.recipe === 'opd' && optionDefaults ? { opd_options } : {}),
            ...(data.recipe === 'dpo' && optionDefaults ? { dpo_options } : {})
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
      title={t(sourceJob ? 'job.copy' : 'job.add')}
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
          name: sourceJob
            ? `${sourceJob.name.slice(0, 120 - suffix.length)}${suffix}`
            : undefined,
          recipe: initialRecipe?.id,
          ...(sourceJob && initialRecipe
            ? copiedJobModelSelections(sourceJob, initialRecipe)
            : configuredModelSelections(initialRecipe)),
          dataset_id: initialDataset,
          cluster_id: sourceJob?.cluster_id ?? undefined,
          max_steps: sourceJob?.max_steps ?? 5,
          min_gpu_memory_gib: sourceJob?.min_gpu_memory_gib ?? undefined,
          opd_options: sourceJob?.opd_options ?? initialRecipe?.opd_options,
          dpo_options: sourceJob?.dpo_options ?? initialRecipe?.dpo_options
        }}
        onFinish={submit}
        onFinishFailed={({ errorFields }) => {
          release();
          if (
            errorFields.some(({ name }) => name[0] === 'min_gpu_memory_gib')
          ) {
            setGpuOptionsOpen(true);
          }
          if (
            errorFields.some(
              ({ name }) => name[0] === `${optionsRecipe}_options`
            )
          ) {
            setOptionsOpen(true);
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
              const defaults = configuredModelSelections(nextRecipe);
              setRecipeId(value);
              setOptionsOpen(false);
              form.setFields([
                { name: 'dataset_id', errors: [] },
                { name: 'baseModel', value: defaults.baseModel, errors: [] },
                {
                  name: 'teacherModel',
                  value: defaults.teacherModel,
                  errors: []
                },
                {
                  name: 'opd_options',
                  value: nextRecipe?.opd_options,
                  errors: []
                },
                {
                  name: 'dpo_options',
                  value: nextRecipe?.dpo_options,
                  errors: []
                }
              ]);
            }}
          />
        </Form.Item>
        <Form.Item
          name="baseModel"
          label={modelLabel}
          rules={[{ validator: (_, selection) => validateModel(selection) }]}
        >
          <TrainingModelField
            label={modelLabel}
            configuredIds={configuredIds}
          />
        </Form.Item>
        {isOpd && (
          <Form.Item
            name="teacherModel"
            label={teacherLabel}
            required
            rules={[
              { validator: (_, selection) => validateModel(selection, true) }
            ]}
            extra={t('job.teacherHelp')}
          >
            <TrainingModelField
              label={teacherLabel}
              configuredIds={
                recipe.teacher_model_id ? [recipe.teacher_model_id] : []
              }
            />
          </Form.Item>
        )}
        {clusterOptions.length > 1 && (
          <Form.Item
            name="cluster_id"
            label={intl.formatMessage({ id: 'modelMonitoring.cluster' })}
            rules={[{ required: true }]}
          >
            <BaseSelect options={clusterOptions} />
          </Form.Item>
        )}
        {awaitingWorker && (
          <Alert
            className="m-b-16"
            type="info"
            showIcon
            message={t('job.waitingForWorker')}
          />
        )}
        {sourceJob && initialDataset === undefined && (
          <Alert
            className="m-b-16"
            type="warning"
            showIcon
            message={t('job.copyDatasetUnavailable')}
          />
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
        <Collapse
          className="m-b-16"
          activeKey={gpuOptionsOpen ? ['gpu'] : []}
          onChange={(keys) => setGpuOptionsOpen(keys.includes('gpu'))}
          items={[
            {
              key: 'gpu',
              label: t('job.gpuOptions'),
              extra:
                minimumGpuMemory == null
                  ? t('job.autoGpuEstimate')
                  : `${intl.formatNumber(minimumGpuMemory)} GiB`,
              forceRender: true,
              children: (
                <Form.Item
                  className="m-b-0"
                  name="min_gpu_memory_gib"
                  label={t('job.minGpuMemory')}
                  extra={t('job.minGpuMemoryHelp')}
                  rules={[
                    {
                      type: 'integer',
                      ...minimumGpuMemoryRange,
                      message: intl.formatMessage(
                        { id: 'postTraining.job.minGpuMemoryRange' },
                        minimumGpuMemoryRange
                      )
                    }
                  ]}
                >
                  <InputNumber
                    placeholder={t('job.autoGpuEstimate')}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              )
            }
          ]}
        />
        {optionsRecipe && optionDefaults && (
          <TrainingOptionsFields
            key={optionsRecipe}
            recipe={optionsRecipe}
            open={optionsOpen}
            onOpenChange={setOptionsOpen}
            onReset={() =>
              form.setFieldValue(`${optionsRecipe}_options`, optionDefaults)
            }
          />
        )}
        {previewEnabled && isPreviewRecipe(recipeId) && (
          <TokenizerPreviewPanel
            key={JSON.stringify(previewInput)}
            input={previewInput}
            validate={validatePreview}
          />
        )}
        {error && <Alert type="error" showIcon message={error} />}
      </Form>
    </FormDrawer>
  );
}

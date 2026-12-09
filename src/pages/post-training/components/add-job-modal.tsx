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
import { useEffect, useRef, useState } from 'react';
import {
  datasetVersionList,
  datasetVersionPayload,
  initialJobVersion,
  latestReadyVersion,
  readyVersions,
  versionSplitRows
} from '../config/dataset-version';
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
import {
  advancedSections,
  copiedTrainingForm,
  copiedVllmRollout,
  defaultMaxSteps,
  defaultOomRetryLimit,
  defaultTrainingForm,
  gpuCountRange,
  oomRetryLimit,
  oomRetryLimitRange,
  optionFields,
  trainingPayload,
  type TrainingFormValues
} from '../config/training-options';
import type {
  DatasetVersion,
  TrainingDataset,
  TrainingJob,
  TrainingJobInput,
  TrainingRecipe
} from '../config/types';
import { createJob, fetchDatasetVersions } from '../services/requests';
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
  | 'dataset_version_id'
  | 'model_id'
  | 'model_source'
  | 'teacher_model_id'
  | 'teacher_model_source'
  | 'max_steps'
  | 'gpu_count'
  | 'training_options'
> &
  TrainingFormValues & {
    baseModel?: TrainingModelSelection;
    teacherModel?: TrainingModelSelection;
    /** Version number; mapped to `dataset_version_id` on submit. */
    dataset_version?: number;
  };

interface VersionOptions {
  datasetId?: number;
  list?: DatasetVersion[];
  latest?: DatasetVersion;
  loading: boolean;
  failed?: boolean;
  /** The copied job's version is no longer ready. */
  unavailable?: boolean;
}

const isAdvancedOption = (recipe: string | undefined, key: unknown) =>
  advancedSections.some((section) =>
    optionFields(recipe, section).some((field) => field.key === key)
  );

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
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [gpuOptionsOpen, setGpuOptionsOpen] = useState(
    sourceJob?.min_gpu_memory_gib != null ||
      (sourceJob?.gpu_count ?? 1) > 1 ||
      oomRetryLimit(sourceJob) !== defaultOomRetryLimit
  );
  const [versions, setVersions] = useState<VersionOptions>({
    loading: false
  });
  const versionSession = useRef(0);
  const { loading, guard, release, run } = useSubmitLock();
  const {
    data: trainingClusters,
    error: clusterError,
    run: retryClusters
  } = useRequest(fetchTrainingClusters);
  const clusterId = Form.useWatch('cluster_id', form);
  const minimumGpuMemory = Form.useWatch('min_gpu_memory_gib', form);
  const gpuCount = Form.useWatch('gpu_count', form);
  const selectedBaseModel = Form.useWatch('baseModel', form);
  const selectedDataset = Form.useWatch('dataset_id', form);
  const selectedMaxLength = Form.useWatch(
    ['training_options', 'max_length'],
    form
  );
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
  const previewInput =
    clusterOptions.length > 1 && selectedCluster === undefined
      ? undefined
      : buildTokenizerPreviewInput({
          recipe: recipeId,
          baseModel: selectedBaseModel,
          datasetId: selectedDataset,
          clusterId: selectedCluster,
          trainingOptions:
            selectedMaxLength == null
              ? undefined
              : { max_length: selectedMaxLength }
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
          ['training_options', 'max_length'] as const
        ],
        { recursive: true }
      );
      return true;
    } catch {
      return false;
    }
  };

  /** Loads a dataset's versions and selects the copied or latest ready one. */
  const loadVersions = async (id?: number, preferredId?: number | null) => {
    const session = ++versionSession.current;
    form.setFields([{ name: 'dataset_version', value: undefined, errors: [] }]);
    const dataset = datasets.find((item) => item.id === id);
    if (!dataset) {
      setVersions({ loading: false });
      return;
    }
    setVersions({ datasetId: dataset.id, loading: true });
    try {
      const list = datasetVersionList(
        await fetchDatasetVersions(dataset.id),
        dataset
      );
      if (versionSession.current !== session) return;
      const { version, unavailable } = initialJobVersion(
        list,
        dataset.latest_version_id,
        preferredId
      );
      setVersions({
        datasetId: dataset.id,
        list,
        latest: latestReadyVersion(list, dataset.latest_version_id),
        loading: false,
        unavailable
      });
      form.setFieldValue('dataset_version', version?.version);
    } catch {
      if (versionSession.current !== session) return;
      // The server picks the latest ready version when none is sent.
      setVersions({ datasetId: dataset.id, loading: false, failed: true });
    }
  };

  useEffect(() => {
    if (initialDataset !== undefined)
      void loadVersions(initialDataset, sourceJob?.dataset_version_id);
  }, []);

  const versionOptions = readyVersions(versions.list ?? []).map((version) => ({
    value: version.version,
    label: [
      intl.formatMessage(
        { id: 'postTraining.dataset.version.label' },
        { version: version.version }
      ),
      ...(version.version === versions.latest?.version
        ? [t('dataset.version.latest')]
        : []),
      intl.formatMessage(
        { id: 'postTraining.dataset.version.trainRows' },
        { count: versionSplitRows(version, 'rows') }
      ),
      ...(version.storage === 'inline'
        ? [t('dataset.version.storage.inline')]
        : [])
    ].join(' · ')
  }));

  const submit = (data: JobForm) =>
    run(async () => {
      setError('');
      try {
        const {
          min_gpu_memory_gib,
          baseModel,
          teacherModel,
          gpu_count,
          length_mode,
          max_steps,
          num_train_epochs,
          training_options,
          dataset_version,
          ...jobInput
        } = data;
        const version = versions.list?.find(
          (item) =>
            item.version === dataset_version &&
            versions.datasetId === jobInput.dataset_id
        );
        onCreated(
          await createJob({
            ...jobInput,
            ...modelSelectionPayload(data.recipe, { baseModel, teacherModel }),
            ...trainingPayload(data.recipe, {
              gpu_count,
              length_mode,
              max_steps,
              num_train_epochs,
              training_options
            }),
            name: data.name.trim(),
            ...datasetVersionPayload(version),
            ...(min_gpu_memory_gib == null ? {} : { min_gpu_memory_gib })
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
          min_gpu_memory_gib: sourceJob?.min_gpu_memory_gib ?? undefined,
          oom_retry_limit: oomRetryLimit(sourceJob),
          ...(sourceJob
            ? copiedTrainingForm(sourceJob, initialRecipe?.training_options)
            : defaultTrainingForm(
                initialRecipe?.id,
                initialRecipe?.training_options
              ))
        }}
        onFinish={submit}
        onFinishFailed={({ errorFields }) => {
          release();
          if (
            errorFields.some(({ name }) =>
              ['min_gpu_memory_gib', 'oom_retry_limit'].includes(
                name[0] as string
              )
            )
          ) {
            setGpuOptionsOpen(true);
          }
          if (
            errorFields.some(
              ({ name }) =>
                name[0] === 'training_options' &&
                isAdvancedOption(recipeId, name[1])
            )
          ) {
            setAdvancedOpen(true);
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
              setAdvancedOpen(false);
              form.setFields([
                { name: 'dataset_id', errors: [] },
                { name: 'baseModel', value: defaults.baseModel, errors: [] },
                {
                  name: 'teacherModel',
                  value: defaults.teacherModel,
                  errors: []
                },
                {
                  name: 'training_options',
                  value: defaultTrainingForm(
                    value,
                    nextRecipe?.training_options
                  ).training_options,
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
        {sourceJob && copiedVllmRollout(sourceJob) && (
          <Alert
            className="m-b-16"
            type="info"
            showIcon
            message={t('job.copyVllmReset')}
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
            onChange={(id: number) => void loadVersions(id)}
          />
        </Form.Item>
        {versions.datasetId !== undefined && (
          <Form.Item
            name="dataset_version"
            label={t('job.datasetVersion')}
            extra={
              versions.failed ? (
                <>
                  {t('job.datasetVersionFailed')}{' '}
                  <Button
                    type="link"
                    size="small"
                    style={{ paddingInline: 0 }}
                    onClick={() => void loadVersions(versions.datasetId)}
                  >
                    {intl.formatMessage({ id: 'common.button.retry' })}
                  </Button>
                </>
              ) : undefined
            }
            rules={[{ required: !versions.failed }]}
          >
            <BaseSelect
              loading={versions.loading}
              disabled={versions.loading || versions.failed}
              placeholder={
                versions.failed ? t('dataset.version.latest') : undefined
              }
              options={versionOptions}
            />
          </Form.Item>
        )}
        {versions.unavailable && (
          <Alert
            className="m-b-16"
            type="warning"
            showIcon
            message={t('job.copyVersionUnavailable')}
          />
        )}
        <Form.Item
          name="gpu_count"
          label={t('job.gpuCount')}
          extra={t('job.gpuCountHelp')}
          rules={[{ required: true, type: 'integer', ...gpuCountRange }]}
        >
          <InputNumber
            {...gpuCountRange}
            precision={0}
            onChange={(value) => {
              if ((value ?? 1) > 1) setGpuOptionsOpen(true);
            }}
          />
        </Form.Item>
        {gpuCount > 1 && minimumGpuMemory == null && (
          <Alert
            className="m-b-16"
            type="info"
            showIcon
            message={t('job.multiGpuMemoryHint')}
          />
        )}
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
                <>
                  <Form.Item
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
                  <Form.Item
                    className="m-b-0"
                    name="oom_retry_limit"
                    label={t('job.oomRetryLimit')}
                    tooltip={t('job.oomRetryLimitHelp')}
                    rules={[
                      {
                        required: true,
                        type: 'integer',
                        ...oomRetryLimitRange,
                        message: intl.formatMessage(
                          { id: 'postTraining.job.oomRetryLimitRange' },
                          oomRetryLimitRange
                        )
                      }
                    ]}
                  >
                    <InputNumber
                      {...oomRetryLimitRange}
                      precision={0}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </>
              )
            }
          ]}
        />
        <TrainingOptionsFields
          key={recipeId}
          recipe={recipeId}
          serverDefaults={recipe?.training_options}
          advancedOpen={advancedOpen}
          onAdvancedOpenChange={setAdvancedOpen}
          onReset={() =>
            form.setFieldsValue({
              length_mode: 'steps',
              max_steps: defaultMaxSteps,
              num_train_epochs: undefined,
              training_options: defaultTrainingForm(
                recipeId,
                recipe?.training_options
              ).training_options
            })
          }
        />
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

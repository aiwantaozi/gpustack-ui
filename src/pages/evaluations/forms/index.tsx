import { modelCategoriesMap } from '@/pages/llmodels/config/categories';
import { formErrorMessage } from '@/pages/post-training/components/form-error';
import {
  fetchCandidate,
  fetchDatasets
} from '@/pages/post-training/services/requests';
import { BaseSelect, useAppUtils, useSubmitLock } from '@gpustack/core-ui';
import { Link, useIntl, useNavigate } from '@umijs/max';
import { useRequest, useUnmountedRef } from 'ahooks';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Collapse,
  Descriptions,
  Flex,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Typography
} from 'antd';
import { useEffect, useState } from 'react';
import { evaluationPath, evaluationsPath, scorerTypes } from '../config';
import { buildEvaluationInput, estimateBenchmarkCases } from '../config/run';
import type { EvaluationMode, FormData, ListItem } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';
import {
  createEvaluationTask,
  fetchBenchmarkCatalog,
  fetchDeployments
} from '../services/requests';
import BenchmarkPicker from './benchmark-picker';
import JudgeField from './judge-field';

interface Props {
  jobId?: number;
  datasetId?: number;
  source?: ListItem;
}

export default function EvaluationForm({ jobId, datasetId, source }: Props) {
  const intl = useIntl();
  const t = useEvaluationText();
  const { getRuleMessage } = useAppUtils();
  const navigate = useNavigate();
  const [form] = Form.useForm<FormData>();
  const [error, setError] = useState('');
  const [judgeOpened, setJudgeOpened] = useState(false);
  const unmounted = useUnmountedRef();
  const { loading, guard, release, run } = useSubmitLock();

  const datasets = useRequest(fetchDatasets, {
    manual: true,
    onSuccess: (items) => {
      if (
        !form.isFieldTouched('dataset_id') &&
        items.some(
          (item) => item.id === datasetId && item.evaluation_row_count > 0
        )
      )
        form.setFieldValue('dataset_id', datasetId);
    }
  });
  const catalog = useRequest(fetchBenchmarkCatalog, { manual: true });
  const deployments = useRequest(
    async (signal: AbortSignal) => {
      const [models, candidate] = await Promise.all([
        fetchDeployments(signal),
        jobId
          ? fetchCandidate(jobId, signal).catch(() => null)
          : Promise.resolve(null)
      ]);
      return {
        models: models.filter(
          ({ categories }) =>
            !categories?.length || categories.includes(modelCategoriesMap.llm)
        ),
        candidate
      };
    },
    {
      manual: true,
      onSuccess: ({ models, candidate }) => {
        if (
          !candidate ||
          form.isFieldTouched('model_id') ||
          !models.some((model) => model.id === candidate.model_id)
        )
          return;
        form.setFieldValue('model_id', candidate.model_id);
        if (
          !form.isFieldTouched('baseline_model_id') &&
          models.some((model) => model.id === candidate.baseline_model_id)
        )
          form.setFieldValue('baseline_model_id', candidate.baseline_model_id);
      }
    }
  );
  const shouldLoadDeployments = !source || judgeOpened;
  useEffect(() => {
    const request = new AbortController();
    if (shouldLoadDeployments) deployments.run(request.signal);
    if (!source) datasets.run(request.signal);
    return () => request.abort();
  }, [shouldLoadDeployments, source]);

  const mode = Form.useWatch('mode', form) ?? 'custom';
  const modelId = Form.useWatch('model_id', form) ?? source?.model_id;
  const comparatorId =
    Form.useWatch('baseline_model_id', form) ??
    source?.baseline_model_id ??
    undefined;
  const benchmarkIds =
    Form.useWatch('benchmark_ids', { form, preserve: true }) ?? [];
  const percent = Form.useWatch('sample_percent', { form, preserve: true });
  const selectedDataset = Form.useWatch('dataset_id', { form, preserve: true });
  const scorers = Form.useWatch('scorers', { form, preserve: true }) ?? [];
  const judge = Form.useWatch('judge', { form, preserve: true });
  const models = deployments.data?.models ?? [];
  const eligibleDatasets = datasets.data?.filter(
    (item) => item.evaluation_row_count > 0
  );
  const baseline = mode === 'baseline';
  const caseCount =
    source?.case_count ??
    (baseline
      ? estimateBenchmarkCases(catalog.data ?? [], benchmarkIds, percent ?? 100)
      : (eligibleDatasets?.find((dataset) => dataset.id === selectedDataset)
          ?.evaluation_row_count ?? 0));
  const targetResponses = modelId ? caseCount * (comparatorId ? 2 : 1) : 0;
  const outputCoverage = source?.summary?.models;
  const availableResponses =
    outputCoverage?.length &&
    outputCoverage.every((model) => model.available_outputs != null)
      ? outputCoverage.reduce(
          (total, model) => total + (model.available_outputs ?? 0),
          0
        )
      : targetResponses;
  const candidateUnavailable =
    jobId &&
    deployments.data &&
    !models.some(({ id }) => id === deployments.data?.candidate?.model_id);

  const loadMode = (next: EvaluationMode) => {
    setError('');
    if (next === 'baseline' && !catalog.data && !catalog.loading) catalog.run();
    if (next === 'custom' && !datasets.data && !datasets.loading)
      datasets.run();
  };
  const submit = (values: FormData) =>
    run(async () => {
      setError('');
      try {
        const task = await createEvaluationTask(
          buildEvaluationInput(values, source?.id)
        );
        if (!unmounted.current) navigate(evaluationPath(task.id));
      } catch (reason) {
        if (!unmounted.current)
          setError(formErrorMessage(reason, t('createFailed')));
      }
    });

  const loadError = (key: string, retry: () => void) => (
    <Alert
      type="error"
      showIcon
      message={t(key)}
      action={
        <Button size="small" onClick={retry}>
          {t('retry')}
        </Button>
      }
    />
  );
  const modelOptions = models.map(({ id, name }) => ({
    label: name,
    value: id
  }));
  const numberRange = (min: number, max: number, integer = true) => ({
    type: integer ? ('integer' as const) : ('number' as const),
    min,
    max,
    message: t(integer ? 'integerRange' : 'numberRange', { min, max })
  });

  return (
    <Form<FormData>
      form={form}
      layout="vertical"
      initialValues={{
        mode: 'custom',
        sample_percent: 100,
        seed: 0,
        ...(source
          ? {
              name: `${t('reuse.action')} · ${source.name}`.slice(0, 120),
              scorers: source.scorers ?? [],
              judge: source.judge ?? undefined
            }
          : { scorers: ['text'] })
      }}
      scrollToFirstError
      onFinish={submit}
      onFinishFailed={release}
      disabled={loading}
    >
      <Flex vertical gap="middle">
        <Row gutter={[16, 16]} align="top">
          <Col xs={24} lg={16} xl={17}>
            <Flex vertical gap="middle">
              <Card title={t('taskInformation')}>
                <Form.Item
                  name="name"
                  label={t('name')}
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: getRuleMessage('input', 'evaluations.name')
                    }
                  ]}
                >
                  <Input maxLength={120} />
                </Form.Item>
                {source ? (
                  <Alert type="info" showIcon message={t('reuse.help')} />
                ) : (
                  <Form.Item
                    name="mode"
                    label={t('mode')}
                    extra={t(baseline ? 'baselineHelp' : 'customHelp')}
                  >
                    <Radio.Group
                      options={[
                        { label: t('custom'), value: 'custom' },
                        { label: t('baseline'), value: 'baseline' }
                      ]}
                      onChange={({ target }) => loadMode(target.value)}
                    />
                  </Form.Item>
                )}
              </Card>
              {source ? (
                <Card>
                  <Descriptions
                    size="small"
                    column={1}
                    items={[
                      {
                        key: 'source',
                        label: t('reuse.source'),
                        children: (
                          <Link to={evaluationPath(source.id)}>
                            {source.name}
                          </Link>
                        )
                      },
                      {
                        key: 'target',
                        label: t('target'),
                        children: source.model_name ?? `#${source.model_id}`
                      },
                      ...(comparatorId
                        ? [
                            {
                              key: 'comparator',
                              label: t('comparatorTitle'),
                              children:
                                source.baseline_model_name ?? `#${comparatorId}`
                            }
                          ]
                        : [])
                    ]}
                  />
                </Card>
              ) : (
                <Card title={t('modelsAndInference')}>
                  {deployments.error &&
                    loadError('loadDeploymentsFailed', deployments.refresh)}
                  {candidateUnavailable && (
                    <Alert
                      type="info"
                      showIcon
                      message={t('candidateUnavailable')}
                      action={
                        <Link
                          to={`/models/post-training/${jobId}?tab=candidate`}
                        >
                          {t('openCandidate')}
                        </Link>
                      }
                    />
                  )}
                  {!deployments.loading &&
                    !deployments.error &&
                    models.length === 0 && (
                      <Alert
                        type="info"
                        showIcon
                        message={t('noDeployments')}
                        action={
                          <Link to="/models/deployments">
                            {t('openDeployments')}
                          </Link>
                        }
                      />
                    )}
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="model_id"
                        label={t('target')}
                        rules={[
                          {
                            required: true,
                            message: getRuleMessage(
                              'select',
                              'evaluations.target'
                            )
                          }
                        ]}
                      >
                        <BaseSelect
                          showSearch={{ optionFilterProp: 'label' }}
                          placeholder={t('selectDeployment')}
                          loading={deployments.loading}
                          options={modelOptions}
                          onChange={(value) => {
                            if (
                              value === form.getFieldValue('baseline_model_id')
                            )
                              form.setFieldValue(
                                'baseline_model_id',
                                undefined
                              );
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="baseline_model_id"
                        label={t('comparator')}
                      >
                        <BaseSelect
                          showSearch={{ optionFilterProp: 'label' }}
                          placeholder={t('selectDeployment')}
                          allowClear
                          loading={deployments.loading}
                          options={modelOptions.filter(
                            (model) => model.value !== modelId
                          )}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item name="system_prompt" label={t('systemPrompt')}>
                    <Input.TextArea
                      rows={2}
                      maxLength={16384}
                      placeholder={t('systemPromptPlaceholder')}
                    />
                  </Form.Item>
                  <Collapse
                    items={[
                      {
                        key: 'inference',
                        label: t('advancedInference'),
                        children: (
                          <Row gutter={16}>
                            <Col xs={24} sm={8}>
                              <Form.Item
                                name="concurrency"
                                label={t('concurrency')}
                                rules={[numberRange(1, 16)]}
                              >
                                <InputNumber
                                  min={1}
                                  max={16}
                                  step={1}
                                  placeholder="4"
                                  style={{ width: '100%' }}
                                />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                              <Form.Item
                                name="temperature"
                                label={t('temperature')}
                                rules={[numberRange(0, 2, false)]}
                              >
                                <InputNumber
                                  min={0}
                                  max={2}
                                  step={0.1}
                                  placeholder="0"
                                  style={{ width: '100%' }}
                                />
                              </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                              <Form.Item
                                name="max_tokens"
                                label={t('maxTokens')}
                                rules={[numberRange(1, 8192)]}
                              >
                                <InputNumber
                                  min={1}
                                  max={8192}
                                  step={1}
                                  placeholder="1024"
                                  style={{ width: '100%' }}
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        )
                      }
                    ]}
                  />
                </Card>
              )}
              {baseline ? (
                <Card title={t('benchmarkCatalog')}>
                  <Form.Item
                    name="benchmark_ids"
                    rules={[
                      {
                        type: 'array',
                        min: 1,
                        required: true,
                        message: t('requireBenchmarks')
                      }
                    ]}
                  >
                    <BenchmarkPicker
                      benchmarks={catalog.data}
                      loading={catalog.loading}
                      failed={!!catalog.error}
                      onRetry={() => catalog.run()}
                    />
                  </Form.Item>
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="sample_percent"
                        label={t('samplePercent')}
                        rules={[{ ...numberRange(1, 100), required: true }]}
                      >
                        <InputNumber
                          min={1}
                          max={100}
                          step={1}
                          style={{ width: '100%' }}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="seed"
                        label={t('seed')}
                        rules={[
                          { ...numberRange(0, 2147483647), required: true }
                        ]}
                      >
                        <InputNumber
                          min={0}
                          max={2147483647}
                          step={1}
                          style={{ width: '100%' }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>
              ) : (
                <>
                  {!source && (
                    <Card title={t('datasetSource')}>
                      {datasets.error &&
                        loadError('loadDatasetsFailed', datasets.run)}
                      {eligibleDatasets?.length === 0 && (
                        <Alert
                          type="info"
                          showIcon
                          message={t('noDatasets')}
                          action={
                            <Link to="/models/datasets">
                              {t('openDatasets')}
                            </Link>
                          }
                        />
                      )}
                      <Form.Item
                        name="dataset_id"
                        label={t('dataset')}
                        extra={t('datasetHelp')}
                        rules={[
                          {
                            required: true,
                            message: getRuleMessage(
                              'select',
                              'evaluations.dataset'
                            )
                          }
                        ]}
                      >
                        <BaseSelect
                          showSearch={{ optionFilterProp: 'label' }}
                          placeholder={t('selectDataset')}
                          allowClear
                          loading={datasets.loading}
                          options={eligibleDatasets?.map((item) => ({
                            label: `${item.name} · ${t('caseCount', { count: item.evaluation_row_count })}`,
                            value: item.id
                          }))}
                        />
                      </Form.Item>
                    </Card>
                  )}
                  <Card title={t('scoring')}>
                    <Form.Item
                      name="scorers"
                      label={t('ruleScorers')}
                      extra={t('scorersHelp')}
                      dependencies={['judge']}
                      rules={[
                        ({ getFieldValue }) => ({
                          validator: async (
                            _,
                            selected?: FormData['scorers']
                          ) => {
                            if (!selected?.length && !getFieldValue('judge'))
                              throw new Error(t('requireScoring'));
                          }
                        })
                      ]}
                    >
                      <Checkbox.Group
                        options={scorerTypes.map((scorer) => ({
                          value: scorer,
                          label: t(`score.${scorer}`)
                        }))}
                      />
                    </Form.Item>
                    <Form.Item
                      name="judge"
                      label={t('judgeTitle')}
                      dependencies={['model_id', 'baseline_model_id']}
                      rules={[
                        ({ getFieldValue }) => ({
                          validator: async (_, config?: FormData['judge']) => {
                            if (
                              config &&
                              [
                                source?.model_id ?? getFieldValue('model_id'),
                                source?.baseline_model_id ??
                                  getFieldValue('baseline_model_id')
                              ].includes(config.model_id)
                            )
                              throw new Error(t('judgeDeploymentUnavailable'));
                          }
                        })
                      ]}
                    >
                      <JudgeField
                        options={modelOptions}
                        excludedIds={[modelId, comparatorId]}
                        loading={deployments.loading || !shouldLoadDeployments}
                        onOpen={() => setJudgeOpened(true)}
                      />
                    </Form.Item>
                    {source &&
                      deployments.error &&
                      loadError('loadDeploymentsFailed', deployments.refresh)}
                  </Card>
                </>
              )}
            </Flex>
          </Col>
          <Col xs={24} lg={8} xl={7}>
            <Card title={t('runtimeEstimate')}>
              <Descriptions
                size="small"
                column={1}
                aria-live="polite"
                items={[
                  {
                    key: 'cases',
                    label: t('estimatedCases'),
                    children: intl.formatNumber(caseCount)
                  },
                  {
                    key: 'requests',
                    label: t(
                      source ? 'reuse.generationCalls' : 'inferenceRequests'
                    ),
                    children: intl.formatNumber(source ? 0 : targetResponses)
                  },
                  ...(!baseline
                    ? [
                        {
                          key: 'scoring',
                          label: t('ruleChecks'),
                          children: intl.formatNumber(
                            availableResponses * scorers.length
                          )
                        }
                      ]
                    : []),
                  ...(judge && !baseline
                    ? [
                        {
                          key: 'judge',
                          label: t('judgeRequests'),
                          children: intl.formatNumber(availableResponses)
                        }
                      ]
                    : [])
                ]}
              />
              {baseline && (
                <Typography.Text type="secondary">
                  {t('samplingHelp')}
                </Typography.Text>
              )}
            </Card>
          </Col>
        </Row>
        {error && <Alert type="error" showIcon message={error} />}
        <Flex justify="end" gap="small" wrap>
          <Button
            disabled={loading}
            onClick={() =>
              navigate(source ? evaluationPath(source.id) : evaluationsPath)
            }
          >
            {intl.formatMessage({ id: 'common.button.cancel' })}
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            onClick={(event) => {
              event.preventDefault();
              guard(form.submit);
            }}
          >
            {t(source ? 'reuse.action' : 'create')}
          </Button>
        </Flex>
      </Flex>
    </Form>
  );
}

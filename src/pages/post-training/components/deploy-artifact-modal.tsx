import { modelNameReg } from '@/config';
import { deploymentPath } from '@/pages/evaluations/config';
import {
  FormDrawer,
  ModalFooter,
  useAppUtils,
  useSubmitLock
} from '@gpustack/core-ui';
import { Link, useIntl } from '@umijs/max';
import { useRequest } from 'ahooks';
import {
  Alert,
  Button,
  Descriptions,
  Flex,
  Form,
  Input,
  InputNumber,
  Skeleton,
  Typography
} from 'antd';
import { useState } from 'react';
import type {
  TrainingDeployment,
  TrainingDeploymentInput
} from '../config/types';
import {
  createTrainingDeployment,
  fetchTrainingDeploymentReadiness
} from '../services/requests';
import { formErrorMessage } from './form-error';

const memoryRange = { min: 0.05, max: 0.95 };

export default function DeployArtifactModal({
  jobId,
  onClose
}: {
  jobId: number;
  onClose: () => void;
}) {
  const intl = useIntl();
  const label = (id: string) => intl.formatMessage({ id });
  const t = (id: string) => label(`postTraining.deployment.${id}`);
  const { getRuleMessage } = useAppUtils();
  const [form] = Form.useForm<TrainingDeploymentInput>();
  const [created, setCreated] = useState<TrainingDeployment>();
  const [submitError, setSubmitError] = useState('');
  const { loading, guard, run } = useSubmitLock();
  const readiness = useRequest(() => fetchTrainingDeploymentReadiness(jobId), {
    onSuccess: (data) => form.setFieldValue('name', data.default_name)
  });
  const spec = readiness.data;
  const canDeploy = !readiness.loading && !readiness.error && spec?.deployable;
  const readinessError = readiness.error
    ? formErrorMessage(readiness.error, t('checkFailed'))
    : spec && !spec.deployable
      ? spec.reason || t('unavailable')
      : '';

  const close = () => {
    if (!loading) onClose();
  };

  const submit = (data: TrainingDeploymentInput) => {
    if (!canDeploy || created) return;
    guard(() => {
      void run(async () => {
        setSubmitError('');
        try {
          setCreated(await createTrainingDeployment(jobId, data));
        } catch (error) {
          setSubmitError(formErrorMessage(error, t('createFailed')));
        }
      });
    });
  };

  return (
    <FormDrawer
      open
      dismissible
      title={t('action')}
      width={520}
      onCancel={close}
      footer={
        created ? (
          <ModalFooter
            showCancelBtn={false}
            okText={label('common.button.done')}
            onOk={close}
          />
        ) : (
          <ModalFooter
            onCancel={close}
            onOk={() => form.submit()}
            okBtnProps={{ disabled: !canDeploy }}
            loading={loading}
            okText={label('models.button.deploy')}
          />
        )
      }
    >
      <Form
        form={form}
        layout="vertical"
        disabled={!canDeploy || loading || !!created}
        onFinish={submit}
        onValuesChange={() => setSubmitError('')}
      >
        {created ? (
          <Alert
            type="success"
            showIcon
            title={t('created')}
            description={
              <Flex vertical gap="small">
                <Link to={deploymentPath(created.model_id)}>
                  {created.model_name}
                </Link>
                {created.route_name ? (
                  <Descriptions
                    size="small"
                    column={1}
                    items={[
                      {
                        key: 'route',
                        label: t('route'),
                        children: (
                          <Typography.Text code copyable>
                            {created.route_name}
                          </Typography.Text>
                        )
                      }
                    ]}
                  />
                ) : (
                  <Typography.Text type="secondary">
                    {t('routeUnavailable')}
                  </Typography.Text>
                )}
              </Flex>
            }
          />
        ) : (
          <>
            {readiness.loading && <Skeleton active paragraph={{ rows: 3 }} />}
            {!readiness.loading && readinessError && (
              <Alert
                className="m-b-16"
                type="error"
                showIcon
                title={readinessError}
                action={
                  <Button
                    size="small"
                    disabled={false}
                    onClick={() => readiness.run()}
                  >
                    {label('common.button.retry')}
                  </Button>
                }
              />
            )}
            {spec && !readiness.loading && (
              <>
                <Descriptions
                  column={1}
                  size="small"
                  className="m-b-16"
                  items={[
                    {
                      key: 'base',
                      label: label('postTraining.job.model'),
                      children: (
                        <Typography.Text style={{ overflowWrap: 'anywhere' }}>
                          {spec.base_model}
                        </Typography.Text>
                      )
                    },
                    {
                      key: 'cluster',
                      label: label('modelMonitoring.cluster'),
                      children:
                        spec.cluster_name ??
                        (spec.cluster_id === null
                          ? '—'
                          : intl.formatMessage(
                              { id: 'modelMonitoring.clusterFallback' },
                              { id: spec.cluster_id }
                            ))
                    },
                    {
                      key: 'backend',
                      label: label('models.form.backend'),
                      children: spec.backend
                    }
                  ]}
                />
                <Form.Item
                  name="name"
                  label={label('common.table.name')}
                  validateFirst
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: getRuleMessage('input', 'common.table.name')
                    },
                    {
                      transform: (value: string) => value.trim(),
                      pattern: new RegExp(modelNameReg.source),
                      message: label('models.form.rules.nameWithRoute')
                    },
                    {
                      transform: (value: string) => value.trim(),
                      pattern: /^[A-Za-z]/,
                      message: label('models.form.rules.nameWithRoute')
                    }
                  ]}
                >
                  <Input maxLength={63} />
                </Form.Item>
                <Form.Item
                  name="backend_version"
                  label={label('models.form.backendVersion')}
                >
                  <Input placeholder={label('common.options.auto')} />
                </Form.Item>
                <Form.Item
                  name="gpu_memory_utilization"
                  label={t('memory')}
                  rules={[
                    {
                      type: 'number',
                      ...memoryRange,
                      message: t('memoryRange')
                    }
                  ]}
                >
                  <InputNumber
                    {...memoryRange}
                    step={0.05}
                    placeholder={label('common.options.auto')}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </>
            )}
            {submitError && <Alert type="error" showIcon title={submitError} />}
          </>
        )}
      </Form>
    </FormDrawer>
  );
}

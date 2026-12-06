import { PageAction } from '@/config';
import { deploymentPath } from '@/pages/evaluations/config';
import { formErrorMessage } from '@/pages/post-training/components/form-error';
import {
  createTrainingDeployment,
  fetchTrainingDeploymentReadiness
} from '@/pages/post-training/services/requests';
import { FormDrawer, ModalFooter } from '@gpustack/core-ui';
import { useIntl, useNavigate } from '@umijs/max';
import { useRequest } from 'ahooks';
import { Alert, Button, Skeleton, message } from 'antd';
import { useState } from 'react';
import { modelSourceMap } from '../../config';
import { modalConfig } from '../../config/button-actions';
import { trainingArtifactRouteGate } from '../../config/training-artifact';
import type { ClusterOption, FormData } from '../../config/types';
import DeployModal from './deploy-modal';

export default function TrainingArtifactDeployment({
  jobId,
  clusterList,
  onClose
}: {
  jobId: number;
  clusterList: ClusterOption[];
  onClose: () => void;
}) {
  const intl = useIntl();
  const navigate = useNavigate();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.deployment.${key}` });
  const title = intl.formatMessage({ id: 'models.button.deploy' });
  const { data, loading, error, refresh } = useRequest(() =>
    fetchTrainingDeploymentReadiness(jobId)
  );
  const [submitError, setSubmitError] = useState('');
  const localFile = modalConfig[modelSourceMap.local_path_value];

  if (loading || error || !data?.deployable || data.cluster_id === null) {
    const reason = error
      ? formErrorMessage(error, t('checkFailed'))
      : data?.reason;
    return (
      <FormDrawer
        open
        dismissible
        title={title}
        width={localFile.width}
        onCancel={onClose}
        footer={<ModalFooter showOkBtn={false} onCancel={onClose} />}
      >
        {loading ? (
          <Skeleton active />
        ) : (
          <Alert
            type="error"
            showIcon
            title={reason || t('unavailable')}
            action={
              <Button size="small" onClick={refresh}>
                {intl.formatMessage({ id: 'common.button.retry' })}
              </Button>
            }
          />
        )}
      </FormDrawer>
    );
  }

  const routeGate = trainingArtifactRouteGate(data);
  const routeDisabledReason = routeGate.allowed
    ? undefined
    : [t('routeGateRequired'), routeGate.reason].filter(Boolean).join(' ');

  const onSubmit = async (values: FormData) => {
    setSubmitError('');
    try {
      const created = await createTrainingDeployment(jobId, data.attempt, {
        ...values,
        worker_selector: { ...values.worker_selector, ...data.worker_selector }
      });
      void message.success(t('created'));
      navigate(deploymentPath(created.model_id), { replace: true });
    } catch (failure) {
      setSubmitError(formErrorMessage(failure, t('createFailed')));
    }
  };

  return (
    <DeployModal
      open
      action={PageAction.CREATE}
      clusterList={clusterList}
      title={title}
      source={localFile.source}
      width={localFile.width}
      initialValues={{
        name: data.default_name,
        source: localFile.source,
        local_path: data.base_model,
        cluster_id: data.cluster_id,
        backend: data.backend,
        backend_parameters: ['--load-format=safetensors'],
        worker_selector: data.worker_selector,
        distributed_inference_across_workers: false,
        // Isolated by default; a route needs an explicit opt-in after the gate.
        enable_model_route: false
      }}
      trainingArtifact={{
        workerSelector: data.worker_selector,
        routeDisabledReason,
        notice: (
          <>
            <Alert
              className="m-b-16"
              type="info"
              showIcon
              title={t('managedAdapter')}
            />
            {submitError && (
              <Alert
                className="m-b-16"
                type="error"
                showIcon
                title={submitError}
              />
            )}
          </>
        )
      }}
      onCancel={onClose}
      onOk={onSubmit}
    />
  );
}

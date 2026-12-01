import { queryModelDetail } from '@/pages/llmodels/apis';
import type { ListItem } from '@/pages/llmodels/config/types';
import { queryModelRoutes, queryRouteTargets } from '@/pages/model-routes/apis';
import type { RouteItem, RouteTarget } from '@/pages/model-routes/config/types';
import { BaseSelect } from '@gpustack/core-ui';
import { Link, useIntl } from '@umijs/max';
import { useUnmountedRef } from 'ahooks';
import { Alert, Button, Flex, Form, Spin, Typography } from 'antd';
import { useRef, useState } from 'react';
import type { CandidateBinding } from '../config/types';

interface Props {
  baseModelId: string;
  clusterId?: number | null;
  onBind: (data: CandidateBinding) => Promise<void>;
  pending: boolean;
  disabled: boolean;
}

interface Selection {
  routeId: number;
  target?: RouteTarget;
  model?: ListItem;
  loading?: boolean;
  problem?: 'unsupportedRoute' | 'routeLoadFailed' | 'incompatibleBaseline';
}

export default function CandidateRoutePicker({
  baseModelId,
  clusterId,
  onBind,
  pending,
  disabled
}: Props) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.candidate.${id}` });
  const retryText = intl.formatMessage({ id: 'common.button.retry' });
  const unmounted = useUnmountedRef();
  const [routes, setRoutes] = useState<RouteItem[]>();
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const loadingRoutes = useRef(false);
  const activeSelection = useRef<symbol>();
  const [selection, setSelection] = useState<Selection>();

  const loadRoutes = async () => {
    if (loadingRoutes.current) return;
    loadingRoutes.current = true;
    setLoading(true);
    setLoadFailed(false);
    try {
      const result: Global.PageResponse<RouteItem> = await queryModelRoutes({
        page: -1
      });
      if (!unmounted.current)
        setRoutes(result.items.filter((route) => route.targets === 1));
    } catch {
      if (!unmounted.current) setLoadFailed(true);
    } finally {
      loadingRoutes.current = false;
      if (!unmounted.current) setLoading(false);
    }
  };

  const selectRoute = async (routeId?: number) => {
    const attempt = Symbol();
    activeSelection.current = attempt;
    if (routeId == null) {
      setSelection(undefined);
      return;
    }
    const isCurrent = () =>
      !unmounted.current && activeSelection.current === attempt;
    setSelection({ routeId, loading: true });
    try {
      const { items } = await queryRouteTargets({ id: routeId });
      if (!isCurrent()) return;
      const [target] = items;
      if (
        items.length !== 1 ||
        !target.model_id ||
        target.provider_id ||
        target.overridden_model_name ||
        target.fallback_status_codes?.length
      ) {
        setSelection({ routeId, problem: 'unsupportedRoute' });
        return;
      }
      const model: ListItem & { image_name?: string | null } =
        await queryModelDetail(target.model_id, {
          skipErrorHandler: true
        });
      if (!isCurrent()) return;
      if (
        (clusterId != null && clusterId !== model.cluster_id) ||
        (model.backend
          ? model.backend !== 'vLLM'
          : model.local_path?.endsWith('.gguf')) ||
        model.source !== 'local_path' ||
        model.local_path !== baseModelId ||
        model.replicas > 1 ||
        model.roles?.length ||
        model.disaggregation ||
        model.lora_list?.length ||
        model.image_name ||
        model.run_command
      ) {
        setSelection({ routeId, model, problem: 'incompatibleBaseline' });
        return;
      }
      setSelection({ routeId, target, model });
    } catch {
      if (isCurrent()) {
        setSelection({ routeId, problem: 'routeLoadFailed' });
      }
    }
  };

  return (
    <Flex vertical gap="middle">
      <Typography.Text type="secondary">{t('routeHelp')}</Typography.Text>
      <Form layout="vertical">
        <Form.Item label={t('testingRoute')} htmlFor="candidate-route">
          <BaseSelect
            id="candidate-route"
            value={selection?.routeId}
            placeholder={t('selectRoute')}
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            options={routes?.map(({ id, name }) => ({
              value: id,
              label: name
            }))}
            loading={loading}
            disabled={disabled}
            notFoundContent={
              loading ? (
                <Spin size="small" />
              ) : (
                t(loadFailed ? 'routeLoadFailed' : 'noRoutes')
              )
            }
            onOpenChange={(open) => {
              if (open) void loadRoutes();
            }}
            onChange={(routeId) => void selectRoute(routeId)}
          />
        </Form.Item>
      </Form>
      {loadFailed && (
        <Alert
          type="error"
          showIcon
          message={t('routeLoadFailed')}
          action={
            <Button size="small" onClick={() => void loadRoutes()}>
              {retryText}
            </Button>
          }
        />
      )}
      {!loading && !loadFailed && routes?.length === 0 && (
        <Alert
          type="info"
          showIcon
          message={t('noRoutes')}
          action={<Link to="/models/routes">{t('openRoutes')}</Link>}
        />
      )}
      {selection?.loading && (
        <Flex gap="small" align="center" role="status">
          <Spin size="small" />
          <Typography.Text type="secondary">
            {t('checkingRoute')}
          </Typography.Text>
        </Flex>
      )}
      {selection?.problem && (
        <Alert
          type="warning"
          showIcon
          message={t(selection.problem)}
          action={
            selection.problem === 'routeLoadFailed' && (
              <Button
                size="small"
                onClick={() => void selectRoute(selection.routeId)}
              >
                {retryText}
              </Button>
            )
          }
        />
      )}
      {selection?.model && (
        <Typography.Text>
          {t('baselineDeployment')}{' '}
          <Link to={`/models/deployments/detail?id=${selection.model.id}`}>
            {selection.model.name}
          </Link>
        </Typography.Text>
      )}
      <Flex>
        <Button
          type="primary"
          loading={pending}
          disabled={!selection?.target || disabled || loadFailed}
          onClick={() => {
            const target = selection?.target;
            if (target)
              void onBind({
                baseline_model_id: target.model_id,
                route_target_id: target.id
              });
          }}
        >
          {t('bind')}
        </Button>
      </Flex>
    </Flex>
  );
}

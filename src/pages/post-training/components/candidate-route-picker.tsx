import { queryModelRoutes, queryRouteTargets } from '@/pages/model-routes/apis';
import type { RouteItem, RouteTarget } from '@/pages/model-routes/config/types';
import { useIntl } from '@umijs/max';
import { useUnmountedRef } from 'ahooks';
import { Alert, Button, Flex, Form, Select, Typography } from 'antd';
import { useRef, useState } from 'react';
import type { CandidateBinding } from '../config/types';

interface Props {
  onBind: (data: CandidateBinding) => Promise<void>;
  pending: boolean;
  disabled: boolean;
}

export default function CandidateRoutePicker({
  onBind,
  pending,
  disabled
}: Props) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.candidate.${id}` });
  const unmounted = useUnmountedRef();
  const [routes, setRoutes] = useState<RouteItem[]>();
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const loadingRoutes = useRef(false);
  const activeRoute = useRef<number>();
  const [selection, setSelection] = useState<{
    routeId: number;
    target?: RouteTarget;
    problem?: string;
  }>();

  const loadRoutes = async () => {
    if (routes || loadingRoutes.current) return;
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

  const selectRoute = async (routeId: number) => {
    activeRoute.current = routeId;
    setSelection({ routeId });
    try {
      const { items } = await queryRouteTargets({ id: routeId });
      if (unmounted.current || activeRoute.current !== routeId) return;
      const [target] = items;
      if (
        items.length !== 1 ||
        !target.model_id ||
        target.provider_id ||
        target.overridden_model_name ||
        target.fallback_status_codes?.length
      ) {
        setSelection({ routeId, problem: t('unsupportedRoute') });
        return;
      }
      setSelection({ routeId, target });
    } catch {
      if (!unmounted.current && activeRoute.current === routeId) {
        setSelection({ routeId, problem: t('routeLoadFailed') });
      }
    }
  };

  return (
    <Flex vertical gap="small">
      <Typography.Text type="secondary">{t('routeHelp')}</Typography.Text>
      <Form layout="vertical">
        <Form.Item label={t('testingRoute')} htmlFor="candidate-route">
          <Select
            id="candidate-route"
            value={selection?.routeId}
            placeholder={t('selectRoute')}
            showSearch={{ optionFilterProp: 'label' }}
            options={routes?.map(({ id, name }) => ({
              value: id,
              label: `${name} (#${id})`
            }))}
            loading={loading}
            disabled={disabled}
            onOpenChange={(open) => {
              if (open) void loadRoutes();
            }}
            onChange={(routeId) => void selectRoute(routeId)}
          />
        </Form.Item>
      </Form>
      {loadFailed && (
        <Alert type="error" showIcon message={t('routeLoadFailed')} />
      )}
      {selection?.problem && (
        <Alert type="warning" showIcon message={selection.problem} />
      )}
      {selection?.target && (
        <Typography.Text>
          {intl.formatMessage(
            { id: 'postTraining.candidate.baselineTarget' },
            { target: selection.target.name, id: selection.target.model_id }
          )}
        </Typography.Text>
      )}
      <Flex>
        <Button
          type="primary"
          loading={pending}
          disabled={!selection?.target || disabled}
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

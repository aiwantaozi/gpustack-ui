import { useIntl } from '@umijs/max';
import { Flex, Typography } from 'antd';
import type { CSSProperties, ReactNode } from 'react';
import type { PDPlanSummary } from '../../config/types';

const pillStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0 8px',
  height: 22,
  fontSize: 12,
  lineHeight: '20px',
  borderRadius: 'var(--ant-border-radius-sm)',
  border: '1px solid var(--ant-color-border-secondary)',
  background: 'var(--ant-color-fill-quaternary)',
  color: 'var(--ant-color-text-secondary)',
  whiteSpace: 'nowrap'
};

const accentPillStyle: CSSProperties = {
  ...pillStyle,
  fontWeight: 500,
  border: '1px solid var(--ant-color-primary-border)',
  background: 'var(--ant-color-primary-bg)',
  color: 'var(--ant-color-primary)'
};

const platformPillStyle: CSSProperties = {
  ...pillStyle,
  height: 20,
  padding: '0 6px',
  fontSize: 11,
  lineHeight: '18px',
  background: 'var(--ant-color-bg-container)'
};

const ROLE_ORDER = ['encoder', 'prefill', 'decode', 'router', 'kv-conductor'];

const ROLE_LABELS: Record<string, string> = {
  encoder: 'Encoder',
  prefill: 'Prefill',
  decode: 'Decode',
  router: 'Router',
  'kv-conductor': 'KV Conductor'
};

const IMAGE_SOURCE_LABELS: Record<string, string> = {
  runner: 'Runner',
  role_catalog: 'Role Catalog',
  standalone: 'Standalone',
  backend_version: 'Backend Version',
  backend_default: 'Backend Default',
  custom: 'Custom',
  motor_catalog: 'MindIE-Motor'
};

const formatRoleName = (name: string) =>
  ROLE_LABELS[name.toLowerCase()] ?? name;

const formatImageSource = (source: string) =>
  IMAGE_SOURCE_LABELS[source] ?? source;

const sortRoleEntries = (roles: PDPlanSummary['roles']) =>
  Object.entries(roles).sort(([a], [b]) => {
    const idxA = ROLE_ORDER.indexOf(a.toLowerCase());
    const idxB = ROLE_ORDER.indexOf(b.toLowerCase());
    if (idxA === -1 && idxB === -1) return a.localeCompare(b);
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });

export default function PDPlanArtifacts({
  title,
  plan,
  layout = 'compact',
  extra
}: {
  title: ReactNode;
  plan?: PDPlanSummary | null;
  layout?: 'grid' | 'compact';
  extra?: ReactNode;
}) {
  const intl = useIntl();
  const isGrid = layout === 'grid';
  const roleEntries = plan ? sortRoleEntries(plan.roles) : [];

  const featureItems = Array.isArray(plan?.features)
    ? plan.features.map((feature) =>
        feature === 'kv_event_routing'
          ? intl.formatMessage({ id: 'models.form.pd.preview.kvEvents' })
          : feature
      )
    : null;

  return (
    <Flex
      vertical
      gap={isGrid ? 12 : 8}
      style={{ minWidth: 0, width: isGrid ? '100%' : undefined }}
    >
      <Flex
        align="center"
        justify="space-between"
        gap={8}
        wrap
        style={
          isGrid
            ? {
                paddingBottom: 10,
                borderBottom: '1px solid var(--ant-color-border-secondary)'
              }
            : undefined
        }
      >
        <Flex align="center" gap={8} wrap style={{ minWidth: 0 }}>
          {isGrid ? (
            <span style={accentPillStyle}>{title}</span>
          ) : (
            <Typography.Text strong>{title}</Typography.Text>
          )}
          {plan && (
            <>
              <span style={pillStyle}>{plan.mode}</span>
              <span style={pillStyle}>{plan.topology.toUpperCase()}</span>
              {plan.router && (
                <Typography.Text style={{ fontSize: 13 }}>
                  {plan.router}
                </Typography.Text>
              )}
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {intl.formatMessage(
                  { id: 'models.revisions.pd.recipeRevision' },
                  { revision: plan.recipe_revision }
                )}
              </Typography.Text>
            </>
          )}
        </Flex>
        {(featureItems !== null || extra) && (
          <Flex align="center" gap={8} wrap>
            {featureItems !== null && (
              <Flex align="center" gap={4} wrap>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {intl.formatMessage({ id: 'models.revisions.pd.features' })}
                </Typography.Text>
                {featureItems.length > 0 ? (
                  featureItems.map((label) => (
                    <span key={label} style={pillStyle}>
                      {label}
                    </span>
                  ))
                ) : (
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {intl.formatMessage({ id: 'common.options.none' })}
                  </Typography.Text>
                )}
              </Flex>
            )}
            {extra}
          </Flex>
        )}
      </Flex>

      {plan ? (
        roleEntries.length > 0 && (
          <div
            data-pd-plan-layout={layout}
            style={{
              display: 'grid',
              gridTemplateColumns: isGrid
                ? 'repeat(auto-fit, minmax(260px, 1fr))'
                : 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: isGrid ? 12 : 8,
              width: '100%'
            }}
          >
            {roleEntries.map(([name, role]) => {
              const program = [role.backend, role.backend_version]
                .filter(Boolean)
                .join(' ');
              return (
                <Flex
                  key={name}
                  vertical
                  justify="space-between"
                  gap={8}
                  style={{
                    minWidth: 0,
                    padding: isGrid ? '12px 14px' : '10px 12px',
                    background: 'var(--ant-color-fill-quaternary)',
                    border: '1px solid var(--ant-color-border-secondary)',
                    borderRadius: 'var(--ant-border-radius-lg)'
                  }}
                >
                  <Flex vertical gap={6} style={{ minWidth: 0 }}>
                    <Flex
                      align="center"
                      justify="space-between"
                      gap={8}
                      style={{ minWidth: 0 }}
                    >
                      <Typography.Text strong style={{ fontSize: 13 }}>
                        {formatRoleName(name)}
                      </Typography.Text>
                      {role.platform && (
                        <span style={platformPillStyle}>{role.platform}</span>
                      )}
                    </Flex>
                    {program && (
                      <Typography.Text style={{ fontSize: 13 }}>
                        {program}
                      </Typography.Text>
                    )}
                    <div
                      style={{
                        borderTop: '1px solid var(--ant-color-border-secondary)',
                        paddingTop: 6,
                        minWidth: 0
                      }}
                    >
                      {role.image_name ? (
                        <Typography.Text
                          type="secondary"
                          copyable
                          style={{
                            display: 'block',
                            fontFamily: 'var(--ant-font-family-code)',
                            fontSize: 12,
                            overflowWrap: 'anywhere'
                          }}
                        >
                          {role.image_name}
                        </Typography.Text>
                      ) : (
                        <Typography.Text
                          type="secondary"
                          style={{ fontSize: 12 }}
                        >
                          —
                        </Typography.Text>
                      )}
                    </div>
                    {role.manifest_digest && (
                      <Flex
                        align="center"
                        gap={4}
                        style={{ minWidth: 0, maxWidth: '100%' }}
                      >
                        <Typography.Text
                          code
                          copyable={{ text: role.manifest_digest }}
                          ellipsis={{ tooltip: role.manifest_digest }}
                          style={{
                            fontSize: 11,
                            maxWidth: '100%',
                            margin: 0
                          }}
                        >
                          {role.manifest_digest}
                        </Typography.Text>
                      </Flex>
                    )}
                  </Flex>
                  {role.image_source && (
                    <Typography.Text
                      type="secondary"
                      style={{ fontSize: 12, lineHeight: '18px' }}
                    >
                      {intl.formatMessage(
                        { id: 'models.revisions.pd.imageSource' },
                        { source: formatImageSource(role.image_source) }
                      )}
                    </Typography.Text>
                  )}
                </Flex>
              );
            })}
          </div>
        )
      ) : (
        <Typography.Text type="secondary">
          {intl.formatMessage({ id: 'models.revisions.pd.noRecordedPlan' })}
        </Typography.Text>
      )}
    </Flex>
  );
}

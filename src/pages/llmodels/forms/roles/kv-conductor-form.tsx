import { Input as CoreInput } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Form, Input, Segmented, Typography } from 'antd';
import { createStyles } from 'antd-style';
import React from 'react';
import type { PDResolvedRole } from '../../apis/pd-deployments';
import { OverrideGroupMap } from '../../config';
import type { RoleFormItem } from '../../config/types';
import BackendParametersList from '../backend-parameters-list';
import OverrideSection from './override-section';
import LaunchCommandPreview from './launch-command-preview';
import { flagLines } from './reseed-injection';
import RoleEnvironment from './role-environment';
import RouterScheduling, { RouterResources } from './router-scheduling';
import SystemManaged from './system-managed';

type ConductorImageMode = 'auto' | 'custom';

const useStyles = createStyles(({ token, css }) => ({
  imageCard: css`
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    background-color: ${token.colorFillQuaternary};
    padding: 10px 12px;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow-wrap: anywhere;
  `,
  modeSwitcher: css`
    margin-bottom: 12px;
  `
}));

const KVConductorForm = ({
  index,
  resolved
}: {
  index: number;
  resolved?: PDResolvedRole;
}) => {
  const intl = useIntl();
  const { styles } = useStyles();
  const form = Form.useFormInstance();
  const prefix = ['roles', index];
  const path = (name: string) => [...prefix, name];
  const role: RoleFormItem | undefined =
    Form.useWatch(prefix, { form, preserve: true }) ??
    form.getFieldValue(prefix);
  const [customImageMode, setCustomImageMode] = React.useState(() =>
    Boolean(role?.image_name || role?.run_command)
  );
  const isCustomImage =
    customImageMode || Boolean(role?.image_name || role?.run_command);
  const platform = resolved?.artifact?.platform;
  const resolvedImage = resolved?.image_name;
  const label = (id: string) => intl.formatMessage({ id });

  const handleImageModeChange = (mode: ConductorImageMode) => {
    const nextCustom = mode === 'custom';
    setCustomImageMode(nextCustom);
    if (!nextCustom) {
      form.setFieldValue(path('image_name'), undefined);
      form.setFieldValue(path('run_command'), undefined);
    }
  };

  return (
    <>
      <Form.Item name={path('name')} hidden preserve>
        <Input />
      </Form.Item>
      <Typography.Paragraph type="secondary" style={{ marginBottom: 12 }}>
        {label('models.form.roles.conductor.description')}
      </Typography.Paragraph>
      <div className={styles.modeSwitcher}>
        <Segmented<ConductorImageMode>
          block
          aria-label={label('models.form.roles.conductor.imageSource')}
          value={isCustomImage ? 'custom' : 'auto'}
          onChange={handleImageModeChange}
          options={[
            {
              value: 'auto',
              label: label('models.form.roles.conductor.imageAuto')
            },
            {
              value: 'custom',
              label: label('models.form.roles.conductor.customImage')
            }
          ]}
        />
      </div>
      {!isCustomImage && (
        <div className={styles.imageCard} data-conductor-image-summary="auto">
          <Typography.Text type="secondary">
            {platform
              ? `${platform} · ${label('models.form.roles.cpuonly')}`
              : label('models.form.roles.cpuonly')}
          </Typography.Text>
          <Typography.Text code={Boolean(resolvedImage)} type={!resolvedImage ? 'secondary' : undefined}>
            {resolvedImage || label('models.form.roles.conductor.imageAutoHint')}
          </Typography.Text>
        </div>
      )}
      <Form.Item
        name={path('image_name')}
        hidden={!isCustomImage}
        preserve
        rules={isCustomImage ? [{ required: true, whitespace: true }] : []}
      >
        <CoreInput.Input
          trim
          required
          label={label('backend.imageName')}
          onChange={() => setCustomImageMode(true)}
        />
      </Form.Item>
      <Form.Item name={path('run_command')} hidden={!isCustomImage} preserve>
        <CoreInput.TextArea
          allowClear
          autoSize={{ minRows: 2, maxRows: 4 }}
          label={label('backend.runCommand')}
          onChange={() => setCustomImageMode(true)}
        />
      </Form.Item>
      <OverrideSection
        group={OverrideGroupMap.Parameters}
        index={index}
        alwaysOpen
        seedFromModel={false}
      >
        <SystemManaged
          groups={[
            {
              title: label('models.form.backend_parameters'),
              footer: (
                <BackendParametersList
                  namePrefix={prefix}
                  preserve
                  router={null}
                  optionalDefaults={flagLines(resolved?.required_args ?? [])}
                  routerHints={resolved?.common_parameters ?? []}
                />
              )
            },
            {
              title: label('models.form.env'),
              footer: (
                <RoleEnvironment
                  index={index}
                  preserve
                  optionalDefaults={resolved?.required_env ?? {}}
                />
              )
            }
          ]}
        />
        <LaunchCommandPreview tokens={resolved?.launch_preview} />
      </OverrideSection>
      <OverrideSection
        group={OverrideGroupMap.Scheduling}
        index={index}
        alwaysOpen
        seedFromModel={false}
        prefix={<RouterResources index={index} conductor />}
      >
        <RouterScheduling index={index} conductor />
      </OverrideSection>
    </>
  );
};

export default KVConductorForm;

import {
  Input as CoreInput,
  LabelSelector,
  ListInput,
  MetadataList,
  Textarea as SealTextArea
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Collapse, Flex, Form, Input, Select, Typography } from 'antd';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { backendDisplayName, mindieMotorBackend } from '../config/backend-kind';
import type {
  BackendVersionDefinition,
  CommonParameter
} from '../config/types';
import {
  normalizeMotorKVConductor,
  PORT_COUNT_TEMPLATE_REGEX,
  validateCommonParameterFlag
} from '../config/version-fields';
import CommonParameters from './common-parameters';

const routerFamilies = [
  'vLLM Router',
  'sgl-router',
  'SGLang Model Gateway',
  mindieMotorBackend
];
type Port = Exclude<
  NonNullable<BackendVersionDefinition['ports']>[number],
  string
>;
const portObject = (port: string | Port): Port =>
  typeof port === 'string' ? { name: port } : port;

function Ports({
  value,
  onChange
}: {
  value?: BackendVersionDefinition['ports'];
  onChange?: (value: NonNullable<BackendVersionDefinition['ports']>) => void;
}) {
  const intl = useIntl();
  const ports = value || [];
  const update = (index: number, change: Partial<Port>) =>
    onChange?.(
      ports.map((port, i) =>
        i === index ? { ...portObject(port), ...change } : port
      )
    );
  return (
    <MetadataList
      label={intl.formatMessage({ id: 'backend.router.ports' })}
      btnText={intl.formatMessage({ id: 'gpuservice.template.ports.add' })}
      dataList={ports.map(portObject)}
      onAdd={() => onChange?.([...ports, { name: '', count: 1 }])}
      onDelete={(index) => onChange?.(ports.filter((_, i) => i !== index))}
    >
      {(port, index) => (
        <Flex gap="small">
          <Input
            aria-label="name"
            placeholder="prometheus"
            value={port.name}
            onChange={(event) => update(index, { name: event.target.value })}
          />
          <Input
            aria-label="count"
            value={port.count ?? 1}
            onChange={(event) => {
              const value = event.target.value;
              update(index, {
                count: /^\d+$/.test(value) ? Number(value) : value
              });
            }}
          />
        </Flex>
      )}
    </MetadataList>
  );
}

export default function VersionRouter({
  index,
  builtInRouter,
  backendName,
  defaultOpenRouter
}: {
  index: number;
  builtInRouter?: boolean;
  backendName?: string;
  defaultOpenRouter?: boolean;
}) {
  const intl = useIntl();
  const label = (id: string) =>
    intl.formatMessage({ id: `backend.router.${id}` });
  const form = Form.useFormInstance();
  const version: BackendVersionDefinition =
    Form.useWatch(['version_configs', index], { form, preserve: true }) || {};
  const inheritedHealthCheckPath = Form.useWatch('health_check_path', {
    form,
    preserve: true
  });
  const declaration = version.pd_router;
  const usesCatalogCapabilities = !!(
    builtInRouter || declaration?.compatible_with
  );
  const isMindieMotor =
    backendName === mindieMotorBackend ||
    declaration?.compatible_with === mindieMotorBackend;
  const hasKVConductorConfig = !!normalizeMotorKVConductor(
    version.kv_conductor
  );
  const [activePanels, setActivePanels] = useState<string[]>(() => [
    ...(!builtInRouter && defaultOpenRouter ? ['router'] : []),
    ...(isMindieMotor && hasKVConductorConfig ? ['kv_conductor'] : [])
  ]);
  const routerFields = useRef<HTMLDivElement>(null);
  const upstreamScrollTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(upstreamScrollTimer.current), []);
  const path = (field: string) => [index, field];
  const wholePath = (field: string) => ['version_configs', ...path(field)];
  const setRouter = (value?: BackendVersionDefinition['pd_router']) => {
    form.setFieldValue(wholePath('pd_router'), value);
    if (
      backendName !== mindieMotorBackend &&
      value?.compatible_with !== mindieMotorBackend
    ) {
      form.setFieldValue(wholePath('kv_conductor'), undefined);
    }
  };
  const expandPanel = (key: string) =>
    setActivePanels((panels) =>
      panels.includes(key) ? panels : [...panels, key]
    );

  return (
    <Collapse
      ghost
      activeKey={activePanels}
      onChange={setActivePanels}
      items={[
        {
          key: 'settings',
          label: label('versionSettings'),
          forceRender: true,
          children: (
            <>
              <Form.Item
                name={path('health_check_path')}
                normalize={(value) =>
                  typeof value === 'string' && !value.trim() ? null : value
                }
              >
                <CoreInput.Input
                  trim
                  placeholder={
                    typeof inheritedHealthCheckPath === 'string' &&
                    inheritedHealthCheckPath.trim()
                      ? inheritedHealthCheckPath.trim()
                      : undefined
                  }
                  label={intl.formatMessage({
                    id: 'backend.form.healthCheckPath'
                  })}
                />
              </Form.Item>
              <Form.Item name={path('default_backend_param')}>
                <ListInput
                  btnText={intl.formatMessage({
                    id: 'backend.form.addParameter'
                  })}
                  label={intl.formatMessage({
                    id: 'backend.form.defaultBackendParameters'
                  })}
                />
              </Form.Item>
              <Form.Item
                name={path('common_parameters')}
                rules={[
                  {
                    validator: async (
                      _,
                      items: CommonParameter[] | undefined
                    ) => {
                      const error = items
                        ?.map((item) => validateCommonParameterFlag(item))
                        .find(Boolean);
                      if (error === 'required') {
                        expandPanel('settings');
                        throw new Error(label('flagRequired'));
                      }
                      if (error === 'invalid') {
                        expandPanel('settings');
                        throw new Error(
                          intl.formatMessage({
                            id: 'backend.router.flagInvalid',
                            defaultMessage:
                              'Flag must start with - or -- and contain only letters, numbers, underscores, or hyphens.'
                          })
                        );
                      }
                    }
                  }
                ]}
              >
                <CommonParameters />
              </Form.Item>
              <Form.Item
                name={path('ports')}
                rules={[
                  {
                    validator: async (_, items) => {
                      const ports: Port[] = items?.map(portObject) || [];
                      const names = ports.map((port) => port.name.trim());
                      if (
                        names.some((name: string) => !name) ||
                        new Set(names).size !== names.length
                      ) {
                        expandPanel('settings');
                        throw new Error(label('portNames'));
                      }
                      if (
                        ports.some(
                          ({ count }) =>
                            count != null &&
                            (typeof count === 'number'
                              ? !Number.isInteger(count) || count < 1
                              : !PORT_COUNT_TEMPLATE_REGEX.test(count))
                        )
                      ) {
                        expandPanel('settings');
                        throw new Error(label('portCount'));
                      }
                    }
                  }
                ]}
              >
                <Ports />
              </Form.Item>
              <Form.Item
                name={path('capabilities')}
                label={label('capabilities')}
                hidden={usesCatalogCapabilities}
              >
                <Select mode="tags" />
              </Form.Item>
              {usesCatalogCapabilities && (
                <Typography.Text type="secondary">
                  {label('catalogCapabilities')}
                </Typography.Text>
              )}
            </>
          )
        },
        ...(isMindieMotor
          ? [
              {
                key: 'kv_conductor',
                label: intl.formatMessage({ id: 'backend.kvConductor.title' }),
                forceRender: true,
                children: (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <Typography.Text type="secondary">
                        {intl.formatMessage({
                          id: 'backend.kvConductor.customNote'
                        })}
                      </Typography.Text>
                    </div>
                    <Form.Item name={[index, 'kv_conductor', 'image_name']}>
                      <CoreInput.Input
                        trim
                        allowClear
                        label={intl.formatMessage({
                          id: 'backend.kvConductor.imageName'
                        })}
                        placeholder={intl.formatMessage({
                          id: 'backend.kvConductor.imagePlaceholder'
                        })}
                      />
                    </Form.Item>
                    <Form.Item name={[index, 'kv_conductor', 'entrypoint']}>
                      <CoreInput.Input
                        trim
                        allowClear
                        label={intl.formatMessage({
                          id: 'backend.replaceEntrypoint'
                        })}
                        placeholder={intl.formatMessage(
                          { id: 'common.help.default' },
                          { content: 'python3 -m motor.kv_conductor' }
                        )}
                      />
                    </Form.Item>
                    <Form.Item name={[index, 'kv_conductor', 'run_command']}>
                      <SealTextArea
                        allowClear
                        alwaysFocus={true}
                        label={intl.formatMessage({ id: 'backend.runCommand' })}
                        placeholder={intl.formatMessage(
                          { id: 'common.help.eg' },
                          { content: '--host {{worker_ip}} --port {{port}}' }
                        )}
                      />
                    </Form.Item>
                    <Form.Item
                      name={[index, 'kv_conductor', 'default_backend_param']}
                    >
                      <ListInput
                        btnText={intl.formatMessage({
                          id: 'backend.form.addParameter'
                        })}
                        label={intl.formatMessage({
                          id: 'backend.form.defaultBackendParameters'
                        })}
                      />
                    </Form.Item>
                    <Form.Item name={[index, 'kv_conductor', 'env']}>
                      <LabelSelector
                        label={intl.formatMessage({ id: 'models.form.env' })}
                        btnText={intl.formatMessage({
                          id: 'common.button.vars'
                        })}
                      />
                    </Form.Item>
                  </>
                )
              }
            ]
          : []),
        ...(!builtInRouter
          ? [
              {
                key: 'router',
                label: label('compatibility'),
                forceRender: true,
                children: (
                  <Flex ref={routerFields} vertical gap="small">
                    <Select
                      aria-label={label('compatibility')}
                      value={declaration?.compatible_with ?? ''}
                      options={[
                        { value: '', label: label('custom') },
                        ...[
                          ...new Set([
                            ...routerFamilies,
                            ...(declaration?.compatible_with
                              ? [declaration.compatible_with]
                              : [])
                          ])
                        ].map((value) => ({
                          value,
                          label: backendDisplayName(value, 'router')
                        }))
                      ]}
                      onChange={(compatible_with) =>
                        setRouter({
                          compatible_with: compatible_with || null
                        })
                      }
                    />
                    <Form.Item
                      name={path('pd_router')}
                      hidden={!declaration?.compatible_with}
                      getValueProps={(
                        value: BackendVersionDefinition['pd_router']
                      ) => ({
                        value: value?.upstream_version ?? ''
                      })}
                      getValueFromEvent={(
                        event: ChangeEvent<HTMLInputElement>
                      ) => ({
                        ...declaration,
                        upstream_version: event.target.value
                      })}
                      rules={[
                        {
                          validator: async (
                            _,
                            value: BackendVersionDefinition['pd_router']
                          ) => {
                            if (
                              !value?.compatible_with ||
                              value.upstream_version?.trim()
                            )
                              return;
                            setActivePanels((panels) =>
                              panels.includes('router')
                                ? panels
                                : [...panels, 'router']
                            );
                            // Reveal the message after the panels finish opening.
                            window.clearTimeout(upstreamScrollTimer.current);
                            upstreamScrollTimer.current = window.setTimeout(
                              () => {
                                const input =
                                  routerFields.current?.querySelector<HTMLInputElement>(
                                    'input[aria-invalid="true"]'
                                  );
                                if (
                                  !input ||
                                  input
                                    .closest('form')
                                    ?.querySelector(
                                      '[aria-invalid="true"]'
                                    ) !== input
                                )
                                  return;
                                const helpId = input
                                  .getAttribute('aria-describedby')
                                  ?.split(' ')[0];
                                const help =
                                  helpId && document.getElementById(helpId);
                                if (help)
                                  help.scrollIntoView({ block: 'center' });
                                input.focus({ preventScroll: true });
                              },
                              350
                            );
                            throw new Error(
                              intl.formatMessage(
                                { id: 'common.validate.value' },
                                { name: label('upstream') }
                              )
                            );
                          }
                        }
                      ]}
                    >
                      <CoreInput.Input
                        trim
                        required
                        aria-label={label('upstream')}
                        label={label('upstream')}
                      />
                    </Form.Item>
                    {declaration?.compatible_with && (
                      <Typography.Text type="secondary">
                        {label('declared')}
                      </Typography.Text>
                    )}
                  </Flex>
                )
              }
            ]
          : [])
      ]}
    />
  );
}

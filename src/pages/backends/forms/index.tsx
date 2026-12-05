import { PageActionType } from '@/config/types';
import { ThemeTag } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Form, Typography } from 'antd';
import _ from 'lodash';
import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import styled from 'styled-components';
import { BackendSourceValueMap } from '../config';
import { type BackendKind, mindieMotorBackend } from '../config/backend-kind';
import { FormContext } from '../config/form-context';
import { FormData, ListItem } from '../config/types';
import {
  extractBuiltInKVConductors,
  normalizeCommonParameters
} from '../config/version-fields';
import BasicForm from './basic';
import VersionsForm from './versions-config';

const SummaryCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border: 1px solid var(--ant-color-border);
  border-radius: var(--border-radius-lg);
  background-color: var(--ant-color-fill-quaternary);
  .summary-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: var(--font-weight-medium);
  }
  .summary-entry {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 6px;
    border-top: 1px solid var(--ant-color-border-secondary);
  }
  .summary-row {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: 8px;
    font-size: var(--font-size-small);
  }
  .summary-label {
    color: var(--ant-color-text-tertiary);
  }
`;

export const BuiltInKVConductorSummary: React.FC<{
  currentData?: ListItem;
}> = ({ currentData }) => {
  const intl = useIntl();
  if (currentData?.backend_name !== mindieMotorBackend) {
    return null;
  }
  const entries = extractBuiltInKVConductors(
    currentData.built_in_version_configs
  );
  if (!entries.length) {
    return null;
  }

  return (
    <SummaryCard data-motor-kv-conductor-summary="true">
      <div className="summary-header">
        <span>{intl.formatMessage({ id: 'backend.kvConductor.title' })}</span>
        <ThemeTag
          color="cyan"
          className="font-400"
          variant="outlined"
          style={{
            borderRadius: 'var(--ant-border-radius)',
            margin: 0,
            width: 'max-content'
          }}
        >
          {intl.formatMessage({ id: 'backend.kvConductor.bundled' })}
        </ThemeTag>
      </div>
      <Typography.Text type="secondary">
        {intl.formatMessage({ id: 'backend.kvConductor.summaryNote' })}
      </Typography.Text>
      {entries.map(({ version_no, kv_conductor }) => {
        const params = kv_conductor.default_backend_param?.join(' ');
        return (
          <div className="summary-entry" key={version_no}>
            <div className="summary-row">
              <span className="summary-label">
                {intl.formatMessage({ id: 'backend.version' })}:
              </span>
              <span>
                {version_no}
                {kv_conductor.version
                  ? ` · ${intl.formatMessage({ id: 'backend.kvConductor.title' })} ${kv_conductor.version}`
                  : ''}
              </span>
            </div>
            {kv_conductor.image_name && (
              <div className="summary-row">
                <span className="summary-label">
                  {intl.formatMessage({ id: 'backend.imageName' })}:
                </span>
                <span>{kv_conductor.image_name}</span>
              </div>
            )}
            {kv_conductor.entrypoint && (
              <div className="summary-row">
                <span className="summary-label">
                  {intl.formatMessage({ id: 'backend.entrypoint' })}:
                </span>
                <code>{kv_conductor.entrypoint}</code>
              </div>
            )}
            {params && (
              <div className="summary-row">
                <span className="summary-label">
                  {intl.formatMessage({
                    id: 'backend.kvConductor.defaultParams'
                  })}
                  :
                </span>
                <code>{params}</code>
              </div>
            )}
          </div>
        );
      })}
    </SummaryCard>
  );
};

type AddModalProps = {
  action: PageActionType;
  backendKind?: BackendKind;
  currentData?: ListItem;
  initialVersionIndex?: number;
  onFinish: (values: FormData) => void;
  onFinishFailed?: (errorInfo: any) => void;
  ref?: any;
};
const BackendForm: React.FC<AddModalProps> = forwardRef(
  (
    {
      action,
      backendKind = 'engine',
      currentData,
      initialVersionIndex,
      onFinish,
      onFinishFailed
    },
    ref
  ) => {
    const intl = useIntl();
    const [form] = Form.useForm();
    const [activeKey, setActiveKey] = React.useState<string[]>([]);
    const backendSource = Form.useWatch('backend_source', form);
    const effectiveBackendKind: BackendKind =
      currentData?.backend_kind ?? backendKind;

    const showCustomSuffix =
      currentData?.backend_source === BackendSourceValueMap.BUILTIN ||
      currentData?.backend_source === BackendSourceValueMap.COMMUNITY;

    const handleOnFinishFailed = (errorInfo: any) => {
      const errorFields = errorInfo.errorFields || [];
      if (errorFields.length > 0) {
        const versionError = errorFields.find((field: any) =>
          field.name.includes('version_configs')
        );
        if (versionError && versionError.name[1] != null) {
          setActiveKey([...new Set([versionError.name[1]])]);
        } else {
          setActiveKey([]);
        }
      }
      onFinishFailed?.(errorInfo);
    };

    const toDraft = (values: FormData) => {
      const data = {
        ...values,
        ...(values.common_parameters
          ? {
              common_parameters: normalizeCommonParameters(
                values.common_parameters
              )
            }
          : {}),
        backend_name:
          backendSource === BackendSourceValueMap.CUSTOM
            ? `${values.backend_name || ''}-custom`
            : values.backend_name
      };

      // add '-custom' suffix to version_no in version_configs when backendSource is BUILTIN or COMMUNITY
      data.version_configs = data.version_configs?.map((item) => {
        if (item.version_no) {
          return {
            ...item,
            version_no: [
              BackendSourceValueMap.BUILTIN,
              BackendSourceValueMap.COMMUNITY
            ].includes(backendSource)
              ? `${item.version_no}-custom`
              : item.version_no
          };
        }
        return item;
      });
      return data;
    };

    useEffect(() => {
      if (currentData) {
        form.setFieldsValue(currentData);
      }
    }, [currentData]);

    useImperativeHandle(ref, () => ({
      resetFields: () => {
        form.resetFields();
      },
      submit: () => {
        form.submit();
      },
      setFieldsValue: (values: any) => {
        form.setFieldsValue(values);
      },
      getFieldsValue: () => {
        return form.getFieldsValue();
      },
      getDraft: () => toDraft(form.getFieldsValue(true)),
      validateFields: async () => {
        return await form.validateFields();
      }
    }));

    return (
      <FormContext.Provider
        value={{
          action: action,
          backendSource: backendSource,
          showCustomSuffix: showCustomSuffix,
          backendKind: effectiveBackendKind
        }}
      >
        <Form
          name="basicForm"
          form={form}
          onFinish={(values) => onFinish(toDraft(values))}
          preserve={false}
          scrollToFirstError={true}
          initialValues={_.omit(currentData, ['version_configs'])}
          onFinishFailed={handleOnFinishFailed}
        >
          <BasicForm></BasicForm>
          <BuiltInKVConductorSummary currentData={currentData} />
          <VersionsForm
            action={action}
            currentData={currentData}
            initialVersionIndex={initialVersionIndex}
            activeKey={activeKey}
          ></VersionsForm>
        </Form>
      </FormContext.Provider>
    );
  }
);

export default BackendForm;

import { Select as SealSelect, useAppUtils } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Form } from 'antd';
import { type ReactNode } from 'react';
import { frameworks } from '../config';

const VersionRuntime = ({
  index,
  isRouter,
  optionRender
}: {
  index: number;
  isRouter?: boolean;
  optionRender: (option: any) => ReactNode;
}) => {
  const intl = useIntl();
  const { getRuleMessage } = useAppUtils();
  const frameworkName = [index, 'custom_framework'];

  return (
    <Form.Item
      name={frameworkName}
      initialValue={isRouter ? 'cpu' : undefined}
      rules={[
        {
          required: true,
          message: getRuleMessage('select', 'backend.framework')
        }
      ]}
    >
      <SealSelect
        listHeight={288}
        label={intl.formatMessage({ id: 'backend.framework' })}
        options={frameworks}
        optionRender={optionRender}
        required
      />
    </Form.Item>
  );
};

export default VersionRuntime;

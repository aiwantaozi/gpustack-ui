import { useIntl } from '@umijs/max';
import {
  Button,
  Col,
  Collapse,
  Flex,
  Form,
  InputNumber,
  Row,
  Typography
} from 'antd';
import { opdOptionGroups } from '../config/opd-options';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReset: () => void;
}

export default function OpdOptionsFields({
  open,
  onOpenChange,
  onReset
}: Props) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.opd.${id}` });
  const formatLimit = (value: number) =>
    intl.formatNumber(value, { maximumFractionDigits: 7, useGrouping: false });

  return (
    <Collapse
      className="m-b-16"
      activeKey={open ? ['opd-options'] : []}
      onChange={(keys) => onOpenChange(keys.includes('opd-options'))}
      items={[
        {
          key: 'opd-options',
          label: t('advanced'),
          forceRender: true,
          children: (
            <Flex vertical gap="middle">
              <Flex gap="small" justify="space-between" align="start" wrap>
                <Typography.Text type="secondary">
                  {t('memoryHelp')}
                </Typography.Text>
                <Button type="link" size="small" onClick={onReset}>
                  {intl.formatMessage({ id: 'common.button.resetdefault' })}
                </Button>
              </Flex>
              {opdOptionGroups.map(({ title, fields }) => (
                <section key={title}>
                  <Typography.Title level={5} className="m-t-0 m-b-8">
                    {t(title)}
                  </Typography.Title>
                  <Row gutter={12}>
                    {fields.map(({ key, min, max, step }) => (
                      <Col key={key} xs={24} sm={12}>
                        <Form.Item
                          name={['opd_options', key]}
                          label={t(key)}
                          extra={intl.formatMessage(
                            { id: 'postTraining.opd.range' },
                            { min: formatLimit(min), max: formatLimit(max) }
                          )}
                          tooltip={key === 'beta' ? t('betaHelp') : undefined}
                          rules={[
                            {
                              required: true,
                              type: step === 1 ? 'integer' : 'number',
                              min,
                              max
                            }
                          ]}
                        >
                          <InputNumber
                            min={min}
                            max={max}
                            step={step}
                            precision={step === 1 ? 0 : undefined}
                            style={{ width: '100%' }}
                          />
                        </Form.Item>
                      </Col>
                    ))}
                  </Row>
                </section>
              ))}
            </Flex>
          )
        }
      ]}
    />
  );
}

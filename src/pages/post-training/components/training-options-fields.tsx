import { BaseSelect } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Button,
  Col,
  Collapse,
  Flex,
  Form,
  InputNumber,
  Row,
  Segmented,
  Switch,
  Typography
} from 'antd';
import type { Rule } from 'antd/es/form';
import {
  advancedSections,
  ALL_LINEAR,
  defaultEpochs,
  defaultMaxSteps,
  generationBatchIssue,
  MAX_TARGET_MODULES,
  optionFields,
  optionMessageId,
  targetModulesError,
  trainingLengthRange,
  trainingOptionDefaults,
  type OptionField,
  type OptionSection
} from '../config/training-options';
import type { AnyTrainingOptions } from '../config/types';

interface Props {
  recipe?: string;
  serverDefaults?: Partial<AnyTrainingOptions> | null;
  advancedOpen: boolean;
  onAdvancedOpenChange: (open: boolean) => void;
  onReset: () => void;
}

const optionPath = (key: string) => ['training_options', key];
const recipeSectionTitle: Record<string, string> = {
  dpo: 'dpo',
  grpo: 'grpo',
  'agentic-grpo': 'grpo',
  opd: 'opd'
};

export default function TrainingOptionsFields({
  recipe,
  serverDefaults,
  advancedOpen,
  onAdvancedOpenChange,
  onReset
}: Props) {
  const intl = useIntl();
  const form = Form.useFormInstance();
  const lengthMode = Form.useWatch('length_mode', form);
  const useVllm = Form.useWatch(optionPath('use_vllm'), form);
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.options.${id}` }, values);
  const defaults = trainingOptionDefaults(recipe, serverDefaults);
  const formatNumber = (value: number) =>
    intl.formatNumber(value, { maximumFractionDigits: 7, useGrouping: false });
  const formatDefault = (field: OptionField) => {
    const value = defaults[field.key];
    if (field.key === 'eval_steps' && value == null) return t('sameAsSave');
    if (typeof value === 'boolean') return t(value ? 'on' : 'off');
    if (typeof value === 'number') return formatNumber(value);
    return Array.isArray(value) ? value.join(', ') : String(value ?? '—');
  };

  const fieldRules = (field: OptionField): Rule[] => {
    if (field.kind === 'modules') {
      return [
        {
          validator: async (_, value: string[] | undefined) => {
            const error = targetModulesError(value);
            if (error) {
              throw new Error(
                t(`targetModules.${error}`, { max: MAX_TARGET_MODULES })
              );
            }
          }
        }
      ];
    }
    if (field.kind !== 'integer' && field.kind !== 'number') {
      return [{ required: true }];
    }
    const rules: Rule[] = [
      {
        required: !field.nullable,
        type: field.kind === 'integer' ? 'integer' : 'number',
        min: field.min,
        max: field.max
      }
    ];
    if (field.key === 'num_generations') {
      rules.push(({ getFieldValue }) => ({
        validator: async (_, numGenerations?: number) => {
          const issue = generationBatchIssue({
            perDeviceBatch: getFieldValue(
              optionPath('per_device_train_batch_size')
            ),
            accumulation: getFieldValue(
              optionPath('gradient_accumulation_steps')
            ),
            gpuCount: getFieldValue('gpu_count'),
            numGenerations
          });
          if (!issue) return;
          throw new Error(
            [
              t('generationBatch', {
                effective: issue.effective,
                generations: issue.numGenerations
              }),
              issue.suggestedAccumulation &&
                t('generationBatchSuggest', {
                  value: issue.suggestedAccumulation
                })
            ]
              .filter(Boolean)
              .join(' ')
          );
        }
      }));
    }
    return rules;
  };

  const renderField = (field: OptionField) => {
    if (field.dependsOn && !useVllm) return null;
    const isNumber = field.kind === 'integer' || field.kind === 'number';
    let input = null;
    if (isNumber) {
      input = (
        <InputNumber
          min={field.min}
          max={field.max}
          step={field.step}
          precision={field.kind === 'integer' ? 0 : undefined}
          placeholder={field.nullable ? t('sameAsSave') : undefined}
          style={{ width: '100%' }}
        />
      );
    } else if (field.kind === 'select') {
      input = <BaseSelect options={field.options} />;
    } else if (field.kind === 'switch') {
      input = <Switch disabled={field.disabled} />;
    } else {
      input = (
        <BaseSelect
          mode="tags"
          tokenSeparators={[',', ' ']}
          maxCount={MAX_TARGET_MODULES}
          options={[{ value: ALL_LINEAR, label: ALL_LINEAR }]}
        />
      );
    }
    return (
      <Col key={field.key} xs={24} sm={field.kind === 'modules' ? 24 : 12}>
        <Form.Item
          name={optionPath(field.key)}
          label={intl.formatMessage({ id: optionMessageId(field) })}
          tooltip={intl.formatMessage({ id: optionMessageId(field, 'Help') })}
          valuePropName={field.kind === 'switch' ? 'checked' : 'value'}
          extra={
            isNumber
              ? t('rangeDefault', {
                  min: formatNumber(field.min),
                  max: formatNumber(field.max),
                  value: formatDefault(field)
                })
              : t('default', { value: formatDefault(field) })
          }
          dependencies={
            field.key === 'num_generations'
              ? [
                  optionPath('per_device_train_batch_size'),
                  optionPath('gradient_accumulation_steps'),
                  ['gpu_count']
                ]
              : undefined
          }
          rules={fieldRules(field)}
        >
          {input}
        </Form.Item>
      </Col>
    );
  };

  const renderSection = (section: OptionSection) => {
    const fields = optionFields(recipe, section);
    if (!fields.length) return null;
    const title =
      section === 'recipe'
        ? `section.${recipeSectionTitle[recipe ?? '']}`
        : `section.${section}`;
    return (
      <section key={section}>
        <Typography.Title level={5} className="m-t-0 m-b-8">
          {t(title)}
        </Typography.Title>
        <Row gutter={12}>{fields.map(renderField)}</Row>
      </section>
    );
  };

  const lengthField =
    lengthMode === 'epochs' ? 'num_train_epochs' : ('max_steps' as const);
  const lengthRange = trainingLengthRange[lengthField];

  return (
    <>
      <Flex vertical gap="middle" className="m-b-16">
        <Flex gap="small" justify="space-between" align="start" wrap>
          <Flex vertical>
            <Typography.Title level={5} className="m-0">
              {t('title')}
            </Typography.Title>
            <Typography.Text type="secondary">
              {t('memoryHelp')}
            </Typography.Text>
          </Flex>
          <Button type="link" size="small" onClick={onReset}>
            {intl.formatMessage({ id: 'common.button.resetdefault' })}
          </Button>
        </Flex>
        <section>
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="length_mode"
                label={t('length')}
                tooltip={t('lengthHelp')}
              >
                <Segmented
                  block
                  onChange={(mode) => {
                    const field =
                      mode === 'epochs' ? 'num_train_epochs' : 'max_steps';
                    if (form.getFieldValue(field) == null) {
                      form.setFieldValue(
                        field,
                        mode === 'epochs' ? defaultEpochs : defaultMaxSteps
                      );
                    }
                  }}
                  options={[
                    { value: 'steps', label: t('lengthSteps') },
                    { value: 'epochs', label: t('lengthEpochs') }
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                key={lengthField}
                name={lengthField}
                label={t(lengthField)}
                tooltip={t(`${lengthField}Help`)}
                extra={t('range', {
                  min: formatNumber(lengthRange.min),
                  max: formatNumber(lengthRange.max)
                })}
                rules={[
                  {
                    required: true,
                    type: lengthField === 'max_steps' ? 'integer' : 'number',
                    ...lengthRange
                  }
                ]}
              >
                <InputNumber
                  {...lengthRange}
                  step={lengthField === 'max_steps' ? 1 : 0.5}
                  precision={lengthField === 'max_steps' ? 0 : undefined}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>
        </section>
        {renderSection('basic')}
        {renderSection('recipe')}
      </Flex>
      <Collapse
        className="m-b-16"
        activeKey={advancedOpen ? ['advanced'] : []}
        onChange={(keys) => onAdvancedOpenChange(keys.includes('advanced'))}
        items={[
          {
            key: 'advanced',
            label: t('advanced'),
            forceRender: true,
            children: (
              <Flex vertical gap="middle">
                {advancedSections.map(renderSection)}
              </Flex>
            )
          }
        ]}
      />
    </>
  );
}

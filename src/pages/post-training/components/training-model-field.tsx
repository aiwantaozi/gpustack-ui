import { SearchOutlined } from '@ant-design/icons';
import { BaseSelect } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, ConfigProvider, Flex, Input, Space, Typography } from 'antd';
import { useState } from 'react';
import {
  modelIdentifierMaxLength,
  type TrainingModelSelection
} from '../config/model-selection';
import TrainingModelBrowser from './training-model-browser';

interface Props {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
  label: string;
  configuredIds: string[];
  value?: TrainingModelSelection;
  onChange?: (value: TrainingModelSelection) => void;
}

export default function TrainingModelField({
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  'aria-required': required,
  label,
  configuredIds,
  value,
  onChange
}: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.job.modelSelection.${key}` });
  const { componentDisabled } = ConfigProvider.useConfig();
  const [browsing, setBrowsing] = useState(false);
  const source = value?.source;
  const location = value?.id ?? '';
  const sourceLabel = intl.formatMessage({ id: 'models.form.source' });
  const hub = source === 'huggingface' || source === 'modelscope';
  const hint =
    source === 'local_path' ? 'pathHelp' : hub ? 'hubHelp' : undefined;
  const hintId = hint && id && `${id}-source-help`;
  const inputProps = {
    id,
    'aria-describedby':
      [describedBy, hintId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': invalid,
    'aria-required': required
  };

  return (
    <Flex vertical gap="small">
      <Flex gap="small" wrap>
        <BaseSelect
          {...(!source ? inputProps : {})}
          aria-label={`${label} · ${sourceLabel}`}
          placeholder={sourceLabel}
          value={source}
          options={[
            ...(configuredIds.length
              ? [{ label: t('configured'), value: 'configured' }]
              : []),
            { label: 'Hugging Face', value: 'huggingface' },
            { label: 'ModelScope', value: 'modelscope' },
            { label: t('local'), value: 'local_path' }
          ]}
          style={{ flex: '0 0 156px' }}
          onChange={(next: TrainingModelSelection['source']) =>
            onChange?.({
              source: next,
              id: next === 'configured' ? configuredIds[0] : undefined
            })
          }
        />
        {source === 'configured' && configuredIds.length > 1 ? (
          <BaseSelect
            {...inputProps}
            showSearch={{ optionFilterProp: 'label' }}
            value={location}
            options={configuredIds.map((model) => ({
              label: model,
              value: model
            }))}
            style={{ flex: '1 1 200px', minWidth: 0 }}
            onChange={(model: string) => onChange?.({ source, id: model })}
          />
        ) : source ? (
          <Space.Compact style={{ flex: '1 1 200px', minWidth: 0 }}>
            <Input
              {...inputProps}
              value={location}
              title={source === 'configured' ? location : undefined}
              readOnly={source === 'configured'}
              placeholder={
                source === 'local_path' ? '/models/my-model' : 'owner/model'
              }
              maxLength={modelIdentifierMaxLength}
              onChange={(event) =>
                onChange?.({ source, id: event.target.value })
              }
            />
            {hub && (
              <Button
                icon={<SearchOutlined />}
                aria-label={intl.formatMessage(
                  { id: 'postTraining.job.modelSelection.browseFor' },
                  { model: label }
                )}
                onClick={() => setBrowsing(true)}
              >
                {t('browse')}
              </Button>
            )}
          </Space.Compact>
        ) : null}
      </Flex>
      {hint && (
        <Typography.Text type="secondary" id={hintId}>
          {t(hint)}
        </Typography.Text>
      )}
      {browsing && !componentDisabled && hub && (
        <TrainingModelBrowser
          key={source}
          source={source}
          role={label}
          onClose={() => setBrowsing(false)}
          onSelect={(model) => {
            onChange?.({ source, id: model });
            setBrowsing(false);
          }}
        />
      )}
    </Flex>
  );
}

import { PlusOutlined } from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Button, Flex, Typography } from 'antd';
import { useState } from 'react';
import type { JudgeConfig } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';
import JudgeEditor, { type JudgeDeploymentOption } from './judge-editor';

interface Props {
  id?: string;
  value?: JudgeConfig;
  onChange?: (judge?: JudgeConfig) => void;
  onOpen?: () => void;
  options: JudgeDeploymentOption[];
  excludedIds: (number | undefined)[];
  loading: boolean;
}

export default function JudgeField({
  id,
  value,
  onChange,
  onOpen,
  options,
  excludedIds,
  loading
}: Props) {
  const intl = useIntl();
  const t = useEvaluationText();
  const [open, setOpen] = useState(false);
  const deployment = options.find(({ value: id }) => id === value?.model_id);

  return (
    <>
      <Flex vertical gap="small">
        {value ? (
          <Typography.Text style={{ overflowWrap: 'anywhere' }}>
            <Typography.Text strong>{value.name}</Typography.Text>
            {' · '}
            {deployment?.label ?? `#${value.model_id}`}
          </Typography.Text>
        ) : (
          <Typography.Text type="secondary">{t('judgeHelp')}</Typography.Text>
        )}
        <Flex gap="small" wrap>
          <Button
            id={id}
            aria-label={t(value ? 'judgeEdit' : 'judgeAdd')}
            icon={value ? undefined : <PlusOutlined />}
            onClick={() => {
              onOpen?.();
              setOpen(true);
            }}
          >
            {value ? t('judgeEdit') : t('judgeAdd')}
          </Button>
          {value && (
            <Button type="text" onClick={() => onChange?.(undefined)}>
              {intl.formatMessage({ id: 'common.button.delete' })}
            </Button>
          )}
        </Flex>
      </Flex>
      {open && (
        <JudgeEditor
          value={value}
          options={options.filter(({ value }) => !excludedIds.includes(value))}
          loadingDeployments={loading}
          onClose={() => setOpen(false)}
          onSave={(judge) => {
            onChange?.(judge);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

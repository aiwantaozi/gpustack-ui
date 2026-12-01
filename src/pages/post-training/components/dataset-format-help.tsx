import { DownloadOutlined, FileTextOutlined } from '@ant-design/icons';
import { CopyButton, HighlightCode, useCoreUIContext } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, Flex, Modal, Tabs, Typography } from 'antd';
import { useState } from 'react';

const question = (content: string) => [{ role: 'user', content }];
const samples = [
  {
    key: 'sft',
    label: 'SFT',
    hint: 'job.sftHelp',
    row: {
      messages: [
        ...question('Is my card active?'),
        { role: 'assistant', content: 'Check the card status in your account.' }
      ]
    }
  },
  {
    key: 'dpo',
    label: 'DPO',
    hint: 'job.dpoHelp',
    row: {
      messages: question('How do I reset my password?'),
      chosen: 'On the sign-in page, select Forgot password.',
      rejected: 'Restart your device.'
    }
  },
  {
    key: 'grpo',
    label: 'GRPO',
    hint: 'job.grpoHelp',
    row: { messages: question('What is 12 + 7?'), answer: '19' }
  },
  {
    key: 'agentic',
    label: 'Agentic GRPO',
    hint: 'dataset.agenticHelp',
    row: {
      messages: question('Use the fact tools to find the price of lot HF-331.'),
      answer: '42917',
      facts: { hf331_price_cents: '42917' }
    }
  },
  {
    key: 'opd',
    label: 'OPD',
    hint: 'job.opdHelp',
    row: { messages: question('Explain why a leap year has 366 days.') }
  },
  {
    key: 'evaluation',
    label: '',
    hint: 'dataset.evaluationFormatHelp',
    row: {
      messages: question(
        'Classify “I did not receive my refund.” as JSON with an intent field.'
      ),
      answer: '{"intent":"refund_not_received"}',
      evaluation_method: 'json',
      group: 'refunds',
      critical: true
    }
  }
];

export default function DatasetFormatHelp() {
  const intl = useIntl();
  const { config } = useCoreUIContext();
  const [open, setOpen] = useState(false);
  const t = (key: string) => intl.formatMessage({ id: `postTraining.${key}` });
  const common = (key: string) =>
    intl.formatMessage({ id: `common.button.${key}` });

  return (
    <>
      <Button
        type="link"
        size="small"
        icon={<FileTextOutlined />}
        onClick={() => setOpen(true)}
      >
        {t('dataset.format')}
      </Button>
      <Modal
        open={open}
        title={t('dataset.format')}
        width={740}
        centered
        destroyOnHidden
        onCancel={() => setOpen(false)}
        footer={
          <Button onClick={() => setOpen(false)}>{common('close')}</Button>
        }
      >
        <Typography.Text type="secondary">{t('dataset.help')}</Typography.Text>
        {open && (
          <Tabs
            items={samples.map(({ key, label, hint, row }) => {
              const line = JSON.stringify(row) + '\n';
              return {
                key,
                label: label || t('dataset.evaluation_rows'),
                children: (
                  <Flex vertical gap="small">
                    {hint && (
                      <Typography.Text type="secondary">
                        {t(hint)}
                      </Typography.Text>
                    )}
                    {key === 'evaluation' && (
                      <Typography.Text type="secondary">
                        {t('dataset.evaluationCount')}
                      </Typography.Text>
                    )}
                    <Flex justify="flex-end" gap="small" wrap>
                      <CopyButton text={line} btnText={common('copy')} />
                      <Button
                        icon={<DownloadOutlined />}
                        href={`data:application/x-ndjson;charset=utf-8,${encodeURIComponent(line)}`}
                        download={`${key}.jsonl`}
                        size="small"
                      >
                        {common('download')}
                      </Button>
                    </Flex>
                    <HighlightCode
                      code={JSON.stringify(row, null, 2)}
                      lang="json"
                      theme={config.theme}
                      showHeader={false}
                      copyable={false}
                      xScrollable
                      height="260px"
                    />
                  </Flex>
                )
              };
            })}
          />
        )}
      </Modal>
    </>
  );
}

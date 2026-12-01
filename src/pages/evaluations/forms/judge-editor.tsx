import { formErrorMessage } from '@/pages/post-training/components/form-error';
import { CaretRightOutlined } from '@ant-design/icons';
import {
  BaseSelect,
  FormDrawer,
  ModalFooter,
  useAppUtils,
  useSubmitLock
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { useUnmount } from 'ahooks';
import {
  Alert,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Typography
} from 'antd';
import { useRef, useState, type ComponentRef } from 'react';
import JudgeResultView from '../components/judge-result';
import type { JudgeConfig, JudgeResult } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';
import { previewEvaluationJudge } from '../services/requests';

export interface JudgeDeploymentOption {
  value: number;
  label: string;
}

interface Props {
  value?: JudgeConfig;
  options: JudgeDeploymentOption[];
  loadingDeployments: boolean;
  onClose: () => void;
  onSave: (judge: JudgeConfig) => void;
}

interface JudgeDraft {
  judge: JudgeConfig;
  sample: { input: string; reference: string; output: string };
}

const variables = {
  messages: '{{messages}}',
  reference: '{{reference}}',
  output: '{{output}}'
};
const scoreFields = [
  ['min_score', 'judgeMin'],
  ['max_score', 'judgeMax'],
  ['pass_threshold', 'judgeThreshold']
] as const;

function normalizedJudge(judge: JudgeConfig): JudgeConfig {
  return { ...judge, name: judge.name.trim(), prompt: judge.prompt.trim() };
}

export default function JudgeEditor({
  value,
  options,
  loadingDeployments,
  onClose,
  onSave
}: Props) {
  const intl = useIntl();
  const t = useEvaluationText();
  const { getRuleMessage } = useAppUtils();
  const [form] = Form.useForm<JudgeDraft>();
  const promptRef = useRef<ComponentRef<typeof Input.TextArea>>(null);
  const trialRequest = useRef<AbortController>();
  const { guard, run, loading } = useSubmitLock();
  const [trial, setTrial] = useState<{
    result?: JudgeResult;
    error?: string;
  }>();
  useUnmount(() => trialRequest.current?.abort());

  const required = (key: string, action: 'input' | 'select' = 'input') => ({
    required: true,
    message: getRuleMessage(action, `evaluations.${key}`)
  });

  const insertVariable = (variable: string) => {
    const area = promptRef.current?.resizableTextArea?.textArea;
    const prompt = form.getFieldValue(['judge', 'prompt']) ?? '';
    const start = area?.selectionStart ?? prompt.length;
    const end = area?.selectionEnd ?? start;
    form.setFieldValue(
      ['judge', 'prompt'],
      `${prompt.slice(0, start)}${variable}${prompt.slice(end)}`
    );
    setTrial(undefined);
    if (area)
      requestAnimationFrame(() => {
        area.focus();
        area.setSelectionRange(
          start + variable.length,
          start + variable.length
        );
      });
  };

  const save = async () => {
    const draft = await form
      .validateFields([['judge']], { recursive: true })
      .catch(() => undefined);
    if (draft) onSave(normalizedJudge(draft.judge));
  };

  const preview = () =>
    guard(
      () =>
        void run(async () => {
          setTrial(undefined);
          const request = new AbortController();
          trialRequest.current = request;
          try {
            const draft = await form.validateFields().catch(() => undefined);
            if (!draft || request.signal.aborted) return;
            const result = await previewEvaluationJudge(
              normalizedJudge(draft.judge),
              {
                messages: [{ role: 'user', content: draft.sample.input }],
                reference: draft.sample.reference ?? '',
                output: draft.sample.output
              },
              request.signal
            );
            if (!request.signal.aborted) setTrial({ result });
          } catch (error) {
            if (!request.signal.aborted)
              setTrial({
                error: formErrorMessage(error, t('judgeTrialFailed'))
              });
          } finally {
            trialRequest.current = undefined;
          }
        })
    );

  return (
    <FormDrawer
      open
      width="min(1050px, 100vw)"
      title={t('judgeTitle')}
      onCancel={onClose}
      footer={
        <ModalFooter
          onCancel={onClose}
          onOk={() => void save()}
          okBtnProps={{ disabled: loading }}
          okText={intl.formatMessage({ id: 'common.button.save' })}
        />
      }
    >
      <Form<JudgeDraft>
        form={form}
        name="evaluationJudge"
        layout="vertical"
        disabled={loading}
        initialValues={{
          judge: value ?? {
            prompt: t('judgeDefaultPrompt', variables),
            min_score: 0,
            max_score: 5,
            pass_threshold: 3
          },
          sample: {
            input: t('judgeSampleDefaultInput'),
            reference: t('judgeSampleDefaultReference'),
            output: t('judgeSampleDefaultOutput')
          }
        }}
        onValuesChange={() => setTrial(undefined)}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Flex vertical gap="middle">
              <Card size="small" title={t('judgeRubric')}>
                <Form.Item
                  name={['judge', 'name']}
                  label={t('judgeName')}
                  rules={[{ ...required('judgeName'), whitespace: true }]}
                >
                  <Input maxLength={120} />
                </Form.Item>
                <Form.Item
                  name={['judge', 'model_id']}
                  label={t('judgeDeployment')}
                  extra={t('judgeDeploymentHelp')}
                  rules={[
                    required('judgeDeployment', 'select'),
                    {
                      validator: async (_, modelId?: number) => {
                        if (
                          modelId != null &&
                          !options.some(({ value }) => value === modelId)
                        )
                          throw new Error(t('judgeDeploymentUnavailable'));
                      }
                    }
                  ]}
                >
                  <BaseSelect
                    showSearch={{ optionFilterProp: 'label' }}
                    placeholder={t('selectDeployment')}
                    loading={loadingDeployments}
                    options={options}
                  />
                </Form.Item>
                <Form.Item
                  name={['judge', 'prompt']}
                  label={t('judgePrompt')}
                  rules={[{ ...required('judgePrompt'), whitespace: true }]}
                >
                  <Input.TextArea
                    ref={promptRef}
                    autoSize={{ minRows: 6, maxRows: 12 }}
                    maxLength={16384}
                    spellCheck={false}
                  />
                </Form.Item>
                <Flex vertical gap="small">
                  <Flex gap="small" align="center" wrap>
                    <Typography.Text type="secondary">
                      {t('judgeInsertVariables')}
                    </Typography.Text>
                    {Object.values(variables).map((variable) => (
                      <Button
                        key={variable}
                        size="small"
                        onClick={() => insertVariable(variable)}
                      >
                        <code>{variable}</code>
                      </Button>
                    ))}
                  </Flex>
                  <Typography.Text type="secondary">
                    {t('judgeVariablesHelp')}
                  </Typography.Text>
                </Flex>
              </Card>
              <Card size="small" title={t('judgeScoring')}>
                <Row gutter={12}>
                  {scoreFields.map(([field, label]) => (
                    <Col xs={24} sm={8} key={field}>
                      <Form.Item
                        name={['judge', field]}
                        label={t(label)}
                        dependencies={
                          field === 'min_score'
                            ? []
                            : [
                                ['judge', 'min_score'],
                                ['judge', 'max_score']
                              ].filter(([, name]) => name !== field)
                        }
                        rules={[
                          required(label),
                          ({ getFieldValue }) => ({
                            validator: async (_, score?: number | null) => {
                              const min = getFieldValue(['judge', 'min_score']);
                              const max = getFieldValue(['judge', 'max_score']);
                              if (score == null || min == null) return;
                              if (field === 'max_score' && score <= min)
                                throw new Error(t('judgeRangeInvalid'));
                              if (
                                field === 'pass_threshold' &&
                                max != null &&
                                max > min &&
                                (score < min || score > max)
                              )
                                throw new Error(t('numberRange', { min, max }));
                            }
                          })
                        ]}
                      >
                        <InputNumber style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                  ))}
                </Row>
                <Typography.Text type="secondary">
                  {t('judgeThresholdHelp')}
                </Typography.Text>
              </Card>
            </Flex>
          </Col>
          <Col xs={24} md={10}>
            <Card size="small" title={t('judgeSample')}>
              <Form.Item
                name={['sample', 'input']}
                label={t('judgeSampleInput')}
                rules={[{ ...required('judgeSampleInput'), whitespace: true }]}
              >
                <Input.TextArea
                  autoSize={{ minRows: 2, maxRows: 5 }}
                  maxLength={16384}
                />
              </Form.Item>
              <Form.Item name={['sample', 'reference']} label={t('reference')}>
                <Input.TextArea
                  autoSize={{ minRows: 2, maxRows: 5 }}
                  maxLength={16384}
                />
              </Form.Item>
              <Form.Item
                name={['sample', 'output']}
                label={t('judgeSampleOutput')}
                rules={[{ ...required('judgeSampleOutput'), whitespace: true }]}
              >
                <Input.TextArea
                  autoSize={{ minRows: 3, maxRows: 8 }}
                  maxLength={32768}
                />
              </Form.Item>
              <Flex vertical gap="small">
                <Button
                  block
                  icon={<CaretRightOutlined />}
                  loading={loading}
                  onClick={preview}
                >
                  {t('judgeRunTrial')}
                </Button>
                <div aria-live="polite">
                  {trial?.error && (
                    <Alert showIcon type="error" message={trial.error} />
                  )}
                  {trial?.result && <JudgeResultView result={trial.result} />}
                </div>
              </Flex>
            </Card>
          </Col>
        </Row>
      </Form>
    </FormDrawer>
  );
}

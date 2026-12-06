import { useIntl } from '@umijs/max';
import { Descriptions, Flex, Typography } from 'antd';
import {
  advancedSections,
  allOptionFields,
  basicSections,
  optionFields,
  optionMessageId,
  type OptionField,
  type OptionSection
} from '../config/training-options';
import type { AnyTrainingOptions, TrainingJob } from '../config/types';

const recipeSectionTitle: Record<string, string> = {
  dpo: 'dpo',
  grpo: 'grpo',
  'agentic-grpo': 'grpo',
  opd: 'opd'
};

/** Read-only view of the resolved training options recorded on a job. */
export default function TrainingOptionsSummary({ job }: { job: TrainingJob }) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.options.${id}` });
  const options: Partial<AnyTrainingOptions> | null | undefined =
    job.training_options ?? job.dpo_options ?? job.opd_options;
  if (!options) return null;

  const format = (key: string, value: unknown) => {
    if (value === null || value === undefined) {
      return key === 'eval_steps' ? t('sameAsSave') : '—';
    }
    if (typeof value === 'boolean') return t(value ? 'on' : 'off');
    if (typeof value === 'number') {
      return intl.formatNumber(value, {
        maximumSignificantDigits: 15,
        useGrouping: false
      });
    }
    return Array.isArray(value) ? value.join(', ') : String(value);
  };
  const item = (field: OptionField) => ({
    key: field.key,
    label: intl.formatMessage({ id: optionMessageId(field) }),
    children: format(field.key, options[field.key])
  });
  const known = new Set<string>([
    'num_train_epochs',
    ...allOptionFields(job.recipe).map(({ key }) => key)
  ]);
  const sections = [...basicSections, ...advancedSections]
    .map((section: OptionSection) => ({
      section,
      fields: optionFields(job.recipe, section).filter(
        (field) => field.key in options
      )
    }))
    .filter(({ fields }) => fields.length);
  // Keys from a newer server stay visible under their raw names.
  const others = Object.entries(options).filter(([key]) => !known.has(key));

  return (
    <>
      <Typography.Title level={5} className="m-t-0">
        {t('title')}
      </Typography.Title>
      <Flex vertical gap="middle">
        {sections.map(({ section, fields }) => (
          <Descriptions
            key={section}
            title={t(
              section === 'recipe'
                ? `section.${recipeSectionTitle[job.recipe] ?? 'other'}`
                : `section.${section}`
            )}
            size="small"
            bordered
            column={{ xs: 1, sm: 2, lg: 3 }}
            items={fields.map(item)}
          />
        ))}
        {others.length > 0 && (
          <Descriptions
            title={t('section.other')}
            size="small"
            bordered
            column={{ xs: 1, sm: 2, lg: 3 }}
            items={others.map(([key, value]) => ({
              key,
              label: key,
              children: format(key, value)
            }))}
          />
        )}
      </Flex>
    </>
  );
}

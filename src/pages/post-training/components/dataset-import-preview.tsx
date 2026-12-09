import {
  AutoTooltip,
  BaseSelect,
  HighlightCode,
  Table,
  useCoreUIContext
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Col, Flex, Row, Switch, Tabs, Typography } from 'antd';
import {
  mappedFields,
  suggestColumnMapping,
  type ColumnMapping,
  type DatasetFile
} from '../config/dataset-import';
import type { TrainingRow } from '../config/types';

interface Props {
  dataset: DatasetFile;
  mapping?: ColumnMapping;
  rows?: TrainingRow[];
  /** False for files uploaded unparsed, whose columns cannot be remapped. */
  mappable?: boolean;
  disabled?: boolean;
  onMappingChange: (mapping?: ColumnMapping) => void;
}

function displayCell(value: unknown): string {
  const text =
    typeof value === 'string' ? value : (JSON.stringify(value) ?? '—');
  return text.length > 1024 ? `${text.slice(0, 1024)}…` : text;
}

export default function DatasetImportPreview({
  dataset,
  mapping,
  rows,
  mappable = true,
  disabled,
  onMappingChange
}: Props) {
  const intl = useIntl();
  const { config } = useCoreUIContext();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.import.${key}` });
  const options = dataset.columns.map((column) => ({
    value: column,
    label: column
  }));
  const visibleColumns = dataset.columns.slice(0, 12);
  const rawRows = dataset.records.slice(0, 5);
  const mapped = rows?.[0];
  const sample = mapped ? JSON.stringify(mapped, null, 2) : '';
  return (
    <Flex vertical gap="small">
      {mappable && !dataset.toolUseGame && (
        <Flex align="center" gap="small">
          <Switch
            aria-label={t('mapColumns')}
            size="small"
            checked={!!mapping}
            disabled={disabled}
            onChange={(checked) =>
              onMappingChange(
                checked ? suggestColumnMapping(dataset) : undefined
              )
            }
          />
          <Typography.Text>{t('mapColumns')}</Typography.Text>
        </Flex>
      )}
      {mapping && (
        <Row gutter={[12, 12]}>
          {mappedFields.map((field) => (
            <Col key={field} xs={24} sm={12}>
              <Flex vertical gap="small">
                <Typography.Text>{t(`mapping.${field}`)}</Typography.Text>
                <BaseSelect
                  aria-label={t(`mapping.${field}`)}
                  allowClear
                  showSearch={{ optionFilterProp: 'label' }}
                  options={options}
                  value={mapping[field]}
                  placeholder={t('selectColumn')}
                  disabled={disabled}
                  onChange={(column) =>
                    onMappingChange({ ...mapping, [field]: column })
                  }
                />
              </Flex>
            </Col>
          ))}
        </Row>
      )}
      <Tabs
        size="small"
        items={[
          {
            key: 'original',
            label: t('originalPreview'),
            children: (
              <Flex vertical gap="small">
                <Typography.Text type="secondary">
                  {intl.formatMessage(
                    { id: 'postTraining.dataset.import.previewCount' },
                    { count: rawRows.length, total: dataset.records.length }
                  )}
                </Typography.Text>
                {dataset.columns.length > visibleColumns.length && (
                  <Typography.Text type="secondary">
                    {t('previewColumns')}
                  </Typography.Text>
                )}
                <Table
                  rowKey="index"
                  dataSource={rawRows}
                  loading={false}
                  loadend
                  scroll={{ x: true }}
                  columns={visibleColumns.map((column) => ({
                    title: column,
                    dataIndex: column,
                    minWidth: 148,
                    render: (_, row) => (
                      <AutoTooltip>
                        {displayCell(row.values[column])}
                      </AutoTooltip>
                    )
                  }))}
                />
              </Flex>
            )
          },
          {
            key: 'mapped',
            label: t('mappedPreview'),
            children: mapped ? (
              <Flex vertical gap="small">
                <Typography.Text type="secondary">
                  {t('mappedSample')}
                </Typography.Text>
                <HighlightCode
                  code={
                    sample.length > 12000
                      ? `${sample.slice(0, 12000)}…`
                      : sample
                  }
                  lang="json"
                  theme={config.theme}
                  showHeader={false}
                  copyable={false}
                  xScrollable
                  height="240px"
                />
              </Flex>
            ) : (
              <Typography.Text type="secondary">
                {t('noMappedPreview')}
              </Typography.Text>
            )
          }
        ]}
      />
    </Flex>
  );
}

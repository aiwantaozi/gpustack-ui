import { SearchOutlined } from '@ant-design/icons';
import { BaseSelect, ThemeTag } from '@gpustack/core-ui';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Empty,
  Flex,
  Input,
  Row,
  Spin,
  Typography
} from 'antd';
import { useState } from 'react';
import type { Benchmark } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';

interface Props {
  id?: string;
  benchmarks?: Benchmark[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  value?: string[];
  onChange?: (ids: string[]) => void;
}

export default function BenchmarkPicker({
  id,
  benchmarks,
  loading,
  failed,
  onRetry,
  value = [],
  onChange
}: Props) {
  const t = useEvaluationText();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>();
  const categories = [
    ...new Set(benchmarks?.map((item) => item.category))
  ].sort();
  const categoryLabel = (name: string) =>
    ['instruction-following', 'math', 'knowledge', 'medicine'].includes(name)
      ? t(`category.${name}`)
      : name;
  const search = query.trim().toLocaleLowerCase();
  const visible = benchmarks?.filter(
    (item) =>
      (!category || item.category === category) &&
      [item.name, item.id, categoryLabel(item.category), item.description].some(
        (text) => text.toLocaleLowerCase().includes(search)
      )
  );

  return (
    <Flex id={id} vertical gap="middle">
      <Row gutter={[12, 12]}>
        <Col xs={24} sm={14}>
          <Input
            prefix={<SearchOutlined />}
            aria-label={t('searchBenchmarks')}
            placeholder={t('searchBenchmarks')}
            allowClear
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Col>
        <Col xs={24} sm={10}>
          <BaseSelect
            aria-label={t('benchmarkCategory')}
            placeholder={t('allCategories')}
            allowClear
            style={{ width: '100%' }}
            value={category}
            options={categories.map((name) => ({
              label: categoryLabel(name),
              value: name
            }))}
            onChange={setCategory}
          />
        </Col>
      </Row>
      <Flex justify="space-between" gap="small" wrap role="status">
        <Typography.Text type="secondary">
          {t('visibleBenchmarks', { count: visible?.length ?? 0 })}
        </Typography.Text>
        <Typography.Text strong>
          {t('selectedBenchmarks', { count: value.length })}
        </Typography.Text>
      </Flex>
      {failed && (
        <Alert
          type="error"
          showIcon
          message={t('loadBenchmarksFailed')}
          action={
            <Button size="small" onClick={onRetry}>
              {t('retry')}
            </Button>
          }
        />
      )}
      {loading && <Spin size="small" />}
      {visible?.length === 0 && !loading && !failed && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={t(
            benchmarks?.length ? 'noBenchmarksMatch' : 'noBenchmarks'
          )}
        />
      )}
      {!!visible?.length && (
        <Row gutter={[12, 12]}>
          {visible.map((item) => (
            <Col key={item.id} xs={24} xl={12}>
              <Card size="small" style={{ height: '100%' }}>
                <Flex vertical gap="small">
                  <Checkbox
                    checked={value.includes(item.id)}
                    onChange={({ target }) =>
                      onChange?.(
                        target.checked
                          ? [...value, item.id]
                          : value.filter((selected) => selected !== item.id)
                      )
                    }
                  >
                    <Typography.Text strong>{item.name}</Typography.Text>
                  </Checkbox>
                  <Flex gap="small" align="center" wrap>
                    <ThemeTag>{categoryLabel(item.category)}</ThemeTag>
                    <Typography.Text type="secondary" title={item.version}>
                      {item.version.replace(
                        /@([a-f0-9]{8})[a-f0-9]{32}$/,
                        '@$1'
                      )}
                    </Typography.Text>
                    <Typography.Text type="secondary">
                      {t('caseCount', { count: item.count })}
                    </Typography.Text>
                  </Flex>
                  <Typography.Text type="secondary">
                    {item.description}
                  </Typography.Text>
                </Flex>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Flex>
  );
}

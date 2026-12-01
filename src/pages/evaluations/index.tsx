import PageBox from '@/pages/_components/page-box';
import useVisibleRefresh from '@/pages/post-training/services/use-visible-refresh';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { NoResult, Table } from '@gpustack/core-ui';
import { useIntl, useNavigate } from '@umijs/max';
import { useDebounce } from 'ahooks';
import { Alert, Button, Flex, Input } from 'antd';
import { useState } from 'react';
import { createEvaluationPath } from './config';
import type { ListItem } from './config/types';
import useEvaluationColumns from './hooks/use-evaluation-columns';
import useEvaluationText from './hooks/use-evaluation-text';
import { fetchEvaluationTasks } from './services/requests';

const pageSize = 20;

export default function Evaluations() {
  const intl = useIntl();
  const t = useEvaluationText();
  const navigate = useNavigate();
  const [query, setQuery] = useState({ page: 1, search: '' });
  const search = useDebounce(query.search.trim(), { wait: 250 });
  const key = JSON.stringify([query.page, search]);
  const [list, setList] = useState<{
    key: string;
    items: ListItem[];
    total: number;
    failed: boolean;
  }>();
  const current =
    list?.key === key && query.search.trim() === search ? list : undefined;
  const columns = useEvaluationColumns();
  const { reload } = useVisibleRefresh(key, async (signal) => {
    if (query.search.trim() !== search) return;
    try {
      const { items, pagination } = await fetchEvaluationTasks(
        query.page,
        pageSize,
        search,
        signal
      );
      if (!signal.aborted)
        setList({ key, items, total: pagination.total, failed: false });
    } catch {
      if (!signal.aborted) {
        setList((previous) =>
          previous?.key === key
            ? { ...previous, failed: true }
            : { key, items: [], total: 0, failed: true }
        );
      }
    }
  });

  return (
    <PageBox>
      <Flex vertical gap="middle">
        <Flex justify="space-between" gap="middle" align="center" wrap>
          <Input
            allowClear
            maxLength={120}
            aria-label={t('searchTasks')}
            placeholder={t('searchTasks')}
            value={query.search}
            onChange={(event) =>
              setQuery({ page: 1, search: event.target.value })
            }
            style={{ width: 260, maxWidth: '100%' }}
          />
          <Flex gap="small" wrap>
            <Button icon={<ReloadOutlined />} onClick={() => void reload()}>
              {intl.formatMessage({ id: 'common.button.refresh' })}
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate(createEvaluationPath)}
            >
              {t('create')}
            </Button>
          </Flex>
        </Flex>
        {current?.failed && (
          <Alert type="error" showIcon message={t('loadTasksFailed')} />
        )}
        <Table
          rowKey="id"
          columns={columns}
          dataSource={current?.items ?? []}
          loading={!current}
          loadend={!!current}
          scroll={{ x: true }}
          empty={
            current?.failed ? undefined : (
              <NoResult description={t(search ? 'noTasksMatch' : 'noTasks')} />
            )
          }
          pagination={{
            current: query.page,
            total: current?.total ?? 0,
            pageSize,
            showSizeChanger: false,
            hideOnSinglePage: true,
            onChange: (page) => setQuery({ page, search: query.search })
          }}
        />
      </Flex>
    </PageBox>
  );
}

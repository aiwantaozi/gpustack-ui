import { ResponsiveFilterBar } from '@/components/responsive-filters';
import PageBox from '@/pages/_components/page-box';
import { formErrorMessage } from '@/pages/post-training/components/form-error';
import useVisibleRefresh from '@/pages/post-training/services/use-visible-refresh';
import { readResponseError } from '@/utils/download-stream';
import { NoResult, Table, useSubmitLock } from '@gpustack/core-ui';
import { useLocation, useNavigate } from '@umijs/max';
import { useDebounce, useUnmountedRef } from 'ahooks';
import { Alert, App } from 'antd';
import { useState } from 'react';
import {
  createEvaluationPath,
  evaluationPath,
  readEvaluationsListQuery,
  reuseEvaluationPath,
  type EvaluationListQuery
} from './config';
import type { EvaluationTaskAction } from './config/task-actions';
import type { ListItem } from './config/types';
import useEvaluationColumns from './hooks/use-evaluation-columns';
import useEvaluationText from './hooks/use-evaluation-text';
import {
  cancelEvaluationTask,
  downloadEvaluationCases,
  fetchEvaluationTasks
} from './services/requests';

const pageSize = 20;

export default function Evaluations() {
  const { search } = useLocation();
  const query = readEvaluationsListQuery(new URLSearchParams(search));
  return <EvaluationList key={search} initialQuery={query} />;
}

function EvaluationList({
  initialQuery
}: {
  initialQuery: EvaluationListQuery;
}) {
  const t = useEvaluationText();
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const unmounted = useUnmountedRef();
  const { loading: downloading, run: runDownload } = useSubmitLock();
  const [query, setQuery] = useState(initialQuery);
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
  const { reload, cancel } = useVisibleRefresh(key, async (signal) => {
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
  const confirmCancellation = (task: ListItem) => {
    modal.confirm({
      title: t('cancelConfirm'),
      content: task.name,
      okText: t('cancelTask'),
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const updated = await cancelEvaluationTask(task.id);
          if (unmounted.current) return;
          cancel();
          setList(
            (previous) =>
              previous && {
                ...previous,
                items: previous.items.map((item) =>
                  item.id === task.id ? updated : item
                )
              }
          );
        } catch (error) {
          void message.error(formErrorMessage(error, t('cancelFailed')));
        } finally {
          if (!unmounted.current) void reload();
        }
      }
    });
  };
  const handleAction = (action: EvaluationTaskAction, task: ListItem) => {
    switch (action) {
      case 'logs':
        navigate(evaluationPath(task.id, query, 'logs'));
        break;
      case 'reuse':
        navigate(reuseEvaluationPath(task.id, query));
        break;
      case 'download':
        void runDownload(async () => {
          try {
            await downloadEvaluationCases(task.id, {}, 'evidence');
          } catch (error) {
            const detail = await readResponseError(error);
            void message.error(detail || t('downloadCasesFailed'));
          }
        });
        break;
      case 'cancel':
        confirmCancellation(task);
        break;
    }
  };
  const columns = useEvaluationColumns(query, handleAction, downloading);

  return (
    <PageBox>
      <ResponsiveFilterBar
        inputHolder={t('searchTasks')}
        widths={{ input: 200 }}
        inputProps={{
          value: query.search,
          maxLength: 120,
          'aria-label': t('searchTasks')
        }}
        handleInputChange={(event) =>
          setQuery({ page: 1, search: event.target.value })
        }
        handleSearch={() => void reload()}
        handleClickPrimary={() => navigate(createEvaluationPath)}
        buttonText={t('create')}
      />
      {current?.failed && (
        <Alert
          type="error"
          showIcon
          message={t('loadTasksFailed')}
          className="m-b-16"
        />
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
    </PageBox>
  );
}

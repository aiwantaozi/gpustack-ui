import {
  listCreatedAtColumn,
  listOperationColumn
} from '@/pages/_components/list-table-columns';
import {
  AutoTooltip,
  ThemeTag,
  type TableColumnProps
} from '@gpustack/core-ui';
import { Link, useIntl } from '@umijs/max';
import TaskActions from '../components/task-actions';
import TaskStatus from '../components/task-status';
import {
  deploymentPath,
  evaluationPath,
  type EvaluationListQuery
} from '../config';
import type { EvaluationTaskAction } from '../config/task-actions';
import type { ListItem } from '../config/types';
import useEvaluationText from './use-evaluation-text';

export default function useEvaluationColumns(
  query: EvaluationListQuery,
  onAction: (action: EvaluationTaskAction, task: ListItem) => void,
  downloading: boolean
): TableColumnProps[] {
  const intl = useIntl();
  const t = useEvaluationText();
  return [
    {
      title: intl.formatMessage({ id: 'common.table.name' }),
      dataIndex: 'name',
      minWidth: 200,
      span: 2.5,
      render: (name: string, task: ListItem) => (
        <AutoTooltip ghost title={name}>
          <Link to={evaluationPath(task.id, query)}>{name}</Link>
        </AutoTooltip>
      )
    },
    {
      title: t('mode'),
      dataIndex: 'mode',
      minWidth: 120,
      render: (mode: ListItem['mode']) => <ThemeTag>{t(mode)}</ThemeTag>
    },
    {
      title: t('target'),
      dataIndex: 'model_id',
      minWidth: 190,
      span: 2.5,
      render: (id: number, task: ListItem) => (
        <AutoTooltip ghost title={task.model_name ?? `#${id}`}>
          <Link to={deploymentPath(id)}>{task.model_name ?? `#${id}`}</Link>
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'common.table.status' }),
      dataIndex: 'state',
      minWidth: 110,
      render: (_: string, task: ListItem) => <TaskStatus task={task} />
    },
    {
      title: t('progress'),
      dataIndex: 'completed_cases',
      minWidth: 125,
      render: (completed: number, task: ListItem) =>
        t('progressCount', { completed, total: task.case_count })
    },
    {
      ...listCreatedAtColumn,
      title: intl.formatMessage({ id: 'common.table.createTime' })
    },
    {
      ...listOperationColumn,
      title: intl.formatMessage({ id: 'common.table.operation' }),
      render: (_: unknown, task: ListItem) => (
        <TaskActions
          task={task}
          onAction={onAction}
          downloading={downloading}
        />
      )
    }
  ];
}

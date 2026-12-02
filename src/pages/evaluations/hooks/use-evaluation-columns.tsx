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
      minWidth: 180,
      render: (name: string, task: ListItem) => (
        <AutoTooltip ghost title={name}>
          <Link to={evaluationPath(task.id, query)}>{name}</Link>
        </AutoTooltip>
      )
    },
    {
      title: t('mode'),
      dataIndex: 'mode',
      minWidth: 150,
      render: (mode: ListItem['mode']) => <ThemeTag>{t(mode)}</ThemeTag>
    },
    {
      title: t('target'),
      dataIndex: 'model_id',
      minWidth: 170,
      render: (id: number, task: ListItem) => (
        <AutoTooltip ghost title={task.model_name ?? `#${id}`}>
          <Link to={deploymentPath(id)}>{task.model_name ?? `#${id}`}</Link>
        </AutoTooltip>
      )
    },
    {
      title: intl.formatMessage({ id: 'common.table.status' }),
      dataIndex: 'state',
      minWidth: 120,
      render: (_: string, task: ListItem) => <TaskStatus task={task} />
    },
    {
      title: t('progress'),
      dataIndex: 'completed_cases',
      minWidth: 140,
      render: (completed: number, task: ListItem) =>
        t('progressCount', { completed, total: task.case_count })
    },
    {
      title: t('createdAt'),
      dataIndex: 'created_at',
      minWidth: 150,
      render: (date: string) =>
        intl.formatDate(date, { dateStyle: 'short', timeStyle: 'short' })
    },
    {
      title: t('action'),
      dataIndex: 'action',
      align: 'right',
      minWidth: 104,
      width: 104,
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

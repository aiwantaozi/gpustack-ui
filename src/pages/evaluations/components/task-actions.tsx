import {
  DownloadOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  StopOutlined
} from '@ant-design/icons';
import { DropdownActions, IconFont } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button } from 'antd';
import {
  evaluationTaskActions,
  type EvaluationTaskAction
} from '../config/task-actions';
import type { ListItem } from '../config/types';
import useEvaluationText from '../hooks/use-evaluation-text';

const actions = {
  logs: { label: 'logs.tab', icon: <FileTextOutlined /> },
  cancel: { label: 'cancelTask', icon: <StopOutlined /> },
  reuse: { label: 'reuse.action', icon: <ExperimentOutlined /> },
  download: { label: 'downloadCases', icon: <DownloadOutlined /> }
};

export default function TaskActions({
  task,
  onAction,
  downloading
}: {
  task: ListItem;
  onAction: (action: EvaluationTaskAction, task: ListItem) => void;
  downloading: boolean;
}) {
  const intl = useIntl();
  const t = useEvaluationText();
  return (
    <DropdownActions
      placement="bottomRight"
      trigger={['click']}
      menu={{
        items: evaluationTaskActions(task).map((key) => ({
          key,
          icon: actions[key].icon,
          label: t(actions[key].label),
          danger: key === 'cancel',
          disabled: key === 'download' && downloading
        })),
        onClick: ({ key, domEvent }) => {
          domEvent.stopPropagation();
          onAction(key as EvaluationTaskAction, task);
        }
      }}
    >
      <Button
        icon={<IconFont type="icon-more" />}
        size="small"
        type="text"
        aria-label={intl.formatMessage({ id: 'common.button.more' })}
      />
    </DropdownActions>
  );
}

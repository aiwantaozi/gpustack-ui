import {
  DownloadOutlined,
  ExperimentOutlined,
  StopOutlined
} from '@ant-design/icons';
import { DropdownButtons, IconFont } from '@gpustack/core-ui';
import {
  evaluationTaskActions,
  type EvaluationTaskAction
} from '../config/task-actions';
import type { ListItem } from '../config/types';

const actions = {
  logs: { label: 'evaluations.logs.tab', icon: <IconFont type="icon-logs" /> },
  cancel: { label: 'evaluations.cancelTask', icon: <StopOutlined /> },
  reuse: { label: 'evaluations.reuse.action', icon: <ExperimentOutlined /> },
  download: { label: 'evaluations.downloadCases', icon: <DownloadOutlined /> }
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
  return (
    <DropdownButtons
      variant="outlined"
      trigger={['click']}
      items={evaluationTaskActions(task).map((key) => ({
        ...actions[key],
        key,
        danger: key === 'cancel',
        disabled: key === 'download' && downloading
      }))}
      onSelect={(key: EvaluationTaskAction) => onAction(key, task)}
    />
  );
}

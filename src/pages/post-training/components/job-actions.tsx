import {
  CopyOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  PlayCircleOutlined,
  RocketOutlined,
  StopOutlined
} from '@ant-design/icons';
import { DropdownButtons, IconFont } from '@gpustack/core-ui';
import {
  jobActions,
  trainingArtifactPath,
  type JobAction
} from '../config/job-actions';
import type { TrainingJob } from '../config/types';

const actions = {
  deploy: { label: 'postTraining.deployment.action', icon: <RocketOutlined /> },
  download: {
    label: 'postTraining.job.downloadArtifact',
    icon: <DownloadOutlined />
  },
  logs: {
    label: 'postTraining.logs.title',
    icon: <IconFont type="icon-logs" />
  },
  copy: { label: 'postTraining.job.copy', icon: <CopyOutlined /> },
  evaluate: { label: 'evaluations.create', icon: <ExperimentOutlined /> },
  cancel: { label: 'postTraining.job.cancel', icon: <StopOutlined /> },
  resume: { label: 'postTraining.job.resume', icon: <PlayCircleOutlined /> }
};

export default function JobActions({
  job,
  onAction
}: {
  job: TrainingJob;
  onAction: (action: Exclude<JobAction, 'download'>, job: TrainingJob) => void;
}) {
  const items = [
    'logs' as const,
    ...jobActions(job).filter((key) => key !== 'logs')
  ].map((key) => ({
    key,
    ...actions[key],
    danger: key === 'cancel'
  }));

  const handleSelect = (key: JobAction) => {
    if (key === 'download') {
      const link = document.createElement('a');
      link.href = trainingArtifactPath(job.id);
      link.download = '';
      link.click();
    } else {
      onAction(key, job);
    }
  };

  return (
    <DropdownButtons
      items={items}
      trigger={['click']}
      onSelect={handleSelect}
    />
  );
}

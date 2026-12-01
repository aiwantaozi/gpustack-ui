import {
  CopyOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  RocketOutlined,
  StopOutlined
} from '@ant-design/icons';
import { DropdownActions, IconFont } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button } from 'antd';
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
  logs: { label: 'postTraining.logs.title', icon: <FileTextOutlined /> },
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
  const intl = useIntl();
  const items = jobActions(job).map((key) => {
    const { label, icon } = actions[key];
    return {
      key,
      icon,
      danger: key === 'cancel',
      label: intl.formatMessage({ id: label })
    };
  });

  return (
    <DropdownActions
      placement="bottomRight"
      trigger={['click']}
      menu={{
        items,
        onClick: ({ key, domEvent }) => {
          domEvent.stopPropagation();
          if (key === 'download') {
            const link = document.createElement('a');
            link.href = trainingArtifactPath(job.id);
            link.download = '';
            link.click();
          } else {
            onAction(key as Exclude<JobAction, 'download'>, job);
          }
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

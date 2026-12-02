import { AutoTooltip } from '@gpustack/core-ui';
import dayjs from 'dayjs';

export const listCreatedAtColumn = {
  dataIndex: 'created_at',
  key: 'created_at',
  width: 180,
  render: (value: string | number) => (
    <AutoTooltip ghost>
      {dayjs(value).format('YYYY-MM-DD HH:mm:ss')}
    </AutoTooltip>
  )
};

export const listOperationColumn = {
  dataIndex: 'operation',
  key: 'operation',
  width: 116
};

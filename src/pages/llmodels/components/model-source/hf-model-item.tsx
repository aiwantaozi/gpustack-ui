import { formatNumber } from '@/utils';
import { DownloadOutlined, HeartOutlined } from '@ant-design/icons';
import { IconFont } from '@gpustack/core-ui';
import classNames from 'classnames';
import dayjs from 'dayjs';
import React from 'react';
import { modelSourceMap } from '../../config';
import { EvaluateResult } from '../../config/types';
import '../../style/hf-model-item.less';
import IncompatiableInfo from '../incompatiable-info';

interface HFModelItemProps {
  title: string;
  downloads?: number | null;
  likes?: number | null;
  task?: string;
  updatedAt?: string | null;
  active: boolean;
  source?: string;
  tags?: string[];
  evaluateResult?: EvaluateResult;
  isEvaluating?: boolean;
}

const HFModelItem: React.FC<HFModelItemProps> = (props) => {
  const { downloads, evaluateResult, isEvaluating, likes, updatedAt } = props;
  const updated = updatedAt ? dayjs(updatedAt) : undefined;

  return (
    <div
      className={classNames('hf-model-item', {
        active: props.active
      })}
    >
      <div className="title">
        <IconFont
          type={
            props.source === modelSourceMap.huggingface_value
              ? 'icon-huggingface1'
              : 'icon-modelscope_light'
          }
          className="m-r-5"
          style={{ color: 'var(--ant-color-text-tertiary)', fontSize: 16 }}
        />
        {props.title}
      </div>
      <div className="info">
        <div className="info-item">
          {updated?.isValid() && <span>{dayjs().to(updated)}</span>}
          {likes != null && (
            <span className="flex-center">
              <HeartOutlined className="m-r-5" />
              {likes}
            </span>
          )}
          {downloads != null && (
            <span className="flex-center">
              <DownloadOutlined className="m-r-5" />
              {formatNumber(downloads)}
            </span>
          )}
        </div>
        {
          <IncompatiableInfo
            data={evaluateResult}
            isEvaluating={isEvaluating}
          ></IncompatiableInfo>
        }
      </div>
    </div>
  );
};

export default HFModelItem;

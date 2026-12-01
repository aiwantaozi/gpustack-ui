import hotkeys from '@/config/hotkeys';
import { SearchOutlined } from '@ant-design/icons';
import { IconFont } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, Input } from 'antd';
import React, { useRef } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import styled from 'styled-components';
import { modelSourceMap, modelSourceValueMap } from '../../config';

const SearchInputWrapper = styled.div`
  position: relative;
  width: 100%;
`;
const Holder = styled.div`
  pointer-events: none;
  position: absolute;
  top: 13px;
  left: 34px;
  color: var(--ant-color-text-quaternary);
  font-size: var(--font-size-small);
  z-index: 10;
  kbd {
    border: 1px solid var(--ant-color-border);
    border-radius: 3px;
    padding: 0 2px;
  }
`;
const SearchInput: React.FC<{
  modelSource: string;
  onChange: (e: any) => void;
  onSearch: (e: any) => void;
  onSearchClick?: () => void;
  placeholder?: React.ReactNode;
  ariaLabel?: string;
  maxLength?: number;
}> = (props) => {
  const { onSearch, onChange, onSearchClick, modelSource, placeholder } = props;
  const intl = useIntl();
  const inputRef = useRef<any>(null);
  const [isFocused, setIsFocused] = React.useState(false);
  const [value, setValue] = React.useState('');

  useHotkeys(hotkeys.FOCUS, (e: any) => {
    e.preventDefault();
    inputRef.current?.focus?.();
  });

  const handleOnChange = (e: any) => {
    setValue(e.target.value);
    onChange(e);
  };

  const searchIcon = (
    <SearchOutlined
      className="font-size-16"
      style={{ color: 'var(--ant-color-text-placeholder)' }}
    />
  );

  return (
    <SearchInputWrapper>
      <Input
        ref={inputRef}
        aria-label={props.ariaLabel}
        maxLength={props.maxLength}
        onPressEnter={onSearch}
        onChange={handleOnChange}
        onFocus={(e) => {
          setIsFocused(true);
          e.stopPropagation();
        }}
        onBlur={(e) => {
          setIsFocused(false);
          e.stopPropagation();
        }}
        allowClear
        suffix={
          onSearchClick ? (
            <Button
              type="text"
              size="small"
              aria-label={intl.formatMessage({ id: 'common.button.search' })}
              icon={searchIcon}
              style={{ width: 16, minWidth: 16 }}
              onClick={onSearchClick}
            />
          ) : (
            searchIcon
          )
        }
        prefix={
          <IconFont
            className="font-size-16"
            type={
              modelSource === modelSourceMap.huggingface_value
                ? 'icon-huggingface'
                : 'icon-tu2'
            }
          ></IconFont>
        }
      ></Input>
      {!value &&
        !isFocused &&
        (placeholder !== undefined ? (
          <Holder aria-hidden>{placeholder}</Holder>
        ) : (
          <Holder
            dangerouslySetInnerHTML={{
              __html: intl.formatMessage(
                { id: 'model.deploy.search.placeholder' },
                { source: modelSourceValueMap[modelSource] }
              )
            }}
          />
        ))}
    </SearchInputWrapper>
  );
};

export default SearchInput;

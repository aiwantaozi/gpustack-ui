import SearchInput from '@/pages/llmodels/components/model-source/search-input';
import SearchResult from '@/pages/llmodels/components/model-source/search-result';
import { modelSourceMap } from '@/pages/llmodels/config';
import searchStyles from '@/pages/llmodels/style/search-result.less';
import { BaseSelect, ColumnWrapper } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, Flex, Pagination } from 'antd';
import { useEffect, useRef, useState } from 'react';
import type {
  DatasetBrowseItem,
  DatasetBrowseSort,
  DatasetSourceProvider
} from '../config/types';
import { browseDatasetSources } from '../services/requests';
import { formErrorMessage } from './form-error';

const PAGE_SIZE = 10;
const REPOSITORY_PATTERN = /^\w[\w.-]{0,95}\/\w[\w.-]{0,95}$/;
const SORTS: Record<DatasetSourceProvider, DatasetBrowseSort[]> = {
  huggingface: ['trending', 'likes', 'downloads', 'updated'],
  modelscope: ['trending', 'downloads']
};

interface Props {
  provider: DatasetSourceProvider;
  repository?: string;
  opening?: boolean;
  onSelectRepository: (repository: string) => void;
}

interface BrowseState {
  term: string;
  sort: DatasetBrowseSort;
  items: DatasetBrowseItem[];
  page: number;
  loading: boolean;
  error?: string;
}

function DatasetBrowserCatalog({
  provider,
  repository,
  opening,
  onSelectRepository
}: Props) {
  const intl = useIntl();
  const request = useRef<AbortController>();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<BrowseState>({
    term: '',
    sort: 'trending',
    items: [],
    page: 1,
    loading: true
  });
  const modelSource =
    provider === 'huggingface'
      ? modelSourceMap.huggingface_value
      : modelSourceMap.modelscope_value;
  const text = query.trim();
  const directRepository = REPOSITORY_PATTERN.test(text) ? text : undefined;
  const sortLabel = intl.formatMessage({ id: 'model.deploy.sort' });
  const offset = (state.page - 1) * PAGE_SIZE;
  const resultList = state.items
    .slice(offset, offset + PAGE_SIZE)
    .map((item) => ({
      id: item.repository,
      name: item.repository,
      downloads: item.downloads,
      likes: item.likes,
      updatedAt: item.updated_at
    }));

  const load = async (term: string, sort: DatasetBrowseSort) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setState({ term, sort, items: [], page: 1, loading: true });
    try {
      const items = await browseDatasetSources(
        provider,
        term,
        sort,
        controller.signal
      );
      if (!controller.signal.aborted) {
        setState({ term, sort, items, page: 1, loading: false });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setState({
          term,
          sort,
          items: [],
          page: 1,
          loading: false,
          error: formErrorMessage(
            error,
            intl.formatMessage({
              id: 'postTraining.dataset.explorer.searchFailed'
            })
          )
        });
      }
    }
  };

  useEffect(() => {
    void load('', 'trending');
    return () => request.current?.abort();
  }, []);

  const search = () => {
    if (directRepository) {
      onSelectRepository(directRepository);
    } else {
      void load(text, state.sort);
    }
  };

  return (
    <Flex vertical style={{ flex: 1, minHeight: 0, minWidth: 0 }}>
      <div className={searchStyles['search-bar']}>
        <SearchInput
          modelSource={modelSource}
          maxLength={192}
          ariaLabel={intl.formatMessage({
            id: 'postTraining.dataset.explorer.searchAriaLabel'
          })}
          placeholder={intl.formatMessage(
            { id: 'postTraining.dataset.explorer.searchPlaceholder' },
            { shortcut: <kbd>/</kbd> }
          )}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            if (!value && state.term) void load('', state.sort);
          }}
          onSearch={search}
          onSearchClick={search}
        />
        <div className={searchStyles.filter}>
          <BaseSelect
            value={state.sort}
            aria-label={sortLabel}
            onChange={(sort: DatasetBrowseSort) => void load(state.term, sort)}
            prefix={<span>{sortLabel}:</span>}
            options={SORTS[provider].map((sort) => ({
              label: intl.formatMessage({ id: `models.sort.${sort}` }),
              value: sort
            }))}
            size="middle"
            style={{ width: 150 }}
          />
          <Pagination
            simple={{ readOnly: true }}
            total={state.items.length}
            current={state.page}
            pageSize={PAGE_SIZE}
            onChange={(page) => setState((current) => ({ ...current, page }))}
            showSizeChanger={false}
            hideOnSinglePage={state.items.length <= PAGE_SIZE}
          />
        </div>
        {directRepository && (
          <Button
            size="small"
            type="link"
            style={{ paddingInline: 0 }}
            loading={opening}
            onClick={search}
          >
            {intl.formatMessage({
              id: 'postTraining.dataset.explorer.openRepository'
            })}
          </Button>
        )}
      </div>
      <ColumnWrapper
        key={state.page}
        styles={{
          wrapper: { height: 'auto', minHeight: 0 },
          container: { paddingTop: 0 }
        }}
      >
        <SearchResult
          resultList={resultList}
          current={repository}
          source={modelSource}
          loading={state.loading}
          networkError={Boolean(state.error)}
          networkErrorDescription={state.error}
          emptyDescription={intl.formatMessage({
            id: 'postTraining.dataset.import.noRepositories'
          })}
          keyboardSelectable
          onSelect={(item) => onSelectRepository(item.id)}
        />
      </ColumnWrapper>
    </Flex>
  );
}

export default function DatasetBrowserSearch(props: Props) {
  return <DatasetBrowserCatalog key={props.provider} {...props} />;
}

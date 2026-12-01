import {
  queryHuggingfaceModelFiles,
  queryHuggingfaceModels,
  queryModelScopeModelFiles,
  queryModelScopeModels
} from '@/pages/llmodels/apis';
import SearchInput from '@/pages/llmodels/components/model-source/search-input';
import SearchResult from '@/pages/llmodels/components/model-source/search-result';
import SourceDrawerLayout, {
  sourceDrawerFooterStyle,
  sourceDrawerWidth
} from '@/pages/llmodels/components/source-drawer-layout';
import TitleWrapper from '@/pages/llmodels/components/title-wrapper';
import {
  ModelScopeSortType,
  ModelSortType,
  modelSourceMap,
  modelSourceValueMap
} from '@/pages/llmodels/config';
import searchStyles from '@/pages/llmodels/style/search-result.less';
import {
  BaseSelect,
  ColumnWrapper,
  GSDrawer,
  ModalFooter
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Alert, Button, Flex, Grid, Pagination, Spin, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import {
  hasTrainingSnapshot,
  isTrainingRepository,
  modelSelectionError
} from '../config/model-selection';
import type { TrainingModelSource } from '../config/types';

type HubSource = Exclude<TrainingModelSource, 'local_path'>;

interface ModelListing {
  id: string;
  name: string;
  likes?: number;
  downloads?: number;
  updatedAt?: number | Date;
  tags?: string[];
  libraries?: string[];
  revision?: string;
}

const pageSize = 10;
const sortOptions = [
  { label: 'models.sort.trending', value: ModelSortType.trendingScore },
  { label: 'models.sort.likes', value: ModelSortType.likes },
  { label: 'models.sort.downloads', value: ModelSortType.downloads },
  { label: 'models.sort.updated', value: ModelSortType.lastModified }
];

async function searchRepositories(
  source: HubSource,
  query: string,
  sort: string,
  page: number,
  signal: AbortSignal
): Promise<{ items: ModelListing[]; total: number }> {
  if (source === 'huggingface') {
    const items = await queryHuggingfaceModels(
      {
        search: { query, sort, task: query ? undefined : 'text-generation' }
      },
      { signal }
    );
    const filtered = items.filter(
      (item) =>
        isTrainingRepository(item) &&
        !modelSelectionError({ source, id: item.name })
    );
    return { items: filtered, total: filtered.length };
  }

  const data = await queryModelScopeModels(
    {
      Name: query,
      PageNumber: page,
      PageSize: pageSize,
      SortBy: ModelScopeSortType[sort]
    },
    { signal }
  );
  const model = data?.Data?.Model;
  const items: ModelListing[] = (model?.Models ?? []).map(
    (item: {
      Path: string;
      Name: string;
      Stars?: number;
      Downloads?: number;
      LastUpdatedTime?: number;
      Tags?: string[];
      Libraries?: string[];
      Revision?: string;
    }) => ({
      id: `${item.Path}/${item.Name}`,
      name: `${item.Path}/${item.Name}`,
      likes: item.Stars,
      downloads: item.Downloads,
      updatedAt: item.LastUpdatedTime && item.LastUpdatedTime * 1000,
      tags: item.Tags,
      libraries: item.Libraries,
      revision: item.Revision
    })
  );
  return {
    items: items.filter(
      (item) =>
        isTrainingRepository(item) &&
        !modelSelectionError({ source, id: item.name })
    ),
    total: model?.TotalCount ?? items.length
  };
}

async function repositoryFiles(
  source: HubSource,
  model: ModelListing,
  signal: AbortSignal
): Promise<string[]> {
  if (source === 'huggingface') {
    const files = await queryHuggingfaceModelFiles(
      { repo: model.name },
      { signal }
    );
    return files.filter(({ type }) => type === 'file').map(({ path }) => path);
  }

  const data = await queryModelScopeModelFiles(
    { name: model.name, revision: model.revision || 'master' },
    { signal }
  );
  const files: { Type: string; Path: string }[] = data?.Data?.Files ?? [];
  return files.filter(({ Type }) => Type === 'blob').map(({ Path }) => Path);
}

type Inspection = {
  model: ModelListing;
  status: 'loading' | 'ready' | 'unsupported' | 'error';
};

interface Props {
  source: HubSource;
  role: string;
  onClose: () => void;
  onSelect: (model: string) => void;
}

export default function TrainingModelBrowser({
  source,
  role,
  onClose,
  onSelect
}: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.job.modelSelection.${key}` });
  const { lg } = Grid.useBreakpoint();
  const searchRequest = useRef<AbortController>();
  const inspectionRequest = useRef<AbortController>();
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState({
    term: '',
    sort: ModelSortType.trendingScore,
    page: 1,
    total: 0,
    items: [] as ModelListing[],
    loading: true,
    failed: false
  });
  const [inspection, setInspection] = useState<Inspection>();
  const deploymentSource =
    source === 'huggingface'
      ? modelSourceMap.huggingface_value
      : modelSourceMap.modelscope_value;
  const provider = modelSourceValueMap[deploymentSource];
  const offset = (catalog.page - 1) * pageSize;
  const results =
    source === 'huggingface'
      ? catalog.items.slice(offset, offset + pageSize)
      : catalog.items;

  const search = async (term: string, sort: string, page = 1) => {
    searchRequest.current?.abort();
    const controller = new AbortController();
    searchRequest.current = controller;
    setCatalog((current) => ({
      ...current,
      term,
      sort,
      page,
      items: [],
      loading: true,
      failed: false
    }));
    try {
      const { items, total } = await searchRepositories(
        source,
        term,
        sort,
        page,
        controller.signal
      );
      if (!controller.signal.aborted) {
        setCatalog({
          term,
          sort,
          page,
          total,
          items,
          loading: false,
          failed: false
        });
      }
    } catch {
      if (!controller.signal.aborted) {
        setCatalog((current) => ({ ...current, loading: false, failed: true }));
      }
    }
  };

  useEffect(() => {
    void search('', ModelSortType.trendingScore);
    return () => {
      searchRequest.current?.abort();
      inspectionRequest.current?.abort();
    };
  }, []);

  const inspect = async (model: ModelListing) => {
    inspectionRequest.current?.abort();
    const controller = new AbortController();
    inspectionRequest.current = controller;
    setInspection({ model, status: 'loading' });
    try {
      const files = await repositoryFiles(source, model, controller.signal);
      if (!controller.signal.aborted) {
        setInspection({
          model,
          status: hasTrainingSnapshot(files) ? 'ready' : 'unsupported'
        });
      }
    } catch {
      if (!controller.signal.aborted) setInspection({ model, status: 'error' });
    }
  };

  const submitSearch = () => void search(query.trim(), catalog.sort);
  const sortLabel = intl.formatMessage({ id: 'model.deploy.sort' });

  return (
    <GSDrawer
      open
      onClose={onClose}
      title={intl.formatMessage(
        { id: 'postTraining.job.modelSelection.browseFor' },
        { model: role }
      )}
      mask={{ closable: false }}
      styles={{
        wrapper: { width: lg ? sourceDrawerWidth : '100vw' },
        body: { overflowY: lg ? 'hidden' : 'auto' }
      }}
      footer={false}
    >
      <SourceDrawerLayout
        search={
          <Flex vertical style={{ flex: 1, minHeight: 0, minWidth: 0 }}>
            <div className={searchStyles['search-bar']}>
              <SearchInput
                modelSource={deploymentSource}
                ariaLabel={t('search')}
                maxLength={193}
                onChange={(event) => {
                  setQuery(event.target.value);
                  if (!event.target.value && catalog.term)
                    void search('', catalog.sort);
                }}
                onSearch={(event) => {
                  event.preventDefault();
                  submitSearch();
                }}
                onSearchClick={submitSearch}
              />
              <div className={searchStyles.filter}>
                <BaseSelect
                  aria-label={sortLabel}
                  value={catalog.sort}
                  options={sortOptions.map(({ label, value }) => ({
                    label: intl.formatMessage({ id: label }),
                    value
                  }))}
                  prefix={<span>{sortLabel}</span>}
                  style={{ width: 150 }}
                  onChange={(sort: string) => void search(catalog.term, sort)}
                />
                <Pagination
                  simple={{ readOnly: true }}
                  current={catalog.page}
                  pageSize={pageSize}
                  total={catalog.total}
                  disabled={catalog.loading}
                  hideOnSinglePage
                  onChange={(page) => {
                    if (source === 'huggingface')
                      setCatalog((current) => ({ ...current, page }));
                    else void search(catalog.term, catalog.sort, page);
                  }}
                />
              </div>
            </div>
            <ColumnWrapper
              key={`${catalog.term}/${catalog.sort}/${catalog.page}`}
              styles={{
                wrapper: { height: 'auto', minHeight: 0 },
                container: { paddingTop: 0 }
              }}
            >
              <SearchResult
                resultList={results}
                loading={catalog.loading}
                networkError={catalog.failed}
                networkErrorDescription={t('searchFailed')}
                emptyDescription={t('noRepositories')}
                source={deploymentSource}
                current={inspection?.model.id}
                keyboardSelectable
                onSelect={(model: ModelListing) => void inspect(model)}
              />
            </ColumnWrapper>
          </Flex>
        }
        configuration={
          <>
            <TitleWrapper>{provider}</TitleWrapper>
            <Flex vertical gap="middle">
              {inspection && (
                <Typography.Text strong copyable>
                  {inspection.model.name}
                </Typography.Text>
              )}
              {(!inspection || inspection.status === 'ready') && (
                <Typography.Text type="secondary">
                  {t('hubHelp')}
                </Typography.Text>
              )}
              {inspection?.status === 'loading' && <Spin />}
              {inspection?.status === 'unsupported' && (
                <Alert type="warning" showIcon message={t('unsupported')} />
              )}
              {inspection?.status === 'error' && (
                <Alert
                  type="error"
                  showIcon
                  message={t('inspectFailed')}
                  action={
                    <Button
                      size="small"
                      onClick={() => void inspect(inspection.model)}
                    >
                      {intl.formatMessage({ id: 'common.button.retry' })}
                    </Button>
                  }
                />
              )}
            </Flex>
          </>
        }
        footer={
          <ModalFooter
            onCancel={onClose}
            onOk={() =>
              inspection?.status === 'ready' && onSelect(inspection.model.name)
            }
            okText={t('useModel')}
            okBtnProps={{ disabled: inspection?.status !== 'ready' }}
            style={sourceDrawerFooterStyle}
          />
        }
      />
    </GSDrawer>
  );
}

import { ResponsiveFilterBar } from '@/components/responsive-filters';
import PageBox from '@/pages/_components/page-box';
import { DownOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import {
  AutoTooltip,
  DropdownActions,
  icons,
  NoResult,
  Table,
  ThemeTag,
  useBodyScroll
} from '@gpustack/core-ui';
import { Link, useIntl, useLocation, useNavigate } from '@umijs/max';
import { useDebounce } from 'ahooks';
import { Alert, Button, Flex, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import AddDatasetModal from './components/add-dataset-modal';
import AddJobModal from './components/add-job-modal';
import DatasetPreview from './components/dataset-preview';
import JobStatus from './components/job-status';
import type {
  DatasetSourceProvider,
  DatasetSplit,
  TrainingDataset,
  TrainingJob,
  TrainingRecipe
} from './config/types';
import { fetchDatasets, fetchJobs, fetchRecipes } from './services/requests';
import useVisibleRefresh from './services/use-visible-refresh';

const jobPageSize = 20;
const jobRoute = (id: number) => `/models/post-training/${id}`;
type JobPage = { key: string; rows: TrainingJob[]; failed?: boolean };
type Catalog = {
  recipes?: TrainingRecipe[];
  datasets?: TrainingDataset[];
  recipesFailed?: boolean;
  datasetsFailed?: boolean;
};
type Editor =
  | { type: 'dataset'; provider?: DatasetSourceProvider }
  | { type: 'preview'; dataset: TrainingDataset }
  | { type: 'job'; datasetId?: number };

function datasetSourceLabel(dataset: TrainingDataset) {
  const splits: { split: DatasetSplit; count: number }[] = [
    { split: 'rows', count: dataset.row_count },
    { split: 'validation_rows', count: dataset.validation_row_count },
    { split: 'evaluation_rows', count: dataset.evaluation_row_count }
  ];
  const providers = new Set(
    splits
      .filter(({ count }) => count > 0)
      .map(({ split }) => dataset.sources?.[split]?.provider ?? 'local')
  );
  if (providers.size > 1) return 'dataset.catalogMixed';
  if (providers.has('huggingface')) return 'Hugging Face';
  if (providers.has('modelscope')) return 'ModelScope';
  return 'dataset.catalogLocal';
}

export default function PostTraining() {
  const { pathname, search } = useLocation();
  const isDatasets = pathname === '/models/datasets';
  const dataset = isDatasets
    ? new URLSearchParams(search).get('dataset')
    : null;
  return (
    <TrainingCatalog
      key={`${pathname}:${dataset ?? ''}`}
      isDatasets={isDatasets}
      initialQuery={dataset && /^\d+$/.test(dataset) ? `#${dataset}` : ''}
    />
  );
}

function TrainingCatalog({
  isDatasets,
  initialQuery
}: {
  isDatasets: boolean;
  initialQuery: string;
}) {
  const intl = useIntl();
  const navigate = useNavigate();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const label = (id: string) => intl.formatMessage({ id });
  const { saveScrollHeight, restoreScrollHeight } = useBodyScroll();
  const [jobPage, setJobPage] = useState<JobPage>();
  const [jobOffset, setJobOffset] = useState(0);
  const [catalog, setCatalog] = useState<Catalog>({});
  const catalogRequest = useRef<AbortController>();
  const [query, setQuery] = useState(initialQuery);
  const [editor, setEditor] = useState<Editor>();
  const jobSearch = useDebounce(query.trim(), { wait: 250 });
  const jobKey = JSON.stringify([jobOffset, jobSearch]);
  const activePage =
    query.trim() === jobSearch && jobPage?.key === jobKey ? jobPage : undefined;

  const loadCatalog = () => {
    catalogRequest.current?.abort();
    const controller = new AbortController();
    catalogRequest.current = controller;
    void fetchRecipes(controller.signal).then(
      (recipes: TrainingRecipe[]) => {
        if (!controller.signal.aborted)
          setCatalog((previous) => ({
            ...previous,
            recipes,
            recipesFailed: false
          }));
      },
      () => {
        if (!controller.signal.aborted)
          setCatalog((previous) => ({ ...previous, recipesFailed: true }));
      }
    );
    void fetchDatasets(controller.signal).then(
      (datasets) => {
        if (!controller.signal.aborted)
          setCatalog((previous) => ({
            ...previous,
            datasets,
            datasetsFailed: false
          }));
      },
      () => {
        if (!controller.signal.aborted)
          setCatalog((previous) => ({ ...previous, datasetsFailed: true }));
      }
    );
  };

  useEffect(() => {
    loadCatalog();
    return () => catalogRequest.current?.abort();
  }, []);

  const { reload: reloadJobs } = useVisibleRefresh(
    isDatasets ? 'datasets' : jobKey,
    async (signal) => {
      if (isDatasets) return;
      const key = jobKey;
      try {
        const rows = await fetchJobs(
          jobOffset,
          jobPageSize + 1,
          jobSearch,
          signal
        );
        if (!signal.aborted) setJobPage({ key, rows });
      } catch {
        if (!signal.aborted) {
          setJobPage((previous) => ({
            key,
            rows: previous?.key === key ? previous.rows : [],
            failed: true
          }));
        }
      }
    }
  );

  const begin = (value: Editor) => {
    saveScrollHeight();
    setEditor(value);
  };

  const close = () => {
    setEditor(undefined);
    restoreScrollHeight();
  };

  const refresh = () => {
    loadCatalog();
    if (!isDatasets) void reloadJobs();
  };

  const canCreateJob = !!catalog.datasets?.length && !!catalog.recipes?.length;
  const queryKey = query.trim().toLocaleLowerCase();
  const filteredDatasets =
    catalog.datasets?.filter(
      (dataset) =>
        dataset.name.toLocaleLowerCase().includes(queryKey) ||
        String(dataset.id) === queryKey.replace(/^#/, '')
    ) ?? [];
  const jobs = activePage?.rows ?? [];
  const hasNextPage = jobs.length > jobPageSize;
  const stepJobsPage = (direction: -1 | 1) =>
    setJobOffset((offset) => offset + direction * jobPageSize);
  const changeQuery = (value: string) => {
    setQuery(value);
    setJobOffset(0);
  };
  const date = (value: string) =>
    intl.formatDate(value, { dateStyle: 'short', timeStyle: 'short' });
  const jobColumns = [
    {
      title: label('common.table.name'),
      dataIndex: 'name',
      minWidth: 190,
      render: (name: string, job: TrainingJob) => (
        <AutoTooltip ghost title={name}>
          <Link to={jobRoute(job.id)}>{name}</Link>
        </AutoTooltip>
      )
    },
    {
      title: t('job.recipe'),
      dataIndex: 'recipe',
      minWidth: 135,
      render: (id: string) =>
        catalog.recipes?.find((recipe) => recipe.id === id)?.name ?? id
    },
    {
      title: t('job.model'),
      dataIndex: 'model_id',
      minWidth: 185,
      render: (id: string) => (
        <AutoTooltip ghost title={id}>
          {id}
        </AutoTooltip>
      )
    },
    {
      title: label('common.table.status'),
      dataIndex: 'state',
      minWidth: 110,
      render: (_: string, job: TrainingJob) => <JobStatus job={job} />
    },
    {
      title: t('createdAt'),
      dataIndex: 'created_at',
      minWidth: 150,
      render: date
    }
  ];

  const datasetColumns = [
    { title: t('id'), dataIndex: 'id', minWidth: 70 },
    {
      title: label('common.table.name'),
      dataIndex: 'name',
      minWidth: 175,
      render: (name: string, dataset: TrainingDataset) => (
        <AutoTooltip ghost title={name}>
          <Button
            type="link"
            style={{ paddingInline: 0 }}
            onClick={() => begin({ type: 'preview', dataset })}
          >
            {name}
          </Button>
        </AutoTooltip>
      )
    },
    {
      title: t('dataset.catalogSource'),
      dataIndex: 'sources',
      minWidth: 128,
      render: (_: unknown, dataset: TrainingDataset) => {
        const source = datasetSourceLabel(dataset);
        return (
          <ThemeTag>
            {source.startsWith('dataset.') ? t(source) : source}
          </ThemeTag>
        );
      }
    },
    { title: t('dataset.rows'), dataIndex: 'row_count', minWidth: 105 },
    {
      title: t('dataset.validation_rows'),
      dataIndex: 'validation_row_count',
      minWidth: 105
    },
    {
      title: t('dataset.evaluation_rows'),
      dataIndex: 'evaluation_row_count',
      minWidth: 105
    },
    {
      title: t('createdAt'),
      dataIndex: 'created_at',
      minWidth: 135,
      render: date
    },
    {
      title: t('action'),
      dataIndex: 'action',
      minWidth: 130,
      render: (_: unknown, dataset: TrainingDataset) => (
        <Button
          type="link"
          disabled={!canCreateJob}
          onClick={() => begin({ type: 'job', datasetId: dataset.id })}
        >
          {t('job.add')}
        </Button>
      )
    }
  ];

  return (
    <PageBox>
      {catalog.datasetsFailed && (!isDatasets || catalog.datasets) && (
        <Alert
          showIcon
          type="error"
          message={t('dataset.loadFailed')}
          className="m-b-16"
        />
      )}
      {!isDatasets && catalog.recipesFailed && (
        <Alert
          showIcon
          type="error"
          message={t('job.recipesFailed')}
          className="m-b-16"
        />
      )}
      {!isDatasets && catalog.recipes && !catalog.recipes.length && (
        <Alert
          showIcon
          type="info"
          message={t('noRecipes')}
          className="m-b-16"
        />
      )}
      {!isDatasets && activePage?.failed && activePage.rows.length > 0 && (
        <Alert
          showIcon
          type="error"
          message={t('jobsFailed')}
          className="m-b-16"
        />
      )}
      <ResponsiveFilterBar
        showSelect={false}
        showDeleteButton={false}
        inputHolder={t('job.search')}
        widths={{ input: 230 }}
        inputProps={{ value: query, allowClear: true, maxLength: 120 }}
        handleInputChange={(event) => changeQuery(event.target.value)}
        handleSearch={refresh}
        showPrimaryButton={false}
        right={
          isDatasets ? (
            <DropdownActions
              menu={{
                items: [
                  {
                    key: 'huggingface',
                    label: 'Hugging Face',
                    icon: icons.HF
                  },
                  {
                    key: 'modelscope',
                    label: 'ModelScope',
                    icon: icons.ModelScope
                  },
                  {
                    key: 'local',
                    label: t('dataset.import.local'),
                    icon: <UploadOutlined />
                  }
                ],
                onClick: ({ key }) =>
                  begin({
                    type: 'dataset',
                    provider:
                      key === 'local'
                        ? undefined
                        : (key as DatasetSourceProvider)
                  })
              }}
              placement="bottomRight"
            >
              <Button
                type="primary"
                icon={<DownOutlined />}
                iconPlacement="end"
              >
                {t('dataset.add')}
              </Button>
            </DropdownActions>
          ) : (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              disabled={!canCreateJob}
              onClick={() => begin({ type: 'job' })}
            >
              {t('job.add')}
            </Button>
          )
        }
      />
      {!isDatasets && catalog.datasets?.length === 0 && (
        <Alert
          type="info"
          showIcon
          className="m-b-16"
          message={t('job.needDataset')}
          action={<Link to="/models/datasets">{t('datasets')}</Link>}
        />
      )}
      {isDatasets ? (
        <Table
          rowKey="id"
          columns={datasetColumns}
          dataSource={filteredDatasets}
          loading={!catalog.datasets && !catalog.datasetsFailed}
          loadend={!!catalog.datasets || !!catalog.datasetsFailed}
          scroll={{ x: true }}
          empty={
            <NoResult
              description={t(
                catalog.datasetsFailed && !catalog.datasets
                  ? 'dataset.loadFailed'
                  : queryKey
                    ? 'dataset.noMatch'
                    : 'dataset.empty'
              )}
            />
          }
        />
      ) : (
        <Table
          rowKey="id"
          columns={jobColumns}
          dataSource={jobs.slice(0, jobPageSize)}
          loading={!activePage}
          loadend={!!activePage}
          scroll={{ x: true }}
          empty={
            <NoResult
              description={t(activePage?.failed ? 'jobsFailed' : 'job.empty')}
            />
          }
        />
      )}
      {!isDatasets && (jobOffset > 0 || hasNextPage) && (
        <Flex justify="end" gap="small" align="center" wrap className="m-t-16">
          <Button
            disabled={jobOffset === 0 || !activePage}
            onClick={() => stepJobsPage(-1)}
          >
            {t('previous')}
          </Button>
          <Typography.Text type="secondary">
            {intl.formatMessage(
              { id: 'postTraining.page' },
              { page: jobOffset / jobPageSize + 1 }
            )}
          </Typography.Text>
          <Button
            disabled={!hasNextPage || !activePage}
            onClick={() => stepJobsPage(1)}
          >
            {t('next')}
          </Button>
        </Flex>
      )}
      {editor?.type === 'dataset' && (
        <AddDatasetModal
          provider={editor.provider}
          onClose={close}
          onCreated={(dataset) => {
            setCatalog((previous) => ({
              ...previous,
              datasets: [dataset, ...(previous.datasets ?? [])],
              datasetsFailed: false
            }));
            close();
            loadCatalog();
          }}
        />
      )}
      {editor?.type === 'preview' && (
        <DatasetPreview dataset={editor.dataset} onClose={close} />
      )}
      {editor?.type === 'job' && catalog.datasets && catalog.recipes && (
        <AddJobModal
          datasets={catalog.datasets}
          recipes={catalog.recipes}
          datasetId={editor.datasetId}
          onClose={close}
          onCreated={(job) => {
            close();
            navigate(jobRoute(job.id));
          }}
        />
      )}
    </PageBox>
  );
}

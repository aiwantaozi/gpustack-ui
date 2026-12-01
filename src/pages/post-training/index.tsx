import { ResponsiveFilterBar } from '@/components/responsive-filters';
import PageBox from '@/pages/_components/page-box';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { AutoTooltip, NoResult, Table, useBodyScroll } from '@gpustack/core-ui';
import { Link, useIntl, useLocation, useNavigate } from '@umijs/max';
import { Alert, Button, Flex, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import AddDatasetModal from './components/add-dataset-modal';
import AddJobModal from './components/add-job-modal';
import JobStatus from './components/job-status';
import type {
  TrainingDataset,
  TrainingJob,
  TrainingRecipe
} from './config/types';
import { fetchDatasets, fetchJobs, fetchRecipes } from './services/requests';
import useVisibleRefresh from './services/use-visible-refresh';

const jobPageSize = 20;
const jobRoute = (id: number) => `/models/post-training/${id}`;
type Editor = { type: 'dataset' } | { type: 'job'; datasetId?: number };

export default function PostTraining() {
  const intl = useIntl();
  const navigate = useNavigate();
  const isDatasets = useLocation().pathname === '/models/datasets';
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const label = (id: string) => intl.formatMessage({ id });
  const { saveScrollHeight, restoreScrollHeight } = useBodyScroll();
  const [jobs, setJobs] = useState<TrainingJob[]>([]);
  const [jobOffset, setJobOffset] = useState(0);
  const [jobsReady, setJobsReady] = useState(false);
  const [jobsError, setJobsError] = useState(false);
  const [catalog, setCatalog] = useState<{
    recipes: TrainingRecipe[];
    datasets: TrainingDataset[];
  }>();
  const [catalogError, setCatalogError] = useState(false);
  const catalogRequest = useRef<AbortController>();
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<Editor>();

  const loadCatalog = async () => {
    catalogRequest.current?.abort();
    const controller = new AbortController();
    catalogRequest.current = controller;
    try {
      const [recipes, datasets] = await Promise.all([
        fetchRecipes(controller.signal),
        fetchDatasets(controller.signal)
      ]);
      if (controller.signal.aborted) return;
      setCatalog({ recipes, datasets });
      setCatalogError(false);
    } catch {
      if (!controller.signal.aborted) setCatalogError(true);
    }
  };

  useEffect(() => {
    void loadCatalog();
    return () => catalogRequest.current?.abort();
  }, []);

  const { reload: reloadJobs } = useVisibleRefresh(
    isDatasets ? -1 : jobOffset,
    async (signal) => {
      if (isDatasets) return;
      try {
        const result = await fetchJobs(jobOffset, jobPageSize + 1, signal);
        if (signal.aborted) return;
        setJobs(result);
        setJobsError(false);
      } catch {
        if (!signal.aborted) setJobsError(true);
      } finally {
        if (!signal.aborted) setJobsReady(true);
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
    void loadCatalog();
    if (!isDatasets) void reloadJobs();
  };

  const canCreateJob = !!catalog?.datasets.length && !!catalog.recipes.length;
  const queryKey = query.trim().toLocaleLowerCase();
  const filteredDatasets =
    catalog?.datasets.filter(
      (dataset) =>
        dataset.name.toLocaleLowerCase().includes(queryKey) ||
        String(dataset.id).includes(queryKey)
    ) ?? [];
  const filteredJobs = jobs
    .slice(0, jobPageSize)
    .filter(
      (job) =>
        job.name.toLocaleLowerCase().includes(queryKey) ||
        String(job.id).includes(queryKey)
    );
  const stepJobsPage = (direction: -1 | 1) => {
    setJobsReady(false);
    setJobs([]);
    setJobsError(false);
    setJobOffset((offset) => offset + direction * jobPageSize);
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
        catalog?.recipes.find((recipe) => recipe.id === id)?.name ?? id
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
      render: (name: string) => (
        <AutoTooltip ghost title={name}>
          {name}
        </AutoTooltip>
      )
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
      {catalogError && (
        <Alert
          showIcon
          type="error"
          message={t('catalogFailed')}
          className="m-b-16"
        />
      )}
      {!isDatasets && catalog && !catalog.recipes.length && (
        <Alert
          showIcon
          type="info"
          message={t('noRecipes')}
          className="m-b-16"
        />
      )}
      {!isDatasets && jobsError && (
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
        inputHolder={label('common.filter.name')}
        widths={{ input: 230 }}
        inputProps={{ value: query, allowClear: true }}
        handleInputChange={(event) => setQuery(event.target.value)}
        handleSearch={refresh}
        showPrimaryButton={false}
        right={
          <Button
            type="primary"
            icon={isDatasets ? <UploadOutlined /> : <PlusOutlined />}
            disabled={isDatasets ? !catalog : !canCreateJob}
            onClick={() => begin({ type: isDatasets ? 'dataset' : 'job' })}
          >
            {t(isDatasets ? 'dataset.add' : 'job.add')}
          </Button>
        }
      />
      {!isDatasets && catalog && !catalog.datasets.length && (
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
          loading={!catalog && !catalogError}
          loadend={!!catalog || catalogError}
          scroll={{ x: true }}
          empty={<NoResult description={t('dataset.empty')} />}
        />
      ) : (
        <Table
          rowKey="id"
          columns={jobColumns}
          dataSource={filteredJobs}
          loading={!jobsReady}
          loadend={jobsReady}
          scroll={{ x: true }}
          empty={<NoResult description={t('job.empty')} />}
        />
      )}
      {!isDatasets && (jobOffset > 0 || jobs.length > jobPageSize) && (
        <Flex justify="end" gap="small" align="center" wrap className="m-t-16">
          <Button
            disabled={jobOffset === 0 || !jobsReady}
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
            disabled={jobs.length <= jobPageSize || !jobsReady}
            onClick={() => stepJobsPage(1)}
          >
            {t('next')}
          </Button>
        </Flex>
      )}
      {editor?.type === 'dataset' && (
        <AddDatasetModal
          onClose={close}
          onCreated={(dataset) => {
            setCatalog((previous) =>
              previous
                ? { ...previous, datasets: [dataset, ...previous.datasets] }
                : previous
            );
            close();
            void loadCatalog();
          }}
        />
      )}
      {editor?.type === 'job' && catalog && (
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

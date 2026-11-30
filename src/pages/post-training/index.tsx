import PageBox from '@/pages/_components/page-box';
import { AutoTooltip, Table, useBodyScroll } from '@gpustack/core-ui';
import { Link, useIntl, useNavigate } from '@umijs/max';
import { Alert, Button, Empty, Flex, Input, Tabs, Typography } from 'antd';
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
  const [tab, setTab] = useState('jobs');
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
    jobOffset,
    async (signal) => {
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
    void reloadJobs();
  };

  const canCreateJob = !!catalog?.datasets.length && !!catalog.recipes.length;
  const queryKey = query.trim().toLocaleLowerCase();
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
      <Flex vertical gap="middle">
        {catalogError && (
          <Alert
            showIcon
            type="error"
            message={t('catalogFailed')}
            action={
              <Button size="small" onClick={refresh}>
                {label('common.button.retry')}
              </Button>
            }
          />
        )}
        {catalog && !catalog.recipes.length && (
          <Alert showIcon type="info" message={t('noRecipes')} />
        )}
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            {
              key: 'jobs',
              label: t('jobs'),
              children: (
                <Flex vertical gap="middle">
                  {jobsError && (
                    <Alert showIcon type="error" message={t('jobsFailed')} />
                  )}
                  <Flex justify="space-between" gap="small" wrap>
                    <Input
                      allowClear
                      value={query}
                      placeholder={t('job.search')}
                      aria-label={t('job.search')}
                      onChange={(event) => setQuery(event.target.value)}
                      style={{ maxWidth: 280 }}
                    />
                    <Flex gap="small" wrap>
                      <Button onClick={refresh}>
                        {label('common.button.refresh')}
                      </Button>
                      <Button
                        type="primary"
                        disabled={!canCreateJob}
                        onClick={() => begin({ type: 'job' })}
                      >
                        {t('job.add')}
                      </Button>
                    </Flex>
                  </Flex>
                  {catalog && !catalog.datasets.length && (
                    <Typography.Text type="secondary">
                      {t('job.needDataset')}{' '}
                      <Button type="link" onClick={() => setTab('datasets')}>
                        {t('datasets')}
                      </Button>
                    </Typography.Text>
                  )}
                  <Table
                    rowKey="id"
                    columns={jobColumns}
                    dataSource={filteredJobs}
                    loading={!jobsReady}
                    loadend={jobsReady}
                    scroll={{ x: true }}
                    empty={
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={t('job.empty')}
                      />
                    }
                  />
                  {(jobOffset > 0 || jobs.length > jobPageSize) && (
                    <Flex justify="end" gap="small" align="center" wrap>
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
                </Flex>
              )
            },
            {
              key: 'datasets',
              label: t('datasets'),
              children: (
                <Flex vertical gap="middle">
                  <Flex justify="end" gap="small" wrap>
                    <Button onClick={refresh}>
                      {label('common.button.refresh')}
                    </Button>
                    <Button
                      type="primary"
                      disabled={!catalog}
                      onClick={() => begin({ type: 'dataset' })}
                    >
                      {t('dataset.add')}
                    </Button>
                  </Flex>
                  <Table
                    rowKey="id"
                    columns={datasetColumns}
                    dataSource={catalog?.datasets ?? []}
                    loading={!catalog && !catalogError}
                    loadend={!!catalog || catalogError}
                    scroll={{ x: true }}
                    empty={
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={t('dataset.empty')}
                      />
                    }
                  />
                </Flex>
              )
            }
          ]}
        />
      </Flex>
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

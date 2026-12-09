import { ResponsiveFilterBar } from '@/components/responsive-filters';
import {
  listCreatedAtColumn,
  listOperationColumn
} from '@/pages/_components/list-table-columns';
import PageBox from '@/pages/_components/page-box';
import { trainingArtifactDeploymentPath } from '@/pages/llmodels/config/training-artifact';
import {
  DownOutlined,
  InboxOutlined,
  PlusOutlined,
  UndoOutlined,
  UploadOutlined
} from '@ant-design/icons';
import {
  AutoTooltip,
  DeleteModal,
  DropdownActions,
  DropdownButtons,
  icons,
  NoResult,
  Table,
  ThemeTag,
  useBodyScroll
} from '@gpustack/core-ui';
import { Link, useAccess, useIntl, useLocation, useNavigate } from '@umijs/max';
import { useDebounce, useUnmountedRef } from 'ahooks';
import { Alert, App, Button, Flex, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import AddDatasetModal from './components/add-dataset-modal';
import AddJobModal from './components/add-job-modal';
import DatasetLifecycleModal, {
  type DatasetAction
} from './components/dataset-lifecycle-modal';
import DatasetPreview from './components/dataset-preview';
import { formErrorMessage } from './components/form-error';
import JobActions from './components/job-actions';
import JobStatus from './components/job-status';
import {
  datasetDeleteError,
  escapeHtml,
  inlineStorage
} from './config/dataset-version';
import {
  trainingJobEvaluationPath,
  trainingJobPath,
  type JobAction,
  type JobLifecycleAction
} from './config/job-actions';
import type {
  DatasetSourceProvider,
  DatasetSplit,
  DatasetStatusFilter,
  DatasetStorage,
  TrainingDataset,
  TrainingJob,
  TrainingRecipe
} from './config/types';
import {
  changeJob,
  deleteDataset,
  fetchDatasets,
  fetchDatasetStorage,
  fetchJobs,
  fetchRecipes
} from './services/requests';
import useVisibleRefresh from './services/use-visible-refresh';

const jobPageSize = 20;
type JobPage = { key: string; rows: TrainingJob[]; failed?: boolean };
type Catalog = {
  recipes?: TrainingRecipe[];
  datasets?: TrainingDataset[];
  recipesFailed?: boolean;
  datasetsFailed?: boolean;
  /** Dataset storage backend; only loaded on the datasets page. */
  storage?: DatasetStorage;
};
type Editor =
  | { type: 'dataset'; provider?: DatasetSourceProvider }
  | { type: 'preview'; dataset: TrainingDataset }
  | { type: 'lifecycle'; action: DatasetAction; dataset: TrainingDataset }
  | { type: 'job'; datasetId?: number; sourceJob?: TrainingJob };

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
  const params = new URLSearchParams(search);
  const dataset = isDatasets ? params.get('dataset') : null;
  const initialQuery = isDatasets
    ? dataset && /^\d+$/.test(dataset)
      ? `#${dataset}`
      : ''
    : (params.get('search')?.slice(0, 120) ?? '');
  return (
    <TrainingCatalog
      key={`${pathname}:${initialQuery}`}
      isDatasets={isDatasets}
      initialQuery={initialQuery}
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
  const { message, modal } = App.useApp();
  const { canSeeAdmin } = useAccess();
  const unmounted = useUnmountedRef();
  const t = (id: string) => intl.formatMessage({ id: `postTraining.${id}` });
  const lifecycle = (id: string) => t(`dataset.lifecycle.${id}`);
  const label = (id: string) => intl.formatMessage({ id });
  const { saveScrollHeight, restoreScrollHeight } = useBodyScroll();
  const [jobPage, setJobPage] = useState<JobPage>();
  const [jobOffset, setJobOffset] = useState(0);
  const [catalog, setCatalog] = useState<Catalog>({});
  const catalogRequest = useRef<AbortController>();
  const [query, setQuery] = useState(initialQuery);
  const [datasetStatus, setDatasetStatus] = useState<DatasetStatusFilter>(
    initialQuery ? 'all' : 'active'
  );
  const [editor, setEditor] = useState<Editor>();
  const deleteRef = useRef<any>(null);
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
    if (isDatasets) {
      void fetchDatasetStorage(controller.signal).then(
        (storage) => {
          if (!controller.signal.aborted)
            setCatalog((previous) => ({ ...previous, storage }));
        },
        () => {
          // Without the endpoint the server stores datasets inline.
          if (!controller.signal.aborted)
            setCatalog((previous) => ({
              ...previous,
              storage: inlineStorage
            }));
        }
      );
    }
    void fetchDatasets(controller.signal, isDatasets ? 'all' : 'active').then(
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

  const { reload: reloadJobs, cancel: cancelJobsRefresh } = useVisibleRefresh(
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

  const activeDatasets = catalog.datasets?.filter(
    (dataset) => !dataset.archived_at
  );
  const canCreateJob = !!activeDatasets?.length && !!catalog.recipes?.length;
  const queryKey = query.trim().toLocaleLowerCase();
  const filteredDatasets =
    catalog.datasets?.filter(
      (dataset) =>
        (datasetStatus === 'all' ||
          Boolean(dataset.archived_at) === (datasetStatus === 'archived')) &&
        (dataset.name.toLocaleLowerCase().includes(queryKey) ||
          String(dataset.id) === queryKey.replace(/^#/, ''))
    ) ?? [];
  const jobs = activePage?.rows ?? [];
  const hasNextPage = jobs.length > jobPageSize;
  const stepJobsPage = (direction: -1 | 1) =>
    setJobOffset((offset) => offset + direction * jobPageSize);
  const changeQuery = (value: string) => {
    setQuery(value);
    setJobOffset(0);
  };

  const confirmJobChange = (job: TrainingJob, action: JobLifecycleAction) => {
    const force = action === 'forceCancel';
    modal.confirm({
      title: t(`job.${action}Confirm`),
      content: force ? (
        <Flex vertical gap="small">
          <Typography.Text strong>{job.name}</Typography.Text>
          <Typography.Text type="secondary">
            {t('job.forceCancelHelp')}
          </Typography.Text>
        </Flex>
      ) : (
        job.name
      ),
      okText: t(`job.${action}`),
      okButtonProps: { danger: action !== 'resume' },
      onOk: async () => {
        try {
          const updated = await changeJob(job.id, action);
          if (unmounted.current) return;
          cancelJobsRefresh();
          setJobPage(
            (previous) =>
              previous && {
                ...previous,
                rows: previous.rows.map((row) =>
                  row.id === job.id ? updated : row
                )
              }
          );
        } catch (cause) {
          // The shared request handler displays other backend errors.
          if (force && !unmounted.current) {
            void message.error(
              formErrorMessage(cause, t('job.forceCancelFailed'))
            );
          }
        } finally {
          if (!unmounted.current) void reloadJobs();
        }
      }
    });
  };

  const handleJobAction = (
    action: Exclude<JobAction, 'download'>,
    job: TrainingJob
  ) => {
    switch (action) {
      case 'deploy':
        navigate(trainingArtifactDeploymentPath(job.id));
        break;
      case 'logs':
        navigate(trainingJobPath(job.id, jobSearch, 'logs'));
        break;
      case 'evaluate':
        navigate(trainingJobEvaluationPath(job));
        break;
      case 'copy':
        if (!activeDatasets || !catalog.recipes) {
          void message.error(t('job.copyLoadFailed'));
          loadCatalog();
        } else if (
          !catalog.recipes.some((recipe) => recipe.id === job.recipe)
        ) {
          void message.warning(t('job.copyRecipeUnavailable'));
        } else {
          begin({ type: 'job', sourceJob: job });
        }
        break;
      case 'cancel':
      case 'resume':
      case 'forceCancel':
        confirmJobChange(job, action);
        break;
    }
  };

  const confirmDatasetDelete = (dataset: TrainingDataset) => {
    deleteRef.current?.show({
      content: 'postTraining.dataset.delete.type',
      operation: 'common.delete.single.confirm',
      name: escapeHtml(dataset.name),
      tips: t('dataset.delete.tips'),
      async onOk() {
        try {
          await deleteDataset(dataset.id);
        } catch (reason) {
          const { conflict, message: text } = datasetDeleteError(
            reason,
            t('dataset.delete.failed')
          );
          if (conflict) {
            modal.error({ title: t('dataset.delete.blocked'), content: text });
          } else {
            void message.error(text);
          }
          // Rethrown so the confirmation does not report success.
          throw reason;
        }
        setCatalog((previous) => ({
          ...previous,
          datasets: previous.datasets?.filter(({ id }) => id !== dataset.id)
        }));
        loadCatalog();
      }
    });
  };

  const jobColumns = [
    {
      title: label('common.table.name'),
      dataIndex: 'name',
      minWidth: 220,
      span: 5,
      render: (name: string, job: TrainingJob) => (
        <AutoTooltip ghost title={name}>
          <Link to={trainingJobPath(job.id, jobSearch)}>{name}</Link>
        </AutoTooltip>
      )
    },
    {
      title: t('job.recipe'),
      dataIndex: 'recipe',
      minWidth: 130,
      span: 3,
      render: (id: string) =>
        catalog.recipes?.find((recipe) => recipe.id === id)?.name ?? id
    },
    {
      title: t('job.model'),
      dataIndex: 'model_id',
      minWidth: 220,
      span: 4,
      render: (id: string) => (
        <AutoTooltip ghost title={id}>
          {id}
        </AutoTooltip>
      )
    },
    {
      title: t('job.gpuCount'),
      dataIndex: 'gpu_count',
      minWidth: 80,
      span: 1,
      render: (count: number | undefined) => count ?? 1
    },
    {
      title: label('common.table.status'),
      dataIndex: 'state',
      minWidth: 110,
      span: 3,
      render: (_: string, job: TrainingJob) => <JobStatus job={job} />
    },
    {
      title: label('common.table.createTime'),
      ...listCreatedAtColumn
    },
    {
      title: label('common.table.operation'),
      ...listOperationColumn,
      render: (_: unknown, job: TrainingJob) => (
        <JobActions
          job={job}
          isAdmin={!!canSeeAdmin}
          onAction={handleJobAction}
        />
      )
    }
  ];

  const datasetColumns = [
    {
      title: label('common.table.name'),
      dataIndex: 'name',
      minWidth: 220,
      span: 5,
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
      span: 3,
      render: (_: unknown, dataset: TrainingDataset) => {
        const source = datasetSourceLabel(dataset);
        return (
          <ThemeTag>
            {source.startsWith('dataset.') ? t(source) : source}
          </ThemeTag>
        );
      }
    },
    {
      title: t('dataset.rows'),
      dataIndex: 'row_count',
      minWidth: 112,
      span: 2
    },
    {
      title: t('dataset.validation_rows'),
      dataIndex: 'validation_row_count',
      minWidth: 128,
      span: 2
    },
    {
      title: t('dataset.evaluation_rows'),
      dataIndex: 'evaluation_row_count',
      minWidth: 128,
      span: 2
    },
    {
      title: label('common.table.status'),
      dataIndex: 'archived_at',
      minWidth: 106,
      span: 2,
      render: (archivedAt: TrainingDataset['archived_at']) => (
        <ThemeTag>{lifecycle(archivedAt ? 'archived' : 'active')}</ThemeTag>
      )
    },
    {
      title: label('common.table.createTime'),
      ...listCreatedAtColumn
    },
    {
      title: label('common.table.operation'),
      ...listOperationColumn,
      render: (_: unknown, dataset: TrainingDataset) => (
        <DropdownButtons
          trigger={['click']}
          items={[
            {
              key: 'rename',
              label: 'postTraining.dataset.lifecycle.rename',
              icon: icons.EditOutlined
            },
            ...(!dataset.archived_at
              ? [
                  {
                    key: 'create',
                    label: 'postTraining.job.add',
                    icon: <PlusOutlined />,
                    disabled: !canCreateJob
                  },
                  {
                    key: 'archive',
                    label: 'postTraining.dataset.lifecycle.archive',
                    icon: <InboxOutlined />
                  }
                ]
              : [
                  {
                    key: 'restore',
                    label: 'postTraining.dataset.lifecycle.restore',
                    icon: <UndoOutlined />
                  }
                ]),
            {
              key: 'delete',
              label: 'common.button.delete',
              icon: icons.DeleteOutlined,
              danger: true
            }
          ]}
          onSelect={(key: DatasetAction | 'create' | 'delete') => {
            if (key === 'create') begin({ type: 'job', datasetId: dataset.id });
            else if (key === 'delete') confirmDatasetDelete(dataset);
            else begin({ type: 'lifecycle', action: key, dataset });
          }}
        />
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
        showSelect={isDatasets}
        selectProps={{
          value: datasetStatus,
          allowClear: false,
          'aria-label': label('common.table.status')
        }}
        selectOptions={[
          { value: 'active', label: lifecycle('active') },
          { value: 'archived', label: lifecycle('archived') },
          { value: 'all', label: lifecycle('all') }
        ]}
        handleSelectChange={setDatasetStatus}
        showDeleteButton={false}
        inputHolder={isDatasets ? lifecycle('search') : t('job.search')}
        widths={{ input: 200, select: 160 }}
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
                loading={!catalog.storage}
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
      {!isDatasets && activeDatasets?.length === 0 && (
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
                    : datasetStatus === 'archived'
                      ? 'dataset.lifecycle.archivedEmpty'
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
          storage={catalog.storage}
          onClose={close}
          onCreated={(dataset) => {
            setCatalog((previous) => ({
              ...previous,
              datasets: [dataset, ...(previous.datasets ?? [])],
              datasetsFailed: false
            }));
            if (datasetStatus === 'archived') setDatasetStatus('active');
            close();
            loadCatalog();
          }}
        />
      )}
      {editor?.type === 'preview' && (
        <DatasetPreview
          dataset={editor.dataset}
          storage={catalog.storage}
          onClose={close}
          onChanged={loadCatalog}
        />
      )}
      {editor?.type === 'lifecycle' && (
        <DatasetLifecycleModal
          action={editor.action}
          dataset={editor.dataset}
          onClose={close}
          onSaved={(dataset) => {
            setCatalog((previous) => ({
              ...previous,
              datasets: previous.datasets?.map((row) =>
                row.id === dataset.id ? dataset : row
              )
            }));
            close();
            loadCatalog();
          }}
        />
      )}
      {editor?.type === 'job' && activeDatasets && catalog.recipes && (
        <AddJobModal
          datasets={activeDatasets}
          recipes={catalog.recipes}
          datasetId={editor.datasetId}
          sourceJob={editor.sourceJob}
          onClose={close}
          onCreated={(job) => {
            close();
            navigate(trainingJobPath(job.id, isDatasets ? '' : query.trim()));
          }}
        />
      )}
      <DeleteModal ref={deleteRef} />
    </PageBox>
  );
}

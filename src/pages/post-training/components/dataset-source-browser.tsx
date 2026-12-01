import {
  AutoTooltip,
  BaseSelect,
  ColumnWrapper,
  GSDrawer,
  ModalFooter,
  Table
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Alert,
  Button,
  Card,
  Col,
  Collapse,
  Empty,
  Flex,
  Grid,
  Input,
  Radio,
  Row,
  Spin,
  Tabs,
  Typography
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import { parseDatasetFile, type DatasetFile } from '../config/dataset-import';
import type {
  DatasetHubRepository,
  DatasetHubSelection,
  DatasetSourceCatalog,
  DatasetSourceProvider,
  DatasetSplit
} from '../config/types';
import {
  fetchDatasetSourceFile,
  inspectDatasetSource,
  searchDatasetSources
} from '../services/requests';
import { formErrorMessage } from './form-error';

const providers = [
  { label: 'Hugging Face', value: 'huggingface' },
  { label: 'ModelScope', value: 'modelscope' }
];
const roles: DatasetSplit[] = ['rows', 'validation_rows', 'evaluation_rows'];
const wrap = { overflowWrap: 'anywhere' } as const;
type BrowserTab = 'splits' | 'files';
type BrowserRequest = 'search' | 'inspect' | 'preview';

interface Props {
  initial?: DatasetHubRepository;
  initialProvider?: DatasetSourceProvider;
  target?: DatasetSplit;
  assignments: Partial<Record<DatasetSplit, DatasetHubSelection>>;
  onChooseRepository: (repo: DatasetHubRepository) => void;
  onAssign: (split: DatasetSplit, selection: DatasetHubSelection) => void;
  onClose: () => void;
}

function selectionLabel(value: DatasetHubSelection) {
  return value.split ? `${value.config} / ${value.split}` : value.paths[0];
}

function sampleCell(value: unknown) {
  const text =
    typeof value === 'string' ? value : (JSON.stringify(value) ?? '—');
  return text.length > 512 ? `${text.slice(0, 512)}…` : text;
}

export default function DatasetSourceBrowser({
  initial,
  initialProvider,
  target,
  assignments,
  onChooseRepository,
  onAssign,
  onClose
}: Props) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.dataset.explorer.${id}` }, values);
  const common = (id: string) => intl.formatMessage({ id });
  const { lg } = Grid.useBreakpoint();
  const initialRepo =
    !initialProvider || initial?.provider === initialProvider
      ? initial
      : undefined;
  const [provider, setProvider] = useState<DatasetSourceProvider>(
    initialProvider ?? initialRepo?.provider ?? 'huggingface'
  );
  const [query, setQuery] = useState(initialRepo?.repository ?? '');
  const [revision, setRevision] = useState('');
  const [matches, setMatches] = useState<string[]>();
  const [repo, setRepo] = useState(initialRepo);
  const [config, setConfig] = useState(initialRepo?.catalog.configs[0]?.name);
  const [tab, setTab] = useState<BrowserTab>(
    initialRepo?.catalog.configs.length ? 'splits' : 'files'
  );
  const [selected, setSelected] = useState<DatasetHubSelection>();
  const [sample, setSample] = useState<DatasetFile>();
  const [busy, setBusy] = useState<BrowserRequest>();
  const [error, setError] = useState<{
    phase: BrowserRequest;
    message: string;
  }>();
  const request = useRef<AbortController>();

  useEffect(() => () => request.current?.abort(), []);

  const clearSelection = () => {
    setSelected(undefined);
    setSample(undefined);
  };

  const startRequest = (phase: BrowserRequest) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError(undefined);
    setBusy(phase);
    return controller;
  };

  const search = async (term: string) => {
    if (!term.trim()) return;
    const controller = startRequest('search');
    setMatches(undefined);
    try {
      const results: string[] = await searchDatasetSources(
        provider,
        term.trim(),
        controller.signal
      );
      if (!controller.signal.aborted) setMatches(results);
    } catch (cause) {
      if (!controller.signal.aborted)
        setError({
          phase: 'search',
          message: formErrorMessage(cause, t('searchFailed'))
        });
    } finally {
      if (!controller.signal.aborted) setBusy(undefined);
    }
  };

  const inspect = async (id: string) => {
    const repository = id.trim();
    if (!repository) return;
    const controller = startRequest('inspect');
    setQuery(repository);
    setRepo(undefined);
    clearSelection();
    try {
      const catalog: DatasetSourceCatalog = await inspectDatasetSource(
        provider,
        repository,
        revision.trim() || undefined,
        controller.signal
      );
      if (controller.signal.aborted) return;
      setRepo({ provider, repository, catalog });
      setConfig(
        catalog.configs.find((item) => item.name === 'default')?.name ??
          catalog.configs[0]?.name
      );
      setTab(catalog.configs.length ? 'splits' : 'files');
    } catch (cause) {
      if (!controller.signal.aborted)
        setError({
          phase: 'inspect',
          message: formErrorMessage(cause, t('inspectFailed'))
        });
    } finally {
      if (!controller.signal.aborted) setBusy(undefined);
    }
  };

  const loadSample = async (selection: DatasetHubSelection) => {
    const path = selection.paths[0];
    if (!path) return;
    const controller = startRequest('preview');
    setSelected(selection);
    setSample(undefined);
    const { provider, repository, catalog } = selection.repo;
    try {
      const file = await fetchDatasetSourceFile(
        provider,
        repository,
        catalog.revision,
        path,
        controller.signal
      );
      if (!controller.signal.aborted)
        setSample(parseDatasetFile(file.content, path));
    } catch (cause) {
      if (!controller.signal.aborted)
        setError({
          phase: 'preview',
          message: formErrorMessage(cause, t('previewFailed'))
        });
    } finally {
      if (!controller.signal.aborted) setBusy(undefined);
    }
  };

  const currentConfig = repo?.catalog.configs.find(
    (item) => item.name === config
  );
  const selectedLabel = selected ? selectionLabel(selected) : undefined;
  const previewColumns = sample?.columns.slice(0, 8) ?? [];
  const previewRows = sample?.records.slice(0, 5) ?? [];
  const disableAssignment = !selected || busy === 'inspect';
  const pick = () => {
    if (target && selected) onAssign(target, selected);
    else if (!target && repo) onChooseRepository(repo);
  };

  return (
    <GSDrawer
      open
      onClose={onClose}
      title={t('title')}
      zIndex={2000}
      mask={{ closable: false }}
      styles={{
        wrapper: { width: 'min(1380px, 100vw)' },
        body: { paddingBlock: 0, overflowY: lg ? 'hidden' : 'auto' }
      }}
      footer={
        <ModalFooter
          onCancel={onClose}
          onOk={pick}
          okText={t(target ? 'useSelection' : 'useRepository')}
          okBtnProps={{ disabled: target ? disableAssignment : !repo }}
        />
      }
    >
      <Row style={{ height: lg ? '100%' : undefined }}>
        <Col xs={24} lg={7}>
          <ColumnWrapper>
            <Flex vertical gap="middle">
              <Typography.Text strong>{t('searchTitle')}</Typography.Text>
              <Radio.Group
                optionType="button"
                value={provider}
                options={providers}
                aria-label={t('provider')}
                onChange={(event) => {
                  request.current?.abort();
                  setProvider(event.target.value as DatasetSourceProvider);
                  setBusy(undefined);
                  setQuery('');
                  setRevision('');
                  setRepo(undefined);
                  setMatches(undefined);
                  clearSelection();
                  setError(undefined);
                }}
              />
              <Input.Search
                allowClear
                maxLength={192}
                value={query}
                placeholder={common(
                  'postTraining.dataset.import.repositoryPlaceholder'
                )}
                aria-label={common('postTraining.dataset.import.repository')}
                loading={busy === 'search'}
                onChange={(event) => setQuery(event.target.value)}
                onSearch={(term) => void search(term)}
              />
              <Input
                allowClear
                maxLength={128}
                value={revision}
                aria-label={common('postTraining.dataset.import.revision')}
                placeholder={common(
                  'postTraining.dataset.import.defaultRevision'
                )}
                onChange={(event) => setRevision(event.target.value)}
              />
              <Button
                disabled={!query.trim()}
                loading={busy === 'inspect'}
                onClick={() => void inspect(query)}
              >
                {t('openRepository')}
              </Button>
              {matches?.length === 0 && (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={common(
                    'postTraining.dataset.import.noRepositories'
                  )}
                />
              )}
              {!!matches?.length && (
                <Flex vertical gap="small">
                  {matches.map((identifier) => (
                    <Button
                      key={identifier}
                      type={
                        repo?.repository === identifier ? 'primary' : 'default'
                      }
                      style={{
                        textAlign: 'start',
                        justifyContent: 'flex-start'
                      }}
                      onClick={() => void inspect(identifier)}
                    >
                      <AutoTooltip>{identifier}</AutoTooltip>
                    </Button>
                  ))}
                </Flex>
              )}
              {error?.phase === 'search' && (
                <Alert type="error" showIcon message={error.message} />
              )}
            </Flex>
          </ColumnWrapper>
        </Col>
        <Col
          xs={24}
          lg={10}
          style={{
            borderInlineStart: lg
              ? '1px solid var(--ant-color-border-secondary)'
              : undefined
          }}
        >
          <ColumnWrapper>
            <Spin spinning={busy === 'inspect'}>
              {error?.phase === 'inspect' ? (
                <Alert type="error" showIcon message={error.message} />
              ) : repo ? (
                <Flex vertical gap="middle">
                  <Flex vertical gap="small">
                    <Typography.Text strong style={wrap}>
                      {repo.repository}
                    </Typography.Text>
                    <Typography.Text type="secondary" style={wrap}>
                      {common('postTraining.dataset.import.revision')}{' '}
                      <Typography.Text code copyable>
                        {repo.catalog.revision}
                      </Typography.Text>
                    </Typography.Text>
                  </Flex>
                  {repo.catalog.readme && (
                    <Collapse
                      size="small"
                      items={[
                        {
                          key: 'readme',
                          label: 'README.md',
                          children: (
                            <Typography.Paragraph
                              style={{
                                ...wrap,
                                whiteSpace: 'pre-wrap',
                                maxHeight: 240,
                                overflowY: 'auto',
                                margin: 0
                              }}
                            >
                              {repo.catalog.readme}
                            </Typography.Paragraph>
                          )
                        }
                      ]}
                    />
                  )}
                  <Tabs
                    activeKey={tab}
                    size="small"
                    onChange={(key) => {
                      request.current?.abort();
                      setBusy(undefined);
                      setError(undefined);
                      setTab(key as BrowserTab);
                      clearSelection();
                    }}
                    items={[
                      {
                        key: 'splits',
                        label: t('splits'),
                        disabled: !repo.catalog.configs.length
                      },
                      { key: 'files', label: t('files') }
                    ]}
                  />
                  {tab === 'splits' && (
                    <BaseSelect
                      aria-label={t('subset')}
                      value={config}
                      options={repo.catalog.configs.map(({ name }) => ({
                        label: name,
                        value: name
                      }))}
                      onChange={(value: string) => {
                        request.current?.abort();
                        setBusy(undefined);
                        setError(undefined);
                        setConfig(value);
                        clearSelection();
                      }}
                    />
                  )}
                  <BaseSelect
                    aria-label={tab === 'files' ? t('file') : t('split')}
                    placeholder={tab === 'files' ? t('file') : t('split')}
                    value={
                      tab === 'files'
                        ? selected?.split
                          ? undefined
                          : selected?.paths[0]
                        : selected?.split
                    }
                    showSearch={{ optionFilterProp: 'label' }}
                    options={
                      tab === 'files'
                        ? repo.catalog.files.map((path) => ({
                            label: path,
                            value: path
                          }))
                        : (currentConfig?.splits.map((split) => ({
                            label: split.unavailable
                              ? t('unavailableSplit', { name: split.name })
                              : split.name,
                            value: split.name,
                            disabled: split.unavailable || !split.files.length
                          })) ?? [])
                    }
                    onChange={(value: string) => {
                      if (tab === 'files') {
                        void loadSample({ repo, paths: [value] });
                        return;
                      }
                      const index = currentConfig?.splits.find(
                        (item) => item.name === value
                      );
                      if (index && !index.unavailable) {
                        void loadSample({
                          repo,
                          config,
                          split: index.name,
                          paths: index.files
                        });
                      }
                    }}
                  />
                  {selected && (
                    <Flex vertical gap="small">
                      <Typography.Text strong>{t('samples')}</Typography.Text>
                      <Typography.Text type="secondary" style={wrap}>
                        {t('sampleFile', { path: selected.paths[0] })}
                      </Typography.Text>
                      {error?.phase === 'preview' ? (
                        <Alert type="error" showIcon message={error.message} />
                      ) : (
                        <Table
                          rowKey="index"
                          loading={busy === 'preview'}
                          loadend={busy !== 'preview'}
                          dataSource={previewRows}
                          scroll={{ x: true }}
                          columns={previewColumns.map((column) => ({
                            title: column,
                            dataIndex: column,
                            minWidth: 120,
                            render: (_, row) => (
                              <AutoTooltip>
                                {sampleCell(row.values[column])}
                              </AutoTooltip>
                            )
                          }))}
                        />
                      )}
                    </Flex>
                  )}
                </Flex>
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={t('chooseRepository')}
                />
              )}
            </Spin>
          </ColumnWrapper>
        </Col>
        <Col
          xs={24}
          lg={7}
          style={{
            borderInlineStart: lg
              ? '1px solid var(--ant-color-border-secondary)'
              : undefined
          }}
        >
          <ColumnWrapper>
            <Flex vertical gap="middle">
              <Typography.Text strong>{t('assignments')}</Typography.Text>
              {roles.map((role) => {
                const current = assignments[role];
                const willAssign = target === role && selected;
                return (
                  <Card key={role} size="small" title={t(`role.${role}`)}>
                    <Flex vertical gap="small">
                      {willAssign || current ? (
                        <Flex vertical gap="small">
                          <Typography.Text style={wrap}>
                            {(willAssign || current)?.repo.repository}
                          </Typography.Text>
                          <Typography.Text type="secondary" style={wrap}>
                            {willAssign
                              ? selectedLabel
                              : current && selectionLabel(current)}
                          </Typography.Text>
                        </Flex>
                      ) : (
                        <Typography.Text type="secondary">
                          {t('unassigned')}
                        </Typography.Text>
                      )}
                      {!target && (
                        <Button
                          disabled={disableAssignment}
                          onClick={() => {
                            if (selected) onAssign(role, selected);
                          }}
                        >
                          {t('useSelection')}
                        </Button>
                      )}
                    </Flex>
                  </Card>
                );
              })}
            </Flex>
          </ColumnWrapper>
        </Col>
      </Row>
    </GSDrawer>
  );
}

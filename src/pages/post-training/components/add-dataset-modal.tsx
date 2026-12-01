import {
  BaseSelect,
  FormDrawer,
  ModalFooter,
  SectionTitle,
  useSubmitLock
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Alert,
  Button,
  Card,
  Col,
  Collapse,
  Flex,
  Form,
  Input,
  Modal,
  Row,
  Segmented,
  Typography
} from 'antd';
import type { RcFile } from 'antd/es/upload';
import { useEffect, useRef, useState } from 'react';
import { DatasetFormatError } from '../config/dataset';
import {
  DatasetHubImportError,
  defaultColumnMapping,
  findDatasetSourceOverlap,
  maxDatasetBytes,
  maxDatasetRows,
  parseDatasetFile,
  readDatasetHubSelection,
  trainingRowsFromFile,
  type ColumnMapping
} from '../config/dataset-import';
import type {
  DatasetHubRepository,
  DatasetHubSelection,
  DatasetInput,
  DatasetSource,
  DatasetSourceProvider,
  DatasetSplit,
  TrainingDataset
} from '../config/types';
import { createDataset, fetchDatasetSourceFile } from '../services/requests';
import DatasetFormatHelp from './dataset-format-help';
import DatasetSourceBrowser from './dataset-source-browser';
import DatasetSplitImport, { type ImportedSplit } from './dataset-split-import';
import { formErrorMessage } from './form-error';

const splits: DatasetSplit[] = ['rows', 'validation_rows', 'evaluation_rows'];
const providerLabels = {
  huggingface: 'Hugging Face',
  modelscope: 'ModelScope'
};
type SourceKind = 'local' | DatasetSourceProvider;
type SplitMap<T> = Partial<Record<DatasetSplit, T>>;

interface MainSource {
  repo: DatasetHubRepository;
  config?: string;
}

interface BrowserState {
  target?: DatasetSplit;
  provider?: DatasetSourceProvider;
}

interface Props {
  onClose: () => void;
  onCreated: (dataset: TrainingDataset) => void;
}

function choicesFor({ repo, config }: MainSource) {
  const standard = repo.catalog.configs.find((item) => item.name === config);
  if (standard?.splits.length) {
    return standard.splits.map((split) => ({
      value: `split:${split.name}`,
      label: split.name,
      disabled: split.unavailable || !split.files.length,
      selection: {
        repo,
        paths: split.files,
        config,
        split: split.name
      } satisfies DatasetHubSelection
    }));
  }
  return repo.catalog.files.map((path) => ({
    value: `file:${path}`,
    label: path,
    disabled: false,
    selection: { repo, paths: [path], config } as DatasetHubSelection
  }));
}

function sameRepository(
  left?: DatasetHubRepository,
  right?: DatasetHubRepository
) {
  return (
    left?.provider === right?.provider &&
    left?.repository === right?.repository &&
    left?.catalog.revision === right?.catalog.revision
  );
}

function sameSelection(left: DatasetHubSelection, right: DatasetHubSelection) {
  return (
    sameRepository(left.repo, right.repo) &&
    left.config === right.config &&
    left.split === right.split &&
    left.paths.length === right.paths.length &&
    left.paths.every((path, index) => path === right.paths[index])
  );
}

function selectionLabel(selection: DatasetHubSelection) {
  return selection.config && selection.split
    ? `${selection.config} / ${selection.split}`
    : (selection.split ?? selection.paths[0]);
}

export default function AddDatasetModal({ onClose, onCreated }: Props) {
  const intl = useIntl();
  const [modal, modalContext] = Modal.useModal();
  const t = (key: string, values?: Record<string, string>) =>
    intl.formatMessage({ id: `postTraining.dataset.${key}` }, values);
  const [form] = Form.useForm<{ name: string }>();
  const [main, setMain] = useState<MainSource>();
  const [assignments, setAssignments] = useState<SplitMap<DatasetHubSelection>>(
    {}
  );
  const [localOverrides, setLocalOverrides] = useState<SplitMap<boolean>>({});
  const [files, setFiles] = useState<SplitMap<ImportedSplit>>({});
  const [browser, setBrowser] = useState<BrowserState>();
  const [error, setError] = useState('');
  const [missingTrainingFile, setMissingTrainingFile] = useState(false);
  const requests = useRef<SplitMap<AbortController>>({});
  const { loading, guard, release, run } = useSubmitLock();
  useEffect(
    () => () => {
      for (const request of Object.values(requests.current)) request.abort();
    },
    []
  );

  const roleLabel = (role: DatasetSplit) => t(`compact.${role}`);
  const sources: SplitMap<DatasetSource> = {};
  for (const role of splits) {
    const selected = files[role];
    if (selected?.rows?.length && selected.source)
      sources[role] = selected.source;
  }
  const overlap = findDatasetSourceOverlap(sources);
  const hasFileErrors =
    !!overlap ||
    splits.some((split) => files[split]?.reading || files[split]?.error);
  const options = main ? choicesFor(main) : [];

  const formatError = (reason: unknown): string => {
    if (reason instanceof DatasetHubImportError) {
      const detail =
        reason.kind === 'partFailed'
          ? formatError(reason.reason)
          : t(
              reason.kind === 'tooManyFiles' ||
                reason.kind === 'changedRevision'
                ? `compact.${reason.kind}`
                : reason.kind
            );
      return reason.path ? `${reason.path} · ${detail}` : detail;
    }
    if (reason instanceof DatasetFormatError) {
      const errorName =
        reason.source === 'evaluation'
          ? 'badEvaluationRow'
          : reason.source === 'task'
            ? 'badTask'
            : 'badRow';
      return intl.formatMessage(
        { id: `postTraining.dataset.${errorName}` },
        { line: reason.line }
      );
    }
    return formErrorMessage(reason, t('readFailed'));
  };

  const update = (role: DatasetSplit, view?: ImportedSplit) => {
    setFiles((previous) => ({ ...previous, [role]: view }));
    setError('');
    if (role === 'rows') setMissingTrainingFile(false);
  };

  const prepare = (
    role: DatasetSplit,
    view: ImportedSplit,
    mapping?: ColumnMapping
  ) => {
    const data = view.dataset;
    if (!data) return;
    const next = {
      ...view,
      mapping,
      rows: undefined,
      reading: false,
      error: undefined
    };
    if (mapping && !mapping.prompt) {
      update(role, { ...next, error: t('import.promptRequired') });
      return;
    }
    try {
      update(role, {
        ...next,
        rows: trainingRowsFromFile(data, role === 'evaluation_rows', mapping)
      });
    } catch (reason) {
      update(role, { ...next, error: formatError(reason) });
    }
  };

  const beginRead = (role: DatasetSplit) => {
    requests.current[role]?.abort();
    const controller = new AbortController();
    requests.current[role] = controller;
    return controller.signal;
  };

  const loadLocal = async (role: DatasetSplit, localFile?: RcFile) => {
    const signal = beginRead(role);
    if (!localFile) {
      update(role);
      return;
    }
    const view: ImportedSplit = { localFile };
    update(role, { ...view, reading: true });
    if (!/\.(?:jsonl|ndjson|json|csv)$/i.test(localFile.name)) {
      update(role, { ...view, error: t('unsupportedFile') });
      return;
    }
    if (localFile.size > maxDatasetBytes) {
      update(role, { ...view, error: t('fileTooLarge') });
      return;
    }
    try {
      const content = await localFile.text();
      if (signal.aborted) return;
      const dataset = parseDatasetFile(content, localFile.name);
      if (!dataset.records.length || dataset.records.length > maxDatasetRows) {
        return update(role, {
          ...view,
          error: t(
            dataset.records.length
              ? 'tooManyRows'
              : dataset.toolUseGame
                ? 'noLookupTasks'
                : 'emptyFile'
          )
        });
      }
      prepare(role, { ...view, dataset }, defaultColumnMapping(dataset));
    } catch (reason) {
      if (!signal.aborted)
        update(role, { ...view, error: formatError(reason) });
    }
  };

  const assignHub = async (
    role: DatasetSplit,
    selection?: DatasetHubSelection
  ) => {
    setAssignments((previous) => ({ ...previous, [role]: selection }));
    setLocalOverrides((previous) => ({ ...previous, [role]: false }));
    const signal = beginRead(role);
    if (!selection) {
      update(role);
      return;
    }
    update(role, { reading: true });
    try {
      const { dataset, source } = await readDatasetHubSelection(
        selection,
        fetchDatasetSourceFile,
        signal
      );
      if (!signal.aborted)
        prepare(role, { dataset, source }, defaultColumnMapping(dataset));
    } catch (reason) {
      if (!signal.aborted) update(role, { error: formatError(reason) });
    }
  };

  const assignLocal = (role: DatasetSplit) => {
    requests.current[role]?.abort();
    setAssignments((previous) => ({ ...previous, [role]: undefined }));
    setLocalOverrides((previous) => ({ ...previous, [role]: true }));
    update(role);
  };

  const resetSource = (next?: MainSource) => {
    for (const controller of Object.values(requests.current))
      controller.abort();
    setMain(next);
    setAssignments({});
    setLocalOverrides({});
    setFiles({});
    setError('');
    setMissingTrainingFile(false);
    if (!next) return;
    const initial = choicesFor(next).filter((choice) => !choice.disabled);
    const train = initial.find((choice) => choice.selection.split === 'train');
    const validation = initial.find(
      (choice) => choice.selection.split === 'validation'
    );
    if (train) void assignHub('rows', train.selection);
    if (validation) void assignHub('validation_rows', validation.selection);
  };

  const switchSource = (next?: MainSource) => {
    const hasAssignments =
      Object.values(assignments).some(Boolean) ||
      Object.values(files).some((item) => item?.localFile);
    if (!hasAssignments) {
      resetSource(next);
      return;
    }
    modal.confirm({
      title: t('compact.resetTitle'),
      content: t('compact.resetBody'),
      onOk: () => resetSource(next)
    });
  };

  const chooseRepository = (repository: DatasetHubRepository) => {
    setBrowser(undefined);
    if (sameRepository(main?.repo, repository)) return;
    const cfgs = repository.catalog.configs;
    switchSource({
      repo: repository,
      config: (cfgs.find(({ name }) => name === 'default') ?? cfgs[0])?.name
    });
  };

  const renderRole = (role: DatasetSplit) => {
    const selection = assignments[role];
    const local = !!localOverrides[role] || (!main && !selection);
    const selected =
      selection &&
      options.find((item) => sameSelection(item.selection, selection));
    const override = selection && !selected;
    return (
      <Col key={role} xs={24} sm={8}>
        <DatasetSplitImport
          label={roleLabel(role)}
          split={role}
          disabled={loading}
          missingTrainingFile={role === 'rows' && missingTrainingFile}
          view={files[role]}
          onFileChange={
            local ? (file) => void loadLocal(role, file) : undefined
          }
          onMappingChange={(mapping) => {
            const view = files[role];
            if (view) prepare(role, view, mapping);
          }}
        >
          {local && main && (
            <Typography.Text type="secondary">
              {t('catalogLocal')}
            </Typography.Text>
          )}
          {!local && (
            <BaseSelect
              id={`dataset-role-${role}`}
              aria-label={roleLabel(role)}
              placeholder={t(
                role === 'rows' ? 'compact.chooseSplit' : 'compact.noAssignment'
              )}
              value={selected?.value ?? (override ? 'override' : undefined)}
              allowClear
              disabled={loading}
              showSearch={{ optionFilterProp: 'label' }}
              options={[
                ...options,
                ...(override
                  ? [
                      {
                        value: 'override',
                        label: sameRepository(main?.repo, selection.repo)
                          ? selectionLabel(selection)
                          : `${selectionLabel(selection)} · ${selection.repo.repository}`
                      }
                    ]
                  : [])
              ]}
              onChange={(value) => {
                if (value === 'override') return;
                const next = options.find((item) => item.value === value);
                void assignHub(role, next?.selection);
              }}
            />
          )}
          {!local &&
            selection &&
            files[role]?.error &&
            !files[role]?.dataset && (
              <Button
                type="link"
                size="small"
                disabled={loading}
                style={{ paddingInline: 0, alignSelf: 'flex-start' }}
                onClick={() => void assignHub(role, selection)}
              >
                {t('compact.retry')}
              </Button>
            )}
        </DatasetSplitImport>
      </Col>
    );
  };

  const submit = ({ name }: { name: string }) =>
    run(async () => {
      if (hasFileErrors) return;
      if (!files.rows?.rows?.length) {
        setMissingTrainingFile(true);
        return;
      }
      const input: DatasetInput = {
        name: name.trim(),
        rows: files.rows.rows,
        validation_rows: files.validation_rows?.rows,
        evaluation_rows: files.evaluation_rows?.rows,
        ...(Object.keys(sources).length ? { sources } : {})
      };
      if (
        new TextEncoder().encode(JSON.stringify(input)).length > maxDatasetBytes
      ) {
        setError(t('payloadTooLarge'));
        return;
      }
      try {
        onCreated(await createDataset(input));
      } catch (reason) {
        setError(formErrorMessage(reason, t('createFailed')));
      }
    });

  const cancel = () => {
    if (!loading) onClose();
  };
  return (
    <>
      {modalContext}
      <FormDrawer
        open
        title={t('add')}
        width="min(820px, 100vw)"
        onCancel={cancel}
        footer={
          <ModalFooter
            onCancel={cancel}
            onOk={() => guard(() => form.submit())}
            loading={loading}
            okBtnProps={{ disabled: hasFileErrors }}
            okText={intl.formatMessage({ id: 'common.button.import' })}
          />
        }
      >
        <Form
          form={form}
          layout="vertical"
          disabled={loading}
          onValuesChange={() => setError('')}
          onFinish={submit}
          onFinishFailed={release}
        >
          <Form.Item
            name="name"
            label={intl.formatMessage({ id: 'common.table.name' })}
            rules={[{ required: true, whitespace: true, max: 120 }]}
          >
            <Input maxLength={120} />
          </Form.Item>
          <SectionTitle className="m-b-8" extra={<DatasetFormatHelp />}>
            {t('compact.mainSource')}
          </SectionTitle>
          <Flex vertical gap="small" className="m-b-16">
            <Segmented<SourceKind>
              aria-label={t('compact.mainSource')}
              value={main?.repo.provider ?? 'local'}
              disabled={loading}
              options={[
                { value: 'local', label: t('catalogLocal') },
                { value: 'huggingface', label: providerLabels.huggingface },
                { value: 'modelscope', label: providerLabels.modelscope }
              ]}
              onChange={(kind) => {
                if (kind === 'local') switchSource();
                else setBrowser({ provider: kind });
              }}
            />
            {main ? (
              <Card size="small">
                <Flex align="center" justify="space-between" wrap gap="small">
                  <Flex vertical>
                    <Typography.Text
                      strong
                      style={{ overflowWrap: 'anywhere' }}
                    >
                      {main.repo.repository}
                    </Typography.Text>
                    <Typography.Text
                      type="secondary"
                      title={main.repo.catalog.revision}
                    >
                      {providerLabels[main.repo.provider]} ·{' '}
                      {main.repo.catalog.revision.slice(0, 8)}
                    </Typography.Text>
                  </Flex>
                  <Button
                    size="small"
                    disabled={loading}
                    onClick={() => setBrowser({})}
                  >
                    {t('compact.browse')}
                  </Button>
                </Flex>
              </Card>
            ) : (
              <Typography.Text type="secondary">
                {t('inputFormats')}
              </Typography.Text>
            )}
          </Flex>
          {!!main?.repo.catalog.configs.length && (
            <Form.Item
              label={t('compact.subset')}
              htmlFor="dataset-shared-subset"
            >
              <BaseSelect
                id="dataset-shared-subset"
                value={main.config}
                disabled={loading}
                options={main.repo.catalog.configs.map(({ name }) => ({
                  value: name,
                  label: name
                }))}
                onChange={(config) => switchSource({ repo: main.repo, config })}
              />
            </Form.Item>
          )}
          <Row gutter={[12, 0]}>{splits.map(renderRole)}</Row>
          <Collapse
            size="small"
            className="m-b-16"
            items={[
              {
                key: 'sources',
                label: t('compact.advanced'),
                children: (
                  <Row gutter={[12, 12]}>
                    {splits.map((role) => (
                      <Col key={role} xs={24} sm={8}>
                        <Flex vertical gap="small">
                          <Typography.Text strong>
                            {roleLabel(role)}
                          </Typography.Text>
                          <Flex wrap gap="small">
                            <Button
                              size="small"
                              disabled={loading}
                              onClick={() => setBrowser({ target: role })}
                            >
                              {t('compact.browseOverride')}
                            </Button>
                            {((main && !localOverrides[role]) ||
                              assignments[role]) && (
                              <Button
                                size="small"
                                disabled={loading}
                                onClick={() => assignLocal(role)}
                              >
                                {t('catalogLocal')}
                              </Button>
                            )}
                            {main && localOverrides[role] && (
                              <Button
                                size="small"
                                disabled={loading}
                                onClick={() => void assignHub(role)}
                              >
                                {t('compact.useMainSource')}
                              </Button>
                            )}
                          </Flex>
                        </Flex>
                      </Col>
                    ))}
                  </Row>
                )
              }
            ]}
          />
          {overlap && (
            <Alert
              type="error"
              showIcon
              message={t('compact.overlap', {
                first: roleLabel(overlap[0]),
                second: roleLabel(overlap[1])
              })}
            />
          )}
          {error && <Alert type="error" showIcon message={error} />}
        </Form>
      </FormDrawer>
      {browser && (
        <DatasetSourceBrowser
          initial={
            (browser.target && assignments[browser.target]?.repo) || main?.repo
          }
          initialProvider={browser.provider}
          target={browser.target}
          assignments={assignments}
          onChooseRepository={chooseRepository}
          onAssign={(role, selection) => {
            setBrowser(undefined);
            void assignHub(role, selection);
          }}
          onClose={() => setBrowser(undefined)}
        />
      )}
    </>
  );
}

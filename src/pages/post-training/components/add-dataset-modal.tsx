import { sourceDrawerFooterStyle } from '@/pages/llmodels/components/source-drawer-layout';
import {
  BaseSelect,
  Input as CInput,
  FormDrawer,
  ModalFooter,
  SectionTitle,
  Select,
  useSubmitLock
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Alert,
  Button,
  Col,
  Collapse,
  Flex,
  Form,
  Modal,
  Row,
  Typography
} from 'antd';
import type { RcFile } from 'antd/es/upload';
import { useEffect, useRef, useState, type ReactNode } from 'react';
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
type SplitMap<T> = Partial<Record<DatasetSplit, T>>;

interface MainSource {
  repo: DatasetHubRepository;
  config?: string;
}

interface Props {
  provider?: DatasetSourceProvider;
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
    disabled:
      !!repo.catalog.directory &&
      (repo.catalog.file_sizes?.[path] ?? 0) > maxDatasetBytes,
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

export default function AddDatasetModal({
  provider,
  onClose,
  onCreated
}: Props) {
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
  const [overrideRole, setOverrideRole] = useState<DatasetSplit>();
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

  const resetSource = (next: MainSource) => {
    for (const controller of Object.values(requests.current))
      controller.abort();
    setMain(next);
    setAssignments({});
    setLocalOverrides({});
    setFiles({});
    setError('');
    setMissingTrainingFile(false);
    const initial = choicesFor(next).filter((choice) => !choice.disabled);
    const train = initial.find((choice) => choice.selection.split === 'train');
    const validation = initial.find(
      (choice) => choice.selection.split === 'validation'
    );
    if (train) void assignHub('rows', train.selection);
    if (validation) void assignHub('validation_rows', validation.selection);
  };

  const switchSource = async (next: MainSource) => {
    const hasAssignments =
      Object.values(assignments).some(Boolean) ||
      Object.values(files).some((item) => item?.localFile);
    if (
      hasAssignments &&
      !(await modal.confirm({
        title: t('compact.resetTitle'),
        content: t('compact.resetBody')
      }))
    ) {
      return false;
    }
    resetSource(next);
    return true;
  };

  const chooseRepository = async (repo: DatasetHubRepository) => {
    if (sameRepository(main?.repo, repo)) return true;
    const configs = repo.catalog.configs;
    const changed = await switchSource({
      repo,
      config: (configs.find(({ name }) => name === 'default') ?? configs[0])
        ?.name
    });
    if (changed && !form.getFieldValue('name')?.trim()) {
      form.setFieldValue(
        'name',
        repo.repository.split('/').at(-1)?.slice(0, 120)
      );
    }
    return changed;
  };

  const renderRole = (
    role: DatasetSplit,
    previewSelection?: DatasetHubSelection
  ) => {
    const selection = assignments[role];
    const local = !!localOverrides[role] || (!provider && !selection);
    const selected =
      selection &&
      options.find((item) => sameSelection(item.selection, selection));
    const override = selection && !selected;
    const preview =
      previewSelection &&
      sameRepository(previewSelection.repo, main?.repo) &&
      !options.some(({ selection: choice }) =>
        sameSelection(choice, previewSelection)
      ) &&
      (!selection || !sameSelection(selection, previewSelection))
        ? previewSelection
        : undefined;
    return (
      <Col key={role} xs={24} sm={provider ? 24 : 8}>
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
              disabled={loading || (!main && !selection)}
              showSearch={{ optionFilterProp: 'label' }}
              options={[
                ...options.map((item) =>
                  item.disabled && main?.repo.catalog.directory
                    ? {
                        ...item,
                        label: t('explorer.oversizedFile', { name: item.label })
                      }
                    : item
                ),
                ...(preview
                  ? [{ value: 'preview', label: selectionLabel(preview) }]
                  : []),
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
                void assignHub(
                  role,
                  value === 'preview' ? preview : next?.selection
                );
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
  const footer = (inspecting = false) => (
    <ModalFooter
      onCancel={cancel}
      onOk={() => guard(() => form.submit())}
      loading={loading}
      okBtnProps={{
        disabled: hasFileErrors || inspecting || (!!provider && !main)
      }}
      okText={intl.formatMessage({ id: 'common.button.import' })}
      style={provider ? sourceDrawerFooterStyle : undefined}
    />
  );

  const renderForm = (
    previewSelection?: DatasetHubSelection,
    revisionControl?: ReactNode
  ) => (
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
        rules={[{ required: true, whitespace: true, max: 120 }]}
      >
        <CInput.Input
          label={intl.formatMessage({ id: 'common.table.name' })}
          maxLength={120}
          required
        />
      </Form.Item>
      {provider ? (
        <>
          <Form.Item>
            <Select
              label={intl.formatMessage({ id: 'models.form.source' })}
              value={provider}
              options={[{ value: provider, label: providerLabels[provider] }]}
              required
              disabled
            />
          </Form.Item>
          <Form.Item>
            <CInput.Input
              label={intl.formatMessage({ id: 'models.form.repoid' })}
              value={main?.repo.repository}
              required
              disabled
            />
          </Form.Item>
          {!!main?.repo.catalog.configs.length && (
            <Form.Item>
              <Select
                label={t('compact.subset')}
                value={main.config}
                options={main.repo.catalog.configs.map(({ name }) => ({
                  value: name,
                  label: name
                }))}
                onChange={(config: string) => {
                  if (config !== main.config)
                    void switchSource({ repo: main.repo, config });
                }}
              />
            </Form.Item>
          )}
        </>
      ) : (
        <>
          <SectionTitle className="m-b-8" extra={<DatasetFormatHelp />}>
            {t('catalogLocal')}
          </SectionTitle>
          <Typography.Paragraph type="secondary">
            {t('inputFormats')}
          </Typography.Paragraph>
        </>
      )}
      <Row gutter={[12, 0]}>
        {splits.map((role) => renderRole(role, previewSelection))}
      </Row>
      <Collapse
        size="small"
        className="m-b-16"
        items={[
          {
            key: 'sources',
            label: t('compact.advanced'),
            children: (
              <>
                {revisionControl}
                <Row gutter={[12, 12]}>
                  {splits.map((role) => (
                    <Col key={role} xs={24} sm={provider ? 24 : 8}>
                      <Flex vertical gap="small">
                        <Typography.Text strong>
                          {roleLabel(role)}
                        </Typography.Text>
                        <Flex wrap gap="small">
                          <Button
                            size="small"
                            disabled={loading}
                            onClick={() => setOverrideRole(role)}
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
              </>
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
  );

  return (
    <>
      {modalContext}
      {provider ? (
        <DatasetSourceBrowser
          initial={main?.repo}
          initialProvider={provider}
          onChooseRepository={chooseRepository}
          onAssign={assignHub}
          onClose={cancel}
          configuration={renderForm}
          importFooter={footer}
        />
      ) : (
        <FormDrawer
          open
          title={t('add')}
          width="min(820px, 100vw)"
          onCancel={cancel}
          footer={footer()}
        >
          {renderForm()}
        </FormDrawer>
      )}
      {overrideRole && (
        <DatasetSourceBrowser
          initial={assignments[overrideRole]?.repo ?? main?.repo}
          target={overrideRole}
          onChooseRepository={chooseRepository}
          onAssign={(role, selection) => {
            setOverrideRole(undefined);
            void assignHub(role, selection);
          }}
          onClose={() => setOverrideRole(undefined)}
          configuration={renderForm}
          importFooter={footer}
        />
      )}
    </>
  );
}

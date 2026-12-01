import SourceDrawerLayout, {
  sourceDrawerFooterStyle,
  sourceDrawerWidth
} from '@/pages/llmodels/components/source-drawer-layout';
import TitleWrapper from '@/pages/llmodels/components/title-wrapper';
import { DownOutlined } from '@ant-design/icons';
import {
  Input as CInput,
  DropdownActions,
  GSDrawer,
  ModalFooter,
  Select
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, Form, Grid } from 'antd';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode
} from 'react';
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
  inspectDatasetSource
} from '../services/requests';
import DatasetBrowserRepository from './dataset-browser-repository';
import DatasetBrowserSearch from './dataset-browser-search';
import { formErrorMessage } from './form-error';

const providers = [
  { label: 'Hugging Face', value: 'huggingface' },
  { label: 'ModelScope', value: 'modelscope' }
];

const roles: DatasetSplit[] = ['rows', 'validation_rows', 'evaluation_rows'];

type BrowserTab = 'splits' | 'files';
type BrowserRequest = 'inspect' | 'preview';

interface Props {
  initial?: DatasetHubRepository;
  initialProvider?: DatasetSourceProvider;
  target?: DatasetSplit;
  onChooseRepository: (repo: DatasetHubRepository) => Promise<boolean>;
  onAssign: (split: DatasetSplit, selection: DatasetHubSelection) => void;
  onClose: () => void;
  configuration: (
    selected: DatasetHubSelection | undefined,
    revisionControl: ReactNode
  ) => ReactNode;
  importFooter: (inspecting: boolean) => ReactNode;
}

export default function DatasetSourceBrowser({
  initial,
  initialProvider,
  target,
  onChooseRepository,
  onAssign,
  onClose,
  configuration,
  importFooter
}: Props) {
  const intl = useIntl();
  const t = (id: string) =>
    intl.formatMessage({ id: `postTraining.dataset.explorer.${id}` });
  const common = (id: string) => intl.formatMessage({ id });
  const { lg } = Grid.useBreakpoint();
  const initialRepo =
    !initialProvider || initial?.provider === initialProvider
      ? initial
      : undefined;
  const [provider, setProvider] = useState(
    initialProvider ?? initialRepo?.provider ?? 'huggingface'
  );
  const [revision, setRevision] = useState('');
  const [pendingRepository, setPendingRepository] = useState<string>();
  const [repo, setRepo] = useState(initialRepo);
  const [config, setConfig] = useState(
    initialRepo?.catalog.configs.find(({ name }) => name === 'default')?.name ??
      initialRepo?.catalog.configs[0]?.name
  );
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

  const resetPreview = () => {
    if (busy === 'inspect') return;
    request.current?.abort();
    setBusy(undefined);
    setError(undefined);
    clearSelection();
  };

  const startRequest = (phase: BrowserRequest) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError(undefined);
    setBusy(phase);
    return controller;
  };

  const inspect = async (repository: string, requestedRevision?: string) => {
    const controller = startRequest('inspect');
    setPendingRepository(repository);
    try {
      const catalog: DatasetSourceCatalog = await inspectDatasetSource(
        provider,
        repository,
        requestedRevision,
        controller.signal
      );
      if (controller.signal.aborted) return;
      const next = { provider, repository, catalog };
      if (!target && !(await onChooseRepository(next))) return;
      if (controller.signal.aborted) return;
      setRepo(next);
      setConfig(
        catalog.configs.find(({ name }) => name === 'default')?.name ??
          catalog.configs[0]?.name
      );
      setTab(catalog.configs.length ? 'splits' : 'files');
      clearSelection();
      if (!requestedRevision) setRevision('');
    } catch (cause) {
      if (!controller.signal.aborted)
        setError({
          phase: 'inspect',
          message: formErrorMessage(cause, t('inspectFailed'))
        });
    } finally {
      if (!controller.signal.aborted) {
        setPendingRepository(undefined);
        setBusy(undefined);
      }
    }
  };

  const loadSample = async (selection: DatasetHubSelection) => {
    const path = selection.paths[0];
    if (!path || busy === 'inspect') return;
    const controller = startRequest('preview');
    setSelected(selection);
    setSample(undefined);
    const source = selection.repo;
    try {
      const file = await fetchDatasetSourceFile(
        source.provider,
        source.repository,
        source.catalog.revision,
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

  const revisionControl = repo && (
    <Form.Item>
      <CInput.Input
        label={common('postTraining.dataset.import.revision')}
        placeholder={repo.catalog.revision}
        value={revision}
        maxLength={128}
        disabled={busy === 'inspect'}
        suffix={
          <Button
            type="link"
            size="small"
            disabled={busy === 'inspect'}
            onClick={() =>
              void inspect(repo.repository, revision.trim() || undefined)
            }
          >
            {t('openRepository')}
          </Button>
        }
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          setRevision(event.target.value)
        }
        onPressEnter={(event: KeyboardEvent<HTMLInputElement>) => {
          event.preventDefault();
          void inspect(repo.repository, revision.trim() || undefined);
        }}
      />
    </Form.Item>
  );

  return (
    <GSDrawer
      open
      onClose={onClose}
      title={target ? t('title') : common('postTraining.dataset.add')}
      mask={{ closable: false }}
      styles={{
        wrapper: { width: lg ? sourceDrawerWidth : '100vw' },
        body: { overflowY: lg ? 'hidden' : 'auto' }
      }}
      footer={false}
    >
      <SourceDrawerLayout
        search={
          <DatasetBrowserSearch
            provider={provider}
            repository={pendingRepository ?? repo?.repository}
            opening={busy === 'inspect'}
            onSelectRepository={(id) => void inspect(id)}
          />
        }
        details={
          <DatasetBrowserRepository
            key={
              repo?.catalog.directory
                ? `${repo.provider}/${repo.repository}@${repo.catalog.revision}`
                : undefined
            }
            repo={repo}
            busy={busy}
            inspectError={
              error?.phase === 'inspect' ? error.message : undefined
            }
            previewError={
              error?.phase === 'preview' ? error.message : undefined
            }
            config={config}
            onConfigChange={(value) => {
              resetPreview();
              setConfig(value);
            }}
            tab={tab}
            onTabChange={(value) => {
              resetPreview();
              setTab(value);
            }}
            selected={selected}
            onSelect={(selection) => void loadSample(selection)}
            onDirectoryChange={resetPreview}
            sample={sample}
            sampleAction={
              !target &&
              selected &&
              !busy &&
              !error && (
                <DropdownActions
                  menu={{
                    items: roles.map((role) => ({
                      key: role,
                      label: common(`postTraining.dataset.compact.${role}`)
                    })),
                    onClick: ({ key }) =>
                      onAssign(key as DatasetSplit, selected)
                  }}
                  placement="bottomRight"
                  trigger={['click']}
                >
                  <Button
                    size="small"
                    icon={<DownOutlined />}
                    iconPlacement="end"
                  >
                    {t('useFor')}
                  </Button>
                </DropdownActions>
              )
            }
          />
        }
        configuration={
          <>
            <TitleWrapper>
              {target
                ? common(`postTraining.dataset.compact.${target}`)
                : common('models.form.configurations')}
            </TitleWrapper>
            {target ? (
              <Form layout="vertical">
                <Form.Item>
                  <Select
                    label={common('models.form.source')}
                    value={provider}
                    options={providers}
                    onChange={(value: DatasetSourceProvider) => {
                      request.current?.abort();
                      setProvider(value);
                      setRepo(undefined);
                      setPendingRepository(undefined);
                      setRevision('');
                      setBusy(undefined);
                      setError(undefined);
                      clearSelection();
                    }}
                  />
                </Form.Item>
                <Form.Item>
                  <CInput.Input
                    label={common('models.form.repoid')}
                    value={repo?.repository}
                    disabled
                  />
                </Form.Item>
                <Form.Item>
                  <CInput.Input
                    label={t(selected?.split ? 'splits' : 'files')}
                    value={
                      selected?.split
                        ? `${selected.config} / ${selected.split}`
                        : selected?.paths[0]
                    }
                    disabled
                  />
                </Form.Item>
                {revisionControl}
              </Form>
            ) : (
              configuration(selected, revisionControl)
            )}
          </>
        }
        footer={
          target ? (
            <ModalFooter
              onCancel={onClose}
              onOk={() => selected && onAssign(target, selected)}
              okText={t('useSelection')}
              okBtnProps={{ disabled: !selected || !!busy || !!error }}
              style={sourceDrawerFooterStyle}
            />
          ) : (
            importFooter(busy === 'inspect')
          )
        }
      />
    </GSDrawer>
  );
}

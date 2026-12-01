import { BaseSelect } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import {
  Alert,
  AutoComplete,
  Button,
  Col,
  Flex,
  Input,
  Row,
  Typography
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import type {
  DatasetSource,
  DatasetSourceFiles,
  DatasetSourceProvider
} from '../config/types';
import {
  fetchDatasetSourceFile,
  fetchDatasetSourceFiles,
  searchDatasetSources
} from '../services/requests';
import { formErrorMessage } from './form-error';

interface Props {
  provider: DatasetSourceProvider;
  disabled?: boolean;
  onLoad: (content: string, source: DatasetSource) => void;
  onClear: () => void;
  onBusy: () => void;
}

export default function DatasetHubFilePicker({
  provider,
  disabled,
  onLoad,
  onClear,
  onBusy
}: Props) {
  const intl = useIntl();
  const t = (key: string) =>
    intl.formatMessage({ id: `postTraining.dataset.import.${key}` });
  const [repository, setRepository] = useState('');
  const [revision, setRevision] = useState('');
  const [files, setFiles] = useState<DatasetSourceFiles>();
  const [path, setPath] = useState<string>();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [busy, setBusy] = useState<'search' | 'files' | 'read'>();
  const [error, setError] = useState('');
  const request = useRef<AbortController>();
  useEffect(() => () => request.current?.abort(), []);

  const resetFile = () => {
    request.current?.abort();
    setBusy(undefined);
    setError('');
    setFiles(undefined);
    setPath(undefined);
    onClear();
  };

  const search = async () => {
    const query = repository.trim();
    if (!query) return;
    resetFile();
    setSuggestions([]);
    setSuggestionsOpen(false);
    const controller = new AbortController();
    request.current = controller;
    setBusy('search');
    try {
      const results = await searchDatasetSources(
        provider,
        query,
        controller.signal
      );
      if (controller.signal.aborted) return;
      setSuggestions(results);
      setSuggestionsOpen(results.length > 0);
      if (!results.length) setError(t('noRepositories'));
    } catch (reason) {
      if (!controller.signal.aborted)
        setError(formErrorMessage(reason, t('hubFailed')));
    } finally {
      if (!controller.signal.aborted) setBusy(undefined);
    }
  };

  const list = async () => {
    const repo = repository.trim();
    if (!repo) return;
    resetFile();
    setSuggestionsOpen(false);
    const controller = new AbortController();
    request.current = controller;
    setBusy('files');
    try {
      const result = await fetchDatasetSourceFiles(
        provider,
        repo,
        revision.trim() || undefined,
        controller.signal
      );
      if (controller.signal.aborted) return;
      setFiles(result);
      if (result.files.length === 1) setPath(result.files[0]);
    } catch (reason) {
      if (!controller.signal.aborted)
        setError(formErrorMessage(reason, t('hubFailed')));
    } finally {
      if (!controller.signal.aborted) setBusy(undefined);
    }
  };

  const read = async () => {
    if (!files || !path) return;
    request.current?.abort();
    setError('');
    onBusy();
    const controller = new AbortController();
    request.current = controller;
    setBusy('read');
    const repo = repository.trim();
    try {
      const result = await fetchDatasetSourceFile(
        provider,
        repo,
        files.revision,
        path,
        controller.signal
      );
      if (!controller.signal.aborted) {
        onLoad(result.content, {
          provider,
          repository: repo,
          revision: result.revision,
          path,
          sha256: result.sha256
        });
      }
    } catch (reason) {
      if (!controller.signal.aborted) {
        onClear();
        setError(formErrorMessage(reason, t('hubFailed')));
      }
    } finally {
      if (!controller.signal.aborted) setBusy(undefined);
    }
  };

  return (
    <Flex vertical gap="small">
      <Row gutter={[12, 12]}>
        <Col xs={24} sm={16}>
          <Flex vertical gap="small">
            <Typography.Text>{t('repository')}</Typography.Text>
            <AutoComplete
              allowClear
              aria-label={t('repository')}
              disabled={disabled}
              placeholder={t('repositoryPlaceholder')}
              value={repository}
              options={suggestions.map((repo) => ({
                value: repo,
                label: repo
              }))}
              open={suggestionsOpen}
              onOpenChange={(open) =>
                setSuggestionsOpen(open && suggestions.length > 0)
              }
              onSelect={() => setSuggestionsOpen(false)}
              onChange={(value) => {
                setRepository(value);
                resetFile();
              }}
            />
          </Flex>
        </Col>
        <Col xs={24} sm={8}>
          <Flex vertical gap="small">
            <Typography.Text>{t('revision')}</Typography.Text>
            <Input
              aria-label={t('revision')}
              disabled={disabled}
              value={revision}
              placeholder={t('defaultRevision')}
              onChange={(event) => {
                setRevision(event.target.value);
                resetFile();
              }}
            />
          </Flex>
        </Col>
      </Row>
      <Flex gap="small" wrap>
        <Button
          size="small"
          onClick={() => void search()}
          loading={busy === 'search'}
          disabled={disabled || !repository.trim() || !!busy}
        >
          {t('searchRepositories')}
        </Button>
        <Button
          size="small"
          onClick={() => void list()}
          loading={busy === 'files'}
          disabled={disabled || !repository.trim() || !!busy}
        >
          {t('listFiles')}
        </Button>
      </Flex>
      {files && (
        <Flex vertical gap="small">
          <Typography.Text type="secondary">
            {intl.formatMessage(
              { id: 'postTraining.dataset.import.resolvedRevision' },
              { revision: files.revision }
            )}
          </Typography.Text>
          {files.files.length ? (
            <Flex gap="small" wrap>
              <BaseSelect
                aria-label={t('sourceFile')}
                placeholder={t('sourceFile')}
                showSearch={{ optionFilterProp: 'label' }}
                value={path}
                options={files.files.map((name) => ({
                  value: name,
                  label: name
                }))}
                disabled={disabled || !!busy}
                style={{ flex: '1 1 220px', minWidth: 0 }}
                onChange={(value) => {
                  setPath(value);
                  setError('');
                  onClear();
                }}
              />
              <Button
                disabled={disabled || !path || !!busy}
                loading={busy === 'read'}
                onClick={() => void read()}
              >
                {t('loadPreview')}
              </Button>
            </Flex>
          ) : (
            <Typography.Text type="secondary">{t('noFiles')}</Typography.Text>
          )}
        </Flex>
      )}
      {error && <Alert type="error" showIcon message={error} />}
    </Flex>
  );
}

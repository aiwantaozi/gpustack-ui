import FileSkeleton from '@/pages/llmodels/components/model-source/file-skeleton';
import TitleWrapper from '@/pages/llmodels/components/title-wrapper';
import '@/pages/llmodels/style/hf-model-file.less';
import '@/pages/llmodels/style/model-card.less';
import { convertFileSize } from '@/utils';
import {
  DownOutlined,
  FileMarkdownOutlined,
  RightOutlined
} from '@ant-design/icons';
import {
  AutoTooltip,
  BaseSelect,
  IconFont,
  SimpleOverlay,
  Table,
  ThemeTag
} from '@gpustack/core-ui';
import { MarkdownViewer } from '@gpustack/core-ui/markdown';
import { useIntl } from '@umijs/max';
import { Alert, Button, Empty, Flex, Tabs, Tooltip, Typography } from 'antd';
import { createStyles } from 'antd-style';
import classNames from 'classnames';
import { type ReactNode, useId, useState } from 'react';
import type { DatasetFile } from '../config/dataset-import';
import type {
  DatasetHubRepository,
  DatasetHubSelection
} from '../config/types';

type RepositoryTab = 'splits' | 'files';
type FileSort = 'name' | 'size';

interface Props {
  repo?: DatasetHubRepository;
  busy?: 'inspect' | 'preview';
  inspectError?: string;
  previewError?: string;
  config?: string;
  onConfigChange: (config: string) => void;
  tab: RepositoryTab;
  onTabChange: (tab: RepositoryTab) => void;
  selected?: DatasetHubSelection;
  onSelect: (selection: DatasetHubSelection) => void;
  sample?: DatasetFile;
  sampleAction?: ReactNode;
}

const useStyles = createStyles(({ css }) => ({
  file: css`
    width: 100%;
    text-align: start;
    color: inherit;
    font: inherit;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }

    .title {
      overflow-wrap: anywhere;
    }
  `,
  readme: css`
    &.ant-btn {
      height: 36px;
      justify-content: space-between;
      padding-inline: 10px;
      background-color: var(--ant-color-fill-tertiary);
    }

    &.ant-btn:not(:disabled):hover {
      background-color: var(--ant-color-fill-secondary);
    }
  `
}));

const inset = { paddingInline: 24 };
const wrap = { overflowWrap: 'anywhere' } as const;

const prefixedLabel =
  (prefix: string) =>
  ({ label }: { label?: ReactNode }) => (
    <span>
      {prefix}: {label}
    </span>
  );

function DatasetReadme({ content }: { content: string }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const { styles } = useStyles();
  const markdown = content.replace(
    /^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/,
    ''
  );

  if (!markdown.trim()) return null;

  return (
    <>
      <Button
        block
        type="text"
        className={styles.readme}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        <span>
          <FileMarkdownOutlined className="m-r-2 text-tertiary" /> README.md
        </span>
        {expanded ? <DownOutlined /> : <RightOutlined />}
      </Button>
      <div id={id} hidden={!expanded}>
        {expanded && (
          <SimpleOverlay style={{ paddingTop: 12, maxHeight: 300 }}>
            <MarkdownViewer content={markdown} theme="light" />
          </SimpleOverlay>
        )}
      </div>
    </>
  );
}

function sampleCell(value: unknown) {
  const text =
    typeof value === 'string' ? value : (JSON.stringify(value) ?? '—');
  return text.length > 512 ? `${text.slice(0, 512)}…` : text;
}

export default function DatasetBrowserRepository({
  repo,
  busy,
  inspectError,
  previewError,
  config,
  onConfigChange,
  tab,
  onTabChange,
  selected,
  onSelect,
  sample,
  sampleAction
}: Props) {
  const intl = useIntl();
  const { styles } = useStyles();
  const [sortPreference, setSortPreference] = useState<FileSort>('size');
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `postTraining.dataset.explorer.${id}` }, values);
  const common = (id: string) => intl.formatMessage({ id });

  if (busy === 'inspect') {
    return (
      <Flex vertical gap={24} className="card-wrapper" aria-busy>
        {Array.from({ length: 3 }, (_, index) => (
          <FileSkeleton key={index} counts={1} />
        ))}
      </Flex>
    );
  }

  if (inspectError) {
    return (
      <div className="card-wrapper">
        <Alert type="error" showIcon message={inspectError} />
      </div>
    );
  }

  if (!repo) {
    return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={t('chooseRepository')}
      />
    );
  }

  const { repository, provider, catalog } = repo;
  const huggingFace = provider === 'huggingface';
  const repositoryPath = repository
    .split('/')
    .map(encodeURIComponent)
    .join('/');
  const repositoryUrl = `https://${huggingFace ? 'huggingface.co' : 'modelscope.cn'}/datasets/${repositoryPath}`;
  const repositoryLinkLabel = common(
    huggingFace ? 'models.viewin.hf' : 'models.viewin.modelscope'
  );
  const currentConfig = catalog.configs.find(({ name }) => name === config);
  const fileSizes = catalog.file_sizes ?? {};
  const hasSizes = catalog.files.some((path) => fileSizes[path] != null);
  const sort = hasSizes ? sortPreference : 'name';
  const sortOptions = [
    { label: common('models.sort.size'), value: 'size', disabled: !hasSizes },
    { label: common('models.sort.name'), value: 'name' }
  ];
  const items =
    tab === 'files'
      ? [...catalog.files]
          .sort((a, b) => {
            if (sort === 'size') {
              const aSize = fileSizes[a] ?? Infinity;
              const bSize = fileSizes[b] ?? Infinity;
              if (aSize !== bSize) return aSize - bSize;
            }
            return a.localeCompare(b);
          })
          .map((path) => ({
            name: path,
            size: fileSizes[path],
            format: path.match(/\.([a-z0-9]+)$/i)?.[1].toUpperCase(),
            active: !selected?.split && selected?.paths[0] === path,
            disabled: false,
            parts: 0,
            selection: { repo, paths: [path] }
          }))
      : (currentConfig?.splits.map((split) => {
          const disabled = split.unavailable || !split.files.length;
          return {
            name: disabled
              ? t('unavailableSplit', { name: split.name })
              : split.name,
            size: undefined,
            format: undefined,
            active:
              selected?.split === split.name && selected?.config === config,
            disabled,
            parts: split.files.length,
            selection: { repo, paths: split.files, config, split: split.name }
          };
        }) ?? []);

  const previewColumns = sample?.columns.slice(0, 8) ?? [];
  const previewRows = sample?.records.slice(0, 5) ?? [];

  return (
    <>
      <TitleWrapper style={inset}>
        <span className="title" style={wrap}>
          {repository}
        </span>
        <Tooltip title={repositoryLinkLabel}>
          <Button
            type="link"
            size="small"
            href={repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={repositoryLinkLabel}
          >
            <IconFont type="icon-external-link" className="font-size-14" />
          </Button>
        </Tooltip>
      </TitleWrapper>
      <div className="card-wrapper">
        <Flex vertical gap="middle">
          <Typography.Text type="secondary" style={wrap}>
            {common('postTraining.dataset.import.revision')}{' '}
            <Typography.Text code copyable>
              {catalog.revision}
            </Typography.Text>
          </Typography.Text>
          {catalog.readme && (
            <DatasetReadme
              key={`${provider}/${repository}@${catalog.revision}`}
              content={catalog.readme}
            />
          )}
        </Flex>
      </div>
      {!!catalog.configs.length && (
        <div style={inset}>
          <Tabs
            activeKey={tab}
            onChange={(key) => onTabChange(key as RepositoryTab)}
            items={[
              { key: 'splits', label: t('splits') },
              { key: 'files', label: t('files') }
            ]}
          />
        </div>
      )}
      <div className="files-wrap">
        <TitleWrapper style={inset}>
          <span className="title">
            {tab === 'files'
              ? `${common('models.available.files')} (${items.length})`
              : t('availableSplits', { count: items.length })}
          </span>
          {tab === 'files' ? (
            <BaseSelect
              aria-label={common('model.deploy.sort')}
              size="middle"
              options={sortOptions}
              value={sort}
              onChange={setSortPreference}
              labelRender={prefixedLabel(common('model.deploy.sort'))}
              style={{ width: 120, fontWeight: 400 }}
            />
          ) : (
            <BaseSelect
              aria-label={t('subset')}
              placeholder={t('subset')}
              size="middle"
              options={catalog.configs.map(({ name }) => ({
                label: name,
                value: name
              }))}
              value={config}
              onChange={onConfigChange}
              labelRender={prefixedLabel(t('subset'))}
              style={{ maxWidth: '54%', minWidth: 120, fontWeight: 400 }}
            />
          )}
        </TitleWrapper>
        <Flex vertical gap={24} style={{ padding: '16px 24px' }}>
          {items.length ? (
            items.map(
              ({ name, size, format, active, disabled, parts, selection }) => (
                <Flex key={name} vertical gap="middle">
                  <button
                    type="button"
                    className={classNames('hf-model-file', styles.file, {
                      active
                    })}
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => onSelect(selection)}
                  >
                    <span className="title">{name}</span>
                    <span className="tags">
                      {size != null && (
                        <ThemeTag
                          color="green"
                          opacity={0.7}
                          className="tag-item"
                        >
                          {size === 0 ? '0 B' : convertFileSize(size)}
                        </ThemeTag>
                      )}
                      {format && (
                        <ThemeTag
                          color="cyan"
                          opacity={0.7}
                          className="tag-item"
                        >
                          {format}
                        </ThemeTag>
                      )}
                      {parts > 0 && (
                        <ThemeTag
                          color="purple"
                          opacity={0.7}
                          className="tag-item"
                        >
                          {intl.formatMessage(
                            { id: 'models.search.parts' },
                            { n: parts }
                          )}
                        </ThemeTag>
                      )}
                    </span>
                  </button>
                  {active && (
                    <Flex vertical gap="small">
                      <Flex align="center" justify="space-between" gap="small">
                        <Typography.Text strong>{t('samples')}</Typography.Text>
                        {sampleAction}
                      </Flex>
                      <Typography.Text type="secondary" style={wrap}>
                        {t('sampleFile', { path: selection.paths[0] })}
                      </Typography.Text>
                      {previewError ? (
                        <Alert type="error" showIcon message={previewError} />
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
              )
            )
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                tab === 'files' ? common('models.search.nofiles') : false
              }
            />
          )}
        </Flex>
      </div>
    </>
  );
}

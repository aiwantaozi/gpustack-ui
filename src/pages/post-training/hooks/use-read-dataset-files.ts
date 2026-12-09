import { convertFileSize } from '@gpustack/core-ui/utils';
import { useIntl } from '@umijs/max';
import type { RcFile } from 'antd/es/upload';
import { useEffect, useRef, useState } from 'react';
import type { ImportedSplit } from '../components/dataset-split-import';
import { formErrorMessage } from '../components/form-error';
import { DatasetFormatError } from '../config/dataset';
import {
  DatasetHubImportError,
  defaultColumnMapping,
  maxDatasetBytes,
  maxDatasetRows,
  parseDatasetFile,
  trainingRowsFromFile,
  type ColumnMapping
} from '../config/dataset-import';
import {
  inspectDatasetHead,
  rawUploadPattern,
  readDatasetHead,
  type DatasetUploadSplit
} from '../config/dataset-upload';
import { splitUploadLimit, usesObjectStorage } from '../config/dataset-version';
import type { DatasetSplit, DatasetStorage } from '../config/types';

type SplitMap<T> = Partial<Record<DatasetSplit, T>>;

/** What a split contributes to a multipart upload, if it is ready. */
export function splitUploadContent(
  view?: ImportedSplit
): DatasetUploadSplit | undefined {
  if (view?.headOnly && view.localFile) return { file: view.localFile };
  return view?.rows?.length ? { rows: view.rows } : undefined;
}

/**
 * Owns the per-split file state shared by dataset import and new versions.
 * Small files are parsed in full (column mapping, any supported format).
 * With object storage, a file above 1 MiB must be JSONL: only its first rows
 * are read for a local check and preview, and the file itself is uploaded.
 */
export default function useReadDatasetFiles({
  storage,
  onChange
}: {
  storage?: DatasetStorage;
  onChange?: (role: DatasetSplit) => void;
}) {
  const intl = useIntl();
  const t = (key: string, values?: Record<string, string>) =>
    intl.formatMessage({ id: `postTraining.dataset.${key}` }, values);
  const [files, setFiles] = useState<SplitMap<ImportedSplit>>({});
  const requests = useRef<SplitMap<AbortController>>({});
  const objectStorage = usesObjectStorage(storage);
  const limit = splitUploadLimit(storage);
  useEffect(
    () => () => {
      for (const request of Object.values(requests.current)) request.abort();
    },
    []
  );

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
    onChange?.(role);
  };

  const prepare = (
    role: DatasetSplit,
    view: ImportedSplit,
    mapping?: ColumnMapping
  ) => {
    const data = view.dataset;
    if (!data || view.headOnly) return;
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

  const abortRead = (role: DatasetSplit) => requests.current[role]?.abort();

  const abortAll = () => {
    for (const controller of Object.values(requests.current))
      controller.abort();
  };

  const readHead = async (
    role: DatasetSplit,
    view: ImportedSplit,
    localFile: RcFile,
    signal: AbortSignal
  ) => {
    const lines = await readDatasetHead(localFile);
    if (signal.aborted) return;
    if (!lines.length) {
      update(role, { ...view, error: t('emptyFile') });
      return;
    }
    const { dataset, rows } = inspectDatasetHead(
      lines,
      role === 'evaluation_rows'
    );
    update(role, { ...view, dataset, rows, headOnly: true });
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
    if (localFile.size > limit) {
      update(role, {
        ...view,
        error: objectStorage
          ? t('upload.fileTooLarge', { size: String(convertFileSize(limit)) })
          : t('fileTooLarge')
      });
      return;
    }
    const large = objectStorage && localFile.size > maxDatasetBytes;
    if (large && !rawUploadPattern.test(localFile.name)) {
      update(role, { ...view, error: t('upload.largeFileFormat') });
      return;
    }
    try {
      if (large) {
        await readHead(role, view, localFile, signal);
        return;
      }
      const content = await localFile.text();
      if (signal.aborted) return;
      const dataset = parseDatasetFile(content, localFile.name);
      const tooMany = !objectStorage && dataset.records.length > maxDatasetRows;
      if (!dataset.records.length || tooMany) {
        update(role, {
          ...view,
          error: t(
            dataset.records.length
              ? 'tooManyRows'
              : dataset.toolUseGame
                ? 'noLookupTasks'
                : 'emptyFile'
          )
        });
        return;
      }
      prepare(role, { ...view, dataset }, defaultColumnMapping(dataset));
    } catch (reason) {
      if (!signal.aborted)
        update(role, { ...view, error: formatError(reason) });
    }
  };

  return {
    files,
    setFiles,
    update,
    prepare,
    beginRead,
    abortRead,
    abortAll,
    loadLocal,
    formatError
  };
}

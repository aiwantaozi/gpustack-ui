import { isAxiosError } from 'axios';
import { DatasetFormatError, isEvaluationRow, normalizeRow } from './dataset';
import type { DatasetFile } from './dataset-import';
import { versionSplitNames } from './dataset-version';
import type {
  DatasetSource,
  DatasetSplit,
  DatasetUploadIssue,
  DatasetVersionSplitName,
  TrainingRow
} from './types';

/** Rows the browser reads from a large file for its local check and preview. */
export const previewLineLimit = 20;
/** Upper bound on bytes read for that check; a row is capped well below it. */
const headReadBytes = 4 * 1024 * 1024;
/** Matches the server: the first 20 line errors of an upload. */
export const maxUploadIssues = 20;

/** Files sent to object storage unparsed must already be canonical JSONL. */
export const rawUploadPattern = /\.(?:jsonl|ndjson)$/i;

export interface DatasetHeadLine {
  line: number;
  text: string;
}

/**
 * Reads at most `limit` complete, non-empty lines from the start of a file
 * without loading the rest of it.
 */
export async function readDatasetHead(
  file: Blob,
  limit = previewLineLimit,
  bytes = headReadBytes
): Promise<DatasetHeadLine[]> {
  const partial = file.size > bytes;
  const text = (await file.slice(0, bytes).text()).replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/);
  // The final piece of a partial read may be cut mid-row.
  if (partial) lines.pop();
  const head: DatasetHeadLine[] = [];
  for (const [index, value] of lines.entries()) {
    if (!value.trim()) continue;
    head.push({ line: index + 1, text: value });
    if (head.length >= limit) break;
  }
  return head;
}

/**
 * Validates the head of a raw JSONL upload with the same row rules the
 * importer uses. Throws `DatasetFormatError` with the file line number.
 */
export function inspectDatasetHead(
  lines: DatasetHeadLine[],
  evaluation: boolean
): { dataset: DatasetFile; rows: TrainingRow[] } {
  const records: DatasetFile['records'] = [];
  const rows: TrainingRow[] = [];
  for (const { line, text } of lines) {
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      throw new DatasetFormatError(line);
    }
    const row = normalizeRow(value);
    if (!row) throw new DatasetFormatError(line);
    if (evaluation && !isEvaluationRow(row)) {
      throw new DatasetFormatError(line, 'evaluation');
    }
    records.push({ index: line, values: value as Record<string, unknown> });
    rows.push(row);
  }
  return {
    dataset: {
      records,
      columns: [
        ...new Set(records.flatMap(({ values }) => Object.keys(values)))
      ],
      skippedTasks: 0
    },
    rows
  };
}

export const rowsToJsonl = (rows: TrainingRow[]) =>
  new Blob([rows.map((row) => `${JSON.stringify(row)}\n`).join('')], {
    type: 'application/x-ndjson'
  });

/** One split's content: a raw file, or rows the browser already normalized. */
export type DatasetUploadSplit =
  | { file: File; rows?: undefined }
  | { rows: TrainingRow[]; file?: undefined };

export function uploadFilename(
  split: DatasetSplit,
  content: DatasetUploadSplit
) {
  return content.file?.name ?? `${versionSplitNames[split]}.jsonl`;
}

/**
 * Multipart body for `POST /datasets/upload` (with `name`) and
 * `POST /datasets/{id}/versions` (without). Fields are `train`, `validation`,
 * `evaluation` and an optional `sources` JSON string keyed by those names.
 */
export function buildDatasetUploadForm({
  name,
  splits,
  sources
}: {
  name?: string;
  splits: Partial<Record<DatasetSplit, DatasetUploadSplit>>;
  sources?: Partial<Record<DatasetSplit, DatasetSource>>;
}): FormData {
  const form = new FormData();
  if (name !== undefined) form.append('name', name);
  for (const split of Object.keys(versionSplitNames) as DatasetSplit[]) {
    const content = splits[split];
    if (!content) continue;
    form.append(
      versionSplitNames[split],
      content.file ?? rowsToJsonl(content.rows),
      uploadFilename(split, content)
    );
  }
  const named = Object.fromEntries(
    Object.entries(sources ?? {})
      .filter(([, source]) => source)
      .map(([split, source]) => [
        versionSplitNames[split as DatasetSplit],
        source
      ])
  );
  if (Object.keys(named).length) form.append('sources', JSON.stringify(named));
  return form;
}

export function uploadPercent(loaded: number, total?: number) {
  if (!total) return 0;
  return Math.min(100, Math.floor((loaded / total) * 100));
}

const splitNames = new Set<string>(Object.values(versionSplitNames));

function issueFrom(value: unknown): DatasetUploadIssue | undefined {
  if (!value || typeof value !== 'object') return;
  const item = value as Record<string, unknown>;
  const message = item.message ?? item.msg ?? item.error;
  if (typeof message !== 'string' || !message.trim()) return;
  const line = Number(item.line);
  return {
    message,
    ...(typeof item.split === 'string' && splitNames.has(item.split)
      ? { split: item.split as DatasetVersionSplitName }
      : {}),
    ...(Number.isInteger(line) && line > 0 ? { line } : {})
  };
}

/**
 * Line-numbered errors from a rejected upload. Accepts `errors` at the top
 * level, under `detail`, or as a `detail` array; at most 20 are kept.
 */
export function datasetUploadIssues(error: unknown): DatasetUploadIssue[] {
  const data = isAxiosError(error) ? error.response?.data : undefined;
  const list = Array.isArray(data?.errors)
    ? data.errors
    : Array.isArray(data?.detail?.errors)
      ? data.detail.errors
      : Array.isArray(data?.detail)
        ? data.detail
        : [];
  return list
    .map(issueFrom)
    .filter((issue: DatasetUploadIssue | undefined) => issue)
    .slice(0, maxUploadIssues) as DatasetUploadIssue[];
}

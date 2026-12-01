import {
  DatasetFormatError,
  isEvaluationRow,
  normalizeRow,
  parseToolUseGame
} from './dataset';
import type {
  DatasetHubSelection,
  DatasetSource,
  DatasetSourceFile,
  DatasetSourceProvider,
  DatasetSplit,
  TrainingRow
} from './types';

type RawRow = Record<string, unknown>;
type IndexedRow = {
  index: number;
  values: RawRow;
  origin?: { path: string; line: number };
};

export const maxDatasetBytes = 1024 * 1024;
export const maxDatasetRows = 1000;
const maxHubParts = 64;

export interface DatasetFile {
  records: IndexedRow[];
  columns: string[];
  skippedTasks: number;
  toolUseGame?: true;
}

export class DatasetHubImportError extends Error {
  constructor(
    public readonly kind:
      | 'tooManyFiles'
      | 'payloadTooLarge'
      | 'tooManyRows'
      | 'emptyFile'
      | 'changedRevision'
      | 'partFailed',
    public readonly path?: string,
    public readonly reason?: unknown
  ) {
    super(kind);
  }
}

type ReadDatasetSourceFile = (
  provider: DatasetSourceProvider,
  repository: string,
  revision: string,
  path: string,
  signal?: AbortSignal
) => Promise<DatasetSourceFile>;

export async function readDatasetHubSelection(
  { repo, paths, config, split }: DatasetHubSelection,
  read: ReadDatasetSourceFile,
  signal: AbortSignal
): Promise<{ dataset: DatasetFile; source: DatasetSource }> {
  if (!paths.length) throw new DatasetHubImportError('emptyFile');
  if (paths.length > maxHubParts)
    throw new DatasetHubImportError('tooManyFiles');

  const {
    provider,
    repository,
    catalog: { revision }
  } = repo;
  const encoder = new TextEncoder();
  const records: IndexedRow[] = [];
  const columns = new Set<string>();
  const parts: { path: string; sha256: string }[] = [];
  let bytes = 0;
  let skippedTasks = 0;
  let toolUseGame = true;

  for (const path of paths) {
    signal.throwIfAborted();
    let payload: DatasetSourceFile;
    let file: DatasetFile;
    try {
      payload = await read(provider, repository, revision, path, signal);
      signal.throwIfAborted();
      if (payload.revision !== revision) {
        throw new DatasetHubImportError('changedRevision', path);
      }
      bytes += encoder.encode(payload.content).length;
      if (bytes > maxDatasetBytes) {
        throw new DatasetHubImportError('payloadTooLarge', path);
      }
      file = parseDatasetFile(payload.content, path);
    } catch (reason) {
      signal.throwIfAborted();
      if (reason instanceof DatasetHubImportError) throw reason;
      throw new DatasetHubImportError('partFailed', path, reason);
    }
    if (!file.records.length) {
      throw new DatasetHubImportError('emptyFile', path);
    }
    if (records.length + file.records.length > maxDatasetRows) {
      throw new DatasetHubImportError('tooManyRows', path);
    }
    for (const record of file.records) {
      records.push({
        values: record.values,
        index: records.length + 1,
        origin: { path, line: record.index }
      });
    }
    for (const name of file.columns) columns.add(name);
    skippedTasks += file.skippedTasks;
    toolUseGame &&= !!file.toolUseGame;
    parts.push({ path, sha256: payload.sha256 });
  }

  return {
    dataset: {
      records,
      columns: [...columns],
      skippedTasks,
      ...(toolUseGame ? { toolUseGame } : {})
    },
    source: {
      provider,
      repository,
      revision,
      ...parts[0],
      ...(config ? { config } : {}),
      ...(split ? { split } : {}),
      ...(parts.length > 1 ? { files: parts } : {})
    }
  };
}

export function findDatasetSourceOverlap(
  sources: Partial<Record<DatasetSplit, DatasetSource>>
): [DatasetSplit, DatasetSplit] | undefined {
  const seen = new Map<string, DatasetSplit>();
  const roles = Object.keys(sources) as DatasetSplit[];
  for (const role of roles) {
    const source = sources[role];
    if (!source) continue;
    for (const { path, sha256 } of source.files ?? [source]) {
      const identity = [
        source.provider,
        source.repository,
        source.revision,
        path
      ];
      for (const key of [JSON.stringify(identity), sha256]) {
        const previous = seen.get(key);
        if (previous && previous !== role) return [previous, role];
        seen.set(key, role);
      }
    }
  }
  return undefined;
}

export const mappedFields = [
  'prompt',
  'context',
  'response',
  'answer',
  'chosen',
  'rejected'
] as const;

type MappedField = (typeof mappedFields)[number];
export type ColumnMapping = Partial<Record<MappedField, string>>;

const aliases: Record<MappedField, string[]> = {
  prompt: ['instruction', 'prompt', 'question', 'text'],
  context: ['input', 'context'],
  response: ['output', 'response', 'completion'],
  answer: ['answer', 'reference', 'label'],
  chosen: ['chosen', 'preferred_output'],
  rejected: ['rejected', 'non_preferred_output']
};

function objectRow(value: unknown, index: number): IndexedRow {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new DatasetFormatError(index);
  }
  return { index, values: value as RawRow };
}

function jsonRow(text: string, index: number): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new DatasetFormatError(index);
  }
}

function csvRows(text: string): IndexedRow[] {
  const records: { index: number; cells: string[] }[] = [];
  let cells: string[] = [];
  let field = '';
  let quoted = false;
  let quoteClosed = false;
  let line = 1;
  let start = 1;

  const addCell = () => {
    cells.push(field);
    field = '';
    quoteClosed = false;
  };
  const addRecord = () => {
    addCell();
    if (cells.length > 1 || cells.some((cell) => cell.trim())) {
      records.push({ index: start, cells });
    }
    cells = [];
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
        quoteClosed = true;
      } else {
        field += char;
        if (char === '\n') line++;
      }
    } else if (char === ',') {
      addCell();
    } else if (char === '\r' || char === '\n') {
      addRecord();
      if (char === '\r' && text[i + 1] === '\n') i++;
      line++;
      start = line;
    } else if (char === '"' && !field && !quoteClosed) {
      quoted = true;
    } else if (char === '"' || quoteClosed) {
      throw new DatasetFormatError(start);
    } else {
      field += char;
    }
  }
  if (quoted) throw new DatasetFormatError(start);
  if (cells.length || field || quoteClosed) addRecord();
  const [header, ...body] = records;
  if (!header) return [];
  const columns = header.cells.map((column) => column.trim());
  if (
    columns.some((column) => !column) ||
    new Set(columns).size !== columns.length
  ) {
    throw new DatasetFormatError(header.index);
  }
  return body.map(({ index, cells: values }) => {
    if (values.length !== columns.length) throw new DatasetFormatError(index);
    return {
      index,
      values: Object.fromEntries(
        columns.map((column, i) => [column, values[i]])
      )
    };
  });
}

export function parseDatasetFile(text: string, filename: string): DatasetFile {
  const content = text.replace(/^\uFEFF/, '');
  let records: IndexedRow[];
  if (/\.csv$/i.test(filename)) {
    records = csvRows(content);
  } else if (/\.json$/i.test(filename)) {
    const data = jsonRow(content, 1);
    if (data && typeof data === 'object' && 'tasks' in data) {
      const { rows, skippedTasks } = parseToolUseGame(content);
      return {
        records: rows.map((row, i) => objectRow(row, i + 1)),
        columns: ['messages', 'answer', 'facts'],
        skippedTasks,
        toolUseGame: true
      };
    }
    records = (Array.isArray(data) ? data : [data]).map((row, index) =>
      objectRow(row, index + 1)
    );
  } else {
    records = content
      .split(/\r?\n/)
      .flatMap((line, index) =>
        line.trim() ? [objectRow(jsonRow(line, index + 1), index + 1)] : []
      );
  }
  return {
    records,
    columns: [...new Set(records.flatMap(({ values }) => Object.keys(values)))],
    skippedTasks: 0
  };
}

export function suggestColumnMapping(file: DatasetFile): ColumnMapping {
  return Object.fromEntries(
    mappedFields.flatMap((role) => {
      const column = aliases[role]
        .map((alias) =>
          file.columns.find((name) => name.toLowerCase() === alias)
        )
        .find((name) => name !== undefined);
      return column === undefined ? [] : [[role, column]];
    })
  );
}

export function defaultColumnMapping(
  file: DatasetFile
): ColumnMapping | undefined {
  if (file.toolUseGame || !file.records.length) return undefined;
  const first = file.records[0].values;
  const canonical = canonicalValues(first);
  const mapping = suggestColumnMapping(file);
  const normalized = normalizeRow(canonical);
  if (
    !normalized ||
    (mapping.prompt && mapping.response && !Array.isArray(canonical.messages))
  ) {
    return mapping;
  }
  return undefined;
}

function parseStructuredCell(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const text = value.trimStart();
  if (!text.startsWith('[') && !text.startsWith('{')) return value;
  try {
    return JSON.parse(text);
  } catch {
    return value;
  }
}

function canonicalValues(values: RawRow): RawRow {
  const critical = values.critical;
  return {
    ...values,
    messages: parseStructuredCell(values.messages),
    facts: parseStructuredCell(values.facts),
    ...(critical === 'true' || critical === 'false'
      ? { critical: critical === 'true' }
      : {})
  };
}

function mappedValues(
  values: RawRow,
  mapping: ColumnMapping,
  index: number
): RawRow {
  const read = (role: MappedField) =>
    mapping[role] === undefined ? undefined : values[mapping[role]];
  const prompt = read('prompt');
  const context = read('context');
  const response = read('response');
  if (
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    (context != null && typeof context !== 'string') ||
    (mapping.response && (typeof response !== 'string' || !response.trim()))
  ) {
    throw new DatasetFormatError(index);
  }
  const messages = [
    {
      role: 'user',
      content: context?.trim() ? `${prompt}\n\n${context}` : prompt
    },
    ...(response === undefined
      ? []
      : [{ role: 'assistant', content: response }])
  ];
  return canonicalValues({
    messages,
    answer: read('answer'),
    chosen: read('chosen'),
    rejected: read('rejected'),
    facts: values.facts,
    group: values.group,
    critical: values.critical,
    evaluation_method: values.evaluation_method
  });
}

export function trainingRowsFromFile(
  file: DatasetFile,
  evaluation: boolean,
  mapping?: ColumnMapping
): TrainingRow[] {
  return file.records.map(({ index, values, origin }) => {
    const line = origin?.line ?? index;
    try {
      const raw = mapping
        ? mappedValues(values, mapping, line)
        : canonicalValues(values);
      const row = normalizeRow(raw);
      if (!row) throw new DatasetFormatError(line);
      if (evaluation && !isEvaluationRow(row)) {
        throw new DatasetFormatError(line, 'evaluation');
      }
      return row;
    } catch (reason) {
      if (!origin || !(reason instanceof DatasetFormatError)) throw reason;
      throw new DatasetHubImportError('partFailed', origin.path, reason);
    }
  });
}

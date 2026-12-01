import type { EvaluationMethod, TrainingMessage, TrainingRow } from './types';

export const evaluationMethods: readonly EvaluationMethod[] = [
  'text',
  'json',
  'numeric',
  'preference',
  'tool'
];

const maxContentLength = 16384;
const roles = new Set<string>(['system', 'user', 'assistant']);

export class DatasetFormatError extends Error {
  constructor(
    public readonly line: number,
    public readonly source: 'line' | 'task' | 'evaluation' = 'line'
  ) {
    super(`Invalid dataset row at ${source} ${line}`);
  }
}

function isContent(value: unknown, limit = maxContentLength): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Array.from(value).length <= limit
  );
}

function isMessage(value: unknown): value is TrainingMessage {
  if (!value || typeof value !== 'object') return false;
  const message = value as Record<string, unknown>;
  return (
    typeof message.role === 'string' &&
    roles.has(message.role) &&
    isContent(message.content)
  );
}

function preferenceText(value: unknown): string | undefined {
  if (isContent(value)) return value;

  if (Array.isArray(value) && value.length === 1) {
    const message = value[0];
    if (isMessage(message) && message.role === 'assistant') {
      return message.content;
    }
  }
  return undefined;
}

function isEvaluationMethod(value: unknown): value is EvaluationMethod {
  return evaluationMethods.some((method) => method === value);
}

function evaluationFields(
  value: Record<string, unknown>
): Partial<TrainingRow> | undefined {
  const { group, critical, evaluation_method } = value;
  if (group !== undefined && !isContent(group, 80)) return;
  if (critical !== undefined && typeof critical !== 'boolean') return;
  if (evaluation_method !== undefined && !isEvaluationMethod(evaluation_method))
    return;
  return {
    ...(typeof group === 'string' ? { group: group.trim() } : {}),
    ...(typeof critical === 'boolean' ? { critical } : {}),
    ...(isEvaluationMethod(evaluation_method) ? { evaluation_method } : {})
  };
}

export function normalizeRow(value: unknown): TrainingRow | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const row = value as Record<string, unknown>;
  const evaluation = evaluationFields(row);
  if (!evaluation) return;
  const wrappedInput =
    row.input && typeof row.input === 'object'
      ? (row.input as { messages?: unknown }).messages
      : undefined;
  const input = row.messages ?? row.prompt ?? row.text ?? wrappedInput;
  const messages =
    typeof input === 'string' && input.trim()
      ? [{ role: 'user' as const, content: input }]
      : input;
  if (
    !Array.isArray(messages) ||
    messages.length > 64 ||
    !messages.every(isMessage) ||
    !messages.some((message) => message.role === 'user')
  ) {
    return;
  }
  const answer =
    row.answer ??
    row.label ??
    (row.facts !== undefined ? row.target : undefined);
  if (
    answer !== undefined &&
    typeof answer !== 'string' &&
    !(typeof answer === 'number' && Number.isFinite(answer))
  ) {
    return;
  }
  if (
    answer !== undefined &&
    Array.from(String(answer)).length > maxContentLength
  )
    return;
  const chosenInput = row.chosen ?? row.preferred_output;
  const rejectedInput = row.rejected ?? row.non_preferred_output;
  const chosen = preferenceText(chosenInput);
  const rejected = preferenceText(rejectedInput);
  if (
    (chosenInput != null || rejectedInput != null) &&
    (!chosen ||
      !rejected ||
      chosen.trim() === rejected.trim() ||
      messages.at(-1)?.role !== 'user')
  ) {
    return;
  }
  let facts: Record<string, string> | undefined;
  if (row.facts !== undefined) {
    facts = normalizeFacts(row.facts);
    if (!facts || !isContent(answer) || messages.at(-1)?.role !== 'user') {
      return;
    }
  }
  return {
    ...evaluation,
    messages: messages.map(({ role, content }) => ({ role, content })),
    ...(answer === undefined ? {} : { answer: String(answer) }),
    ...(facts === undefined ? {} : { facts }),
    ...(chosen !== undefined && rejected !== undefined
      ? { chosen, rejected }
      : {})
  };
}

const decimal =
  /^[+-]?(?:[0-9]{1,256}(?:\.[0-9]{0,256})?|\.[0-9]{1,256})(?:[eE][+-]?[0-9]{1,3})?$/;
const finalBox = /\\boxed\s*\{([^{}]*)\}\s*(?:\\[)\]]|\${1,2})?\s*\.?$/;

export function isEvaluationRow(row: TrainingRow): boolean {
  const last = row.messages.at(-1);
  const prompt = last?.role === 'assistant' ? row.messages.at(-2) : last;
  if (prompt?.role !== 'user') return false;

  const method =
    row.evaluation_method ??
    (row.facts
      ? 'tool'
      : row.chosen || row.rejected
        ? 'preference'
        : undefined);
  if (method === 'preference') return !!row.chosen && !!row.rejected;

  const answer = (
    row.answer || (last?.role === 'assistant' ? last.content : '')
  ).trim();
  if (!answer) return false;

  if (method === 'tool') {
    return Object.values(row.facts ?? {}).some(
      (fact) => fact.trim() === answer
    );
  }
  if (method === 'numeric') {
    return decimal.test((finalBox.exec(answer)?.[1] ?? answer).trim());
  }
  if (method === 'json') {
    try {
      const object = JSON.parse(answer);
      return !!object && typeof object === 'object' && !Array.isArray(object);
    } catch {
      return false;
    }
  }
  return true;
}

export function parseDataset(text: string, evaluation = false): TrainingRow[] {
  const rows: TrainingRow[] = [];
  for (const [index, line] of text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .entries()) {
    if (!line.trim()) continue;
    let row: TrainingRow | undefined;
    try {
      row = normalizeRow(JSON.parse(line));
    } catch {
      throw new DatasetFormatError(index + 1);
    }
    if (!row) throw new DatasetFormatError(index + 1);
    if (evaluation && !isEvaluationRow(row)) {
      throw new DatasetFormatError(index + 1, 'evaluation');
    }
    rows.push(row);
  }
  return rows;
}

function normalizeFacts(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const entries = Object.entries(value);
  if (
    !entries.length ||
    entries.length > 32 ||
    !entries.every(
      ([key, fact]) => isContent(key, 128) && isContent(fact, 4096)
    )
  ) {
    return;
  }
  return Object.fromEntries(entries);
}

export function parseToolUseGame(text: string) {
  const source = JSON.parse(text.replace(/^\uFEFF/, ''));
  if (!Array.isArray(source?.tasks)) {
    throw new SyntaxError('Expected a ToolUseGame tasks array.');
  }

  const rows: TrainingRow[] = [];
  let skippedTasks = 0;
  for (const [index, task] of source.tasks.entries()) {
    if (!isContent(task?.prompt) || !isContent(task?.target)) {
      throw new DatasetFormatError(index + 1, 'task');
    }
    if (task.facts === undefined) {
      skippedTasks++;
      continue;
    }
    const row = normalizeRow({
      prompt: task.prompt,
      answer: task.target,
      facts: task.facts
    });
    if (!row?.facts) throw new DatasetFormatError(index + 1, 'task');
    if (
      Object.values(row.facts).some(
        (fact) => fact.trim() === row.answer?.trim()
      )
    ) {
      rows.push(row);
    } else {
      skippedTasks++;
    }
  }
  return { rows, skippedTasks };
}

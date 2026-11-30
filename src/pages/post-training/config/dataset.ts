import type { TrainingMessage, TrainingRow } from './types';

const maxContentLength = 16384;
const roles = new Set<string>(['system', 'user', 'assistant']);

export class DatasetFormatError extends Error {
  constructor(public readonly line: number) {
    super(`Invalid dataset row at line ${line}`);
  }
}

function isContent(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Array.from(value).length <= maxContentLength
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

function normalizeRow(value: unknown): TrainingRow | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const row = value as Record<string, unknown>;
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
  const answer = row.answer ?? row.label;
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
  return {
    messages: messages.map(({ role, content }) => ({ role, content })),
    ...(answer === undefined ? {} : { answer: String(answer) }),
    ...(chosen !== undefined && rejected !== undefined
      ? { chosen, rejected }
      : {})
  };
}

export function parseDataset(text: string): TrainingRow[] {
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
    rows.push(row);
  }
  return rows;
}

import type { TrainingMessage, TrainingRow } from './types';

const roles = new Set<string>(['system', 'user', 'assistant']);

export class DatasetFormatError extends Error {
  constructor(public readonly line: number) {
    super(`Invalid dataset row at line ${line}`);
  }
}

function isMessage(value: unknown): value is TrainingMessage {
  if (!value || typeof value !== 'object') return false;
  const message = value as Record<string, unknown>;
  return (
    typeof message.role === 'string' &&
    roles.has(message.role) &&
    typeof message.content === 'string' &&
    message.content.trim().length > 0 &&
    Array.from(message.content).length <= 16384
  );
}

function normalizeRow(value: unknown): TrainingRow | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const row = value as Record<string, unknown>;
  const input = row.messages ?? row.prompt ?? row.text;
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
  if (answer !== undefined && Array.from(String(answer)).length > 16384) return;
  return {
    messages: messages.map(({ role, content }) => ({ role, content })),
    ...(answer === undefined ? {} : { answer: String(answer) })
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

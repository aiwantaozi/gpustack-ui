import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatasetFormatError, parseDataset } from '../config/dataset';

test('retains supervision and separate reference answers in JSONL', () => {
  const records = [
    {
      messages: [
        { role: 'user', content: ' question ' },
        { role: 'assistant', content: 'response' }
      ]
    },
    { prompt: [{ role: 'user', content: '2 + 2' }], answer: 4 },
    { text: 'Please block my card', label: 'card_lost' }
  ];
  const rows = parseDataset(
    '\uFEFF\r\n' + records.map((record) => JSON.stringify(record)).join('\r\n')
  );
  assert.deepEqual(rows, [
    records[0],
    { messages: records[1].prompt, answer: '4' },
    {
      messages: [{ role: 'user', content: records[2].text }],
      answer: 'card_lost'
    }
  ]);
});

test('reports the actual line of malformed or unsupported records', () => {
  const valid = JSON.stringify({ prompt: 'example' });
  for (const row of [
    '{',
    '{"messages":[]}',
    '{"messages":[{"role":"assistant","content":"no user turn"}]}',
    '{"messages":[{"role":"tool","content":"unexpected role"}]}',
    '{"messages":[{"role":"user","content":" "}]}',
    '{"prompt":"example","answer":{"value":2}}'
  ]) {
    assert.throws(
      () => parseDataset(`${valid}\n\n${row}`),
      (error) => error instanceof DatasetFormatError && error.line === 3
    );
  }
});

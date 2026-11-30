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

test('imports native and Together DPO pairs with the original prompt', () => {
  const messages = [
    { role: 'system', content: 'Classify the request.' },
    { role: 'user', content: 'My card payment was declined.' }
  ];
  const chosen = '{"category":"card_payment_declined"}';
  const rejected = '{"category":"transfer_pending"}';
  const native = { messages, chosen, rejected };
  const together = {
    input: { messages },
    preferred_output: [{ role: 'assistant', content: chosen }],
    non_preferred_output: [{ role: 'assistant', content: rejected }]
  };
  assert.deepEqual(
    parseDataset(
      [native, together].map((row) => JSON.stringify(row)).join('\n')
    ),
    [native, native]
  );
});

test('reports line numbers for invalid DPO examples', () => {
  for (const row of [
    { prompt: 'request', chosen: 'preferred reply' },
    { prompt: 'request', chosen: 'same', rejected: ' same ' },
    { prompt: 'request', chosen: ' ', rejected: 'reply' },
    {
      messages: [
        { role: 'user', content: 'request' },
        { role: 'assistant', content: 'answer' }
      ],
      chosen: 'preferred',
      rejected: 'alternative'
    },
    {
      input: { messages: [{ role: 'user', content: 'request' }] },
      preferred_output: [{ role: 'user', content: 'invalid completion role' }],
      non_preferred_output: [{ role: 'assistant', content: 'reply' }]
    }
  ]) {
    assert.throws(
      () => parseDataset('\n' + JSON.stringify(row)),
      (error) => error instanceof DatasetFormatError && error.line === 2
    );
  }
});

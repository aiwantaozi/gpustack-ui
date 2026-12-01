import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DatasetFormatError,
  parseDataset,
  parseToolUseGame
} from '../config/dataset';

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

test('imports Agentic GRPO JSONL and the ToolUseGame tasks file', () => {
  const task = {
    prompt: 'Find the price in the market ledger.',
    target: '42917',
    facts: { price_cents: '42917' }
  };
  const row = {
    messages: [{ role: 'user', content: task.prompt }],
    answer: task.target,
    facts: task.facts
  };

  assert.deepEqual(
    parseDataset(
      [task, row].map((record) => JSON.stringify(record)).join('\n')
    ),
    [row, row]
  );
  assert.deepEqual(
    parseToolUseGame(
      JSON.stringify(
        {
          system: 'Tools from the source environment.',
          tasks: [
            task,
            { prompt: 'Calculate 2 + 2.', target: '4' },
            { prompt: 'Double the price.', target: '85834', facts: task.facts }
          ]
        },
        null,
        2
      )
    ),
    { rows: [row], skippedTasks: 2 }
  );
});

test('rejects invalid Agentic GRPO facts, messages and reference answers', () => {
  const task = {
    prompt: 'Find the price.',
    target: '10',
    facts: { price: '10' }
  };
  const manyFacts = Object.fromEntries(
    Array.from({ length: 33 }, (_, i) => [String(i), '10'])
  );
  for (const row of [
    { ...task, facts: null },
    { ...task, facts: [] },
    { ...task, facts: {} },
    { ...task, facts: manyFacts },
    { ...task, facts: { ' ': '10' } },
    { ...task, facts: { price: ' ' } },
    { ...task, facts: { price: 10 } },
    { ...task, facts: { ['a'.repeat(129)]: '10' } },
    { ...task, facts: { price: 'a'.repeat(4097) } },
    { ...task, target: ' ' },
    {
      ...task,
      messages: [
        { role: 'user', content: 'Find the price.' },
        { role: 'assistant', content: '10' }
      ]
    }
  ]) {
    assert.throws(
      () => parseDataset('\n' + JSON.stringify(row)),
      (error) => error instanceof DatasetFormatError && error.line === 2
    );
  }

  assert.throws(
    () =>
      parseToolUseGame(
        JSON.stringify({ tasks: [task, { prompt: 'No target' }] })
      ),
    (error) =>
      error instanceof DatasetFormatError &&
      error.line === 2 &&
      error.source === 'task'
  );
});

test('preserves the held-out evaluation method, group and critical flag', () => {
  const rows = parseDataset(
    [
      {
        prompt: 'Choose an account category',
        answer: '{"category":"refund"}',
        evaluation_method: 'json',
        group: ' Refunds ',
        critical: true
      },
      {
        prompt: 'Rate the support reply',
        chosen: 'Reset the password.',
        rejected: 'Delete the account.',
        evaluation_method: 'preference',
        critical: false
      }
    ]
      .map((row) => JSON.stringify(row))
      .join('\n')
  );
  assert.deepEqual(rows, [
    {
      messages: [{ role: 'user', content: 'Choose an account category' }],
      answer: '{"category":"refund"}',
      evaluation_method: 'json',
      group: 'Refunds',
      critical: true
    },
    {
      messages: [{ role: 'user', content: 'Rate the support reply' }],
      chosen: 'Reset the password.',
      rejected: 'Delete the account.',
      evaluation_method: 'preference',
      critical: false
    }
  ]);
});

test('reports invalid held-out metadata at its actual line', () => {
  for (const fields of [
    { group: ' ' },
    { group: 'a'.repeat(81) },
    { critical: 'true' },
    { evaluation_method: 'regex' }
  ]) {
    assert.throws(
      () => parseDataset('\n' + JSON.stringify({ prompt: 'test', ...fields })),
      (error) => error instanceof DatasetFormatError && error.line === 2
    );
  }
});

test('rejects unusable evaluation references at the source file line', () => {
  for (const fields of [
    {},
    { answer: 'sample', evaluation_method: 'preference' },
    { answer: 'four', evaluation_method: 'numeric' },
    { answer: '[]', evaluation_method: 'json' },
    { answer: '4', evaluation_method: 'tool', facts: { quantity: '5' } }
  ]) {
    assert.throws(
      () =>
        parseDataset(
          '\n' + JSON.stringify({ prompt: 'What is 2 + 2?', ...fields }),
          true
        ),
      (error) =>
        error instanceof DatasetFormatError &&
        error.line === 2 &&
        error.source === 'evaluation'
    );
  }
});

test('supports assistant completions and boxed numbers in evaluation files', () => {
  const completion = {
    messages: [
      { role: 'user', content: 'What is 2 + 2?' },
      { role: 'assistant', content: '4' }
    ]
  };
  const numeric = {
    prompt: 'What is 2 + 2?',
    answer: '$\\boxed{4}$',
    evaluation_method: 'numeric'
  };
  const rows = parseDataset(
    [completion, numeric].map((row) => JSON.stringify(row)).join('\n'),
    true
  );
  assert.deepEqual(rows[0], completion);
  assert.equal(rows[1].answer, '$\\boxed{4}$');
});

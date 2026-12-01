import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatasetFormatError } from '../config/dataset';
import {
  defaultColumnMapping,
  parseDatasetFile,
  trainingRowsFromFile
} from '../config/dataset-import';

test('maps CSV instruction, context and output with quoted commas and multiline cells', () => {
  const file = parseDatasetFile(
    '\uFEFFinstruction,input,output\r\n"Question, one","Line 1\r\nLine 2","A ""quoted"" answer"\r\n',
    'alpaca.csv'
  );
  const mapping = defaultColumnMapping(file);
  assert.deepEqual(mapping, {
    prompt: 'instruction',
    context: 'input',
    response: 'output'
  });
  assert.deepEqual(trainingRowsFromFile(file, false, mapping), [
    {
      messages: [
        { role: 'user', content: 'Question, one\n\nLine 1\r\nLine 2' },
        { role: 'assistant', content: 'A "quoted" answer' }
      ]
    }
  ]);
});

test('loads canonical JSON arrays without requiring column mapping', () => {
  const rows = [
    { messages: [{ role: 'user', content: 'question' }], answer: 'reference' }
  ];
  const file = parseDatasetFile(JSON.stringify(rows), 'holdout.json');
  assert.equal(defaultColumnMapping(file), undefined);
  assert.deepEqual(trainingRowsFromFile(file, true), rows);
});

test('maps a dataset with custom DPO field names and preserves held-out validation', () => {
  const file = parseDatasetFile(
    '{"request":"Ask a question","good":"Answer","bad":"Refuse"}',
    'custom.jsonl'
  );
  assert.deepEqual(defaultColumnMapping(file), {});
  assert.deepEqual(
    trainingRowsFromFile(file, true, {
      prompt: 'request',
      chosen: 'good',
      rejected: 'bad'
    }),
    [
      {
        messages: [{ role: 'user', content: 'Ask a question' }],
        chosen: 'Answer',
        rejected: 'Refuse'
      }
    ]
  );
  assert.throws(
    () => trainingRowsFromFile(file, true, { prompt: 'request' }),
    (reason) =>
      reason instanceof DatasetFormatError && reason.source === 'evaluation'
  );
});

test('reports source line numbers and keeps ToolUseGame compatibility', () => {
  assert.throws(
    () =>
      parseDatasetFile(
        'prompt,answer\n"valid question",answer\n"unclosed',
        'bad.csv'
      ),
    (reason) => reason instanceof DatasetFormatError && reason.line === 3
  );
  const file = parseDatasetFile(
    JSON.stringify({
      tasks: [
        { prompt: 'lookup', target: 'A', facts: { key: 'A' } },
        { prompt: 'skipped', target: 'B' }
      ]
    }),
    'tool-use-game.json'
  );
  assert.equal(file.skippedTasks, 1);
  assert.equal(defaultColumnMapping(file), undefined);
  assert.deepEqual(trainingRowsFromFile(file, false), [
    {
      messages: [{ role: 'user', content: 'lookup' }],
      answer: 'A',
      facts: { key: 'A' }
    }
  ]);
});

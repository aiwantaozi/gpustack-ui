import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatasetFormatError } from '../config/dataset';
import {
  DatasetHubImportError,
  defaultColumnMapping,
  findDatasetSourceOverlap,
  parseDatasetFile,
  readDatasetHubSelection,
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

test('imports held-out evaluation exports without mapping columns', () => {
  const rows = [
    {
      messages: [
        { role: 'system', content: 'Evaluate the response.' },
        { role: 'user', content: '问题\nSecond line' }
      ],
      answer: 'Saved reference\nSecond line',
      group: 'arithmetic',
      critical: true
    },
    {
      messages: [{ role: 'user', content: 'Other prompt' }],
      answer: 'Other saved reference'
    }
  ];
  const content = rows.map((row) => JSON.stringify(row)).join('\n') + '\n';
  const file = parseDatasetFile(content, 'evaluation-1-held-out.jsonl');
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

const pinnedRevision = 'a'.repeat(40);
const groupedSelection = {
  repo: {
    provider: 'huggingface' as const,
    repository: 'demo/support',
    catalog: {
      revision: pinnedRevision,
      files: ['train/jsonl-a.jsonl', 'train/json-b.json'],
      configs: []
    }
  },
  paths: ['train/jsonl-a.jsonl', 'train/json-b.json'],
  config: 'default',
  split: 'train'
};

test('reads a repository split at its pinned revision and keeps every shard', async () => {
  const { dataset, source } = await readDatasetHubSelection(
    groupedSelection,
    async (provider, repository, revision, path) => {
      assert.equal(provider, 'huggingface');
      assert.equal(repository, 'demo/support');
      assert.equal(revision, pinnedRevision);
      const first = path.endsWith('.jsonl');
      const row = {
        messages: [{ role: 'user', content: first ? 'one' : 'two' }]
      };
      return {
        revision,
        sha256: (first ? 'a' : 'b').repeat(64),
        content: JSON.stringify(first ? row : [row])
      };
    },
    new AbortController().signal
  );
  assert.deepEqual(
    trainingRowsFromFile(dataset, false).map((row) => row.messages[0].content),
    ['one', 'two']
  );
  assert.deepEqual(
    dataset.records.map((row) => row.index),
    [1, 2]
  );
  assert.deepEqual(source.files, [
    { path: groupedSelection.paths[0], sha256: 'a'.repeat(64) },
    { path: groupedSelection.paths[1], sha256: 'b'.repeat(64) }
  ]);
  assert.equal(source.config, 'default');
  assert.equal(source.split, 'train');
});

test('reports a bad part instead of keeping only readable shards', async () => {
  await assert.rejects(
    readDatasetHubSelection(
      groupedSelection,
      async (_, __, revision, path) => ({
        revision,
        sha256: 'a'.repeat(64),
        content: path.endsWith('.jsonl')
          ? '{"messages":[{"role":"user","content":"ok"}]}'
          : '[broken'
      }),
      new AbortController().signal
    ),
    (reason) =>
      reason instanceof DatasetHubImportError &&
      reason.path === groupedSelection.paths[1] &&
      reason.reason instanceof DatasetFormatError
  );
});

test('does not fetch another shard after cancellation', async () => {
  const controller = new AbortController();
  let requests = 0;
  await assert.rejects(
    readDatasetHubSelection(
      groupedSelection,
      async (_, __, revision) => {
        requests++;
        controller.abort();
        return {
          revision,
          sha256: 'a'.repeat(64),
          content: '{"messages":[{"role":"user","content":"cancel"}]}'
        };
      },
      controller.signal
    ),
    { name: 'AbortError' }
  );
  assert.equal(requests, 1);
});

test('detects overlapping shards even when another repository has the same content', () => {
  const base = {
    provider: 'huggingface' as const,
    repository: 'demo/support',
    path: 'train-a.jsonl',
    revision: pinnedRevision,
    sha256: 'a'.repeat(64)
  };
  assert.deepEqual(
    findDatasetSourceOverlap({
      rows: {
        ...base,
        files: [base, { path: 'train-b.jsonl', sha256: 'b'.repeat(64) }]
      },
      evaluation_rows: {
        ...base,
        repository: 'demo/holdout',
        path: 'holdout.jsonl',
        sha256: 'b'.repeat(64)
      }
    }),
    ['rows', 'evaluation_rows']
  );
});

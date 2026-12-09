import { AxiosError, type AxiosResponse } from 'axios';
import assert from 'node:assert/strict';
import test from 'node:test';
import { DatasetFormatError } from '../dataset';
import {
  buildDatasetUploadForm,
  datasetUploadIssues,
  inspectDatasetHead,
  readDatasetHead,
  uploadPercent
} from '../dataset-upload';
import type { DatasetSource } from '../types';

const row = (prompt: string) =>
  JSON.stringify({
    messages: [
      { role: 'user', content: prompt },
      { role: 'assistant', content: 'ok' }
    ]
  });

test('only the first rows of a large file are read, skipping a cut-off line', async () => {
  const lines = Array.from({ length: 50 }, (_, index) => row(`q${index}`));
  const file = new Blob([`\uFEFF${lines[0]}\n\n${lines.slice(1).join('\n')}`]);
  const head = await readDatasetHead(file);
  assert.equal(head.length, 20);
  assert.deepEqual(
    head.slice(0, 2).map(({ line }) => line),
    [1, 3]
  );

  // A partial read drops its final, possibly truncated line.
  const partial = await readDatasetHead(file, 20, lines[0].length + 10);
  assert.deepEqual(
    partial.map(({ line }) => line),
    [1]
  );
});

test('the head check reports the file line of the first bad row', () => {
  const { dataset, rows } = inspectDatasetHead(
    [
      { line: 1, text: row('a') },
      { line: 3, text: row('b') }
    ],
    false
  );
  assert.equal(rows.length, 2);
  assert.deepEqual(
    dataset.records.map(({ index }) => index),
    [1, 3]
  );
  assert.throws(
    () =>
      inspectDatasetHead(
        [
          { line: 1, text: row('a') },
          { line: 4, text: '{"messages": []}' }
        ],
        false
      ),
    (error: unknown) => error instanceof DatasetFormatError && error.line === 4
  );
});

test('the upload form carries name, split files and sources by split name', async () => {
  const train = new File([`${row('a')}\n`], 'big.jsonl');
  const source: DatasetSource = {
    provider: 'huggingface',
    repository: 'org/eval',
    revision: 'abc',
    path: 'test.jsonl',
    sha256: 'f'.repeat(64)
  };
  const form = buildDatasetUploadForm({
    name: 'support',
    splits: {
      rows: { file: train },
      evaluation_rows: {
        rows: [{ messages: [{ role: 'user', content: 'q' }], answer: '4' }]
      }
    },
    sources: { evaluation_rows: source }
  });
  assert.deepEqual(
    [...form.keys()],
    ['name', 'train', 'evaluation', 'sources']
  );
  assert.equal(form.get('name'), 'support');
  assert.equal((form.get('train') as File).name, 'big.jsonl');
  const evaluation = form.get('evaluation') as File;
  assert.equal(evaluation.name, 'evaluation.jsonl');
  assert.equal(
    await evaluation.text(),
    '{"messages":[{"role":"user","content":"q"}],"answer":"4"}\n'
  );
  assert.deepEqual(JSON.parse(form.get('sources') as string), {
    evaluation: source
  });

  const version = buildDatasetUploadForm({ splits: { rows: { file: train } } });
  assert.deepEqual([...version.keys()], ['train']);
});

test('upload progress is a whole percentage', () => {
  assert.equal(uploadPercent(0, 0), 0);
  assert.equal(uploadPercent(512, 1024), 50);
  assert.equal(uploadPercent(2048, 1024), 100);
  assert.equal(uploadPercent(10), 0);
});

test('line-numbered upload errors are read and capped at 20', () => {
  const errors = Array.from({ length: 25 }, (_, index) => ({
    split: 'train',
    line: index + 1,
    message: `bad row ${index + 1}`
  }));
  const error = new AxiosError('rejected', '422', undefined, undefined, {
    status: 422,
    data: { message: 'Invalid dataset', errors }
  } as AxiosResponse);
  const issues = datasetUploadIssues(error);
  assert.equal(issues.length, 20);
  assert.deepEqual(issues[0], {
    split: 'train',
    line: 1,
    message: 'bad row 1'
  });

  const nested = new AxiosError('rejected', '422', undefined, undefined, {
    status: 422,
    data: {
      detail: [{ split: 'other', line: 'x', msg: 'no line' }, { line: 2 }]
    }
  } as AxiosResponse);
  assert.deepEqual(datasetUploadIssues(nested), [{ message: 'no line' }]);
  assert.deepEqual(datasetUploadIssues(new Error('offline')), []);
});

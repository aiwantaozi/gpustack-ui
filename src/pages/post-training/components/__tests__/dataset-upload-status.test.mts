import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mock, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const {
  default: messages
} = require('../../../../locales/en-US/post-training.ts');
const { createIntl } = require(
  require.resolve('react-intl', {
    paths: [require.resolve('@umijs/plugins/package.json')]
  })
);
const intl = createIntl({ locale: 'en-US', messages });
mock.module('@umijs/max', { namedExports: { useIntl: () => intl } });

const { default: DatasetUploadStatus } =
  await import('../dataset-upload-status.tsx');

test('server line errors are listed with their split and line', () => {
  const html = renderToStaticMarkup(
    createElement(DatasetUploadStatus, {
      error: 'Invalid dataset',
      issues: [
        { split: 'train', line: 1204, message: 'messages must not be empty' },
        { message: 'Missing train split' }
      ]
    })
  );
  assert.match(html, /Invalid dataset/);
  assert.match(
    html,
    /Training · Line 1,204: <\/strong><\/span>messages must not be empty/
  );
  assert.match(html, /<li>Missing train split<\/li>/);
});

test('progress reads as uploading until the body is sent', () => {
  const uploading = renderToStaticMarkup(
    createElement(DatasetUploadStatus, { percent: 40, issues: [] })
  );
  assert.match(uploading, /Uploading…/);
  assert.doesNotMatch(uploading, /ant-alert/);
  const sent = renderToStaticMarkup(
    createElement(DatasetUploadStatus, { percent: 100, issues: [] })
  );
  assert.match(sent, /The server is validating the rows/);
});

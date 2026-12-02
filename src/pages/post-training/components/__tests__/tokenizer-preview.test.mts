import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { after, mock, test, type TestContext } from 'node:test';
import { act, createElement, useCallback, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type {
  TokenizerPreview,
  TokenizerPreviewInput
} from '../../config/tokenizer-preview';

const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
Object.defineProperties(globalThis, {
  window: { configurable: true, value: dom.window },
  document: { configurable: true, value: dom.window.document },
  IS_REACT_ACT_ENVIRONMENT: { configurable: true, value: true }
});
after(() => dom.window.close());

interface Options {
  data?: TokenizerPreviewInput;
  method?: string;
  signal: AbortSignal;
}

const calls: {
  url: string;
  options: Options;
  resolve: (value: TokenizerPreview) => void;
}[] = [];
const container = document.getElementById('root')!;
const tableRows: unknown[][] = [];
const empty = () => null;
const passthrough = ({ children }: { children: ReactNode }) =>
  createElement('div', null, children);
const api = '/post-training/tokenizer-previews';
const input: TokenizerPreviewInput = {
  recipe: 'dpo',
  model_id: '/models/test',
  model_source: 'local_path',
  dataset_id: 14,
  cluster_id: 2
};

mock.module('@ant-design/icons', {
  namedExports: { FileSearchOutlined: empty }
});
mock.module('@gpustack/core-ui', {
  namedExports: {
    NoResult: empty,
    Table: ({ dataSource }: { dataSource: unknown[] }) => {
      tableRows.push(dataSource);
      return null;
    }
  }
});
mock.module('@umijs/max', {
  namedExports: {
    request: (url: string, options: Options) =>
      new Promise<TokenizerPreview>((resolve) =>
        calls.push({ url, options, resolve })
      ),
    useIntl: () => ({
      formatNumber: (value: number) => String(value),
      formatMessage: (
        { id }: { id: string },
        values?: Record<string, string | number>
      ) =>
        id.endsWith('.sample') && values
          ? `${values.split} #${values.row}`
          : id.split('.').at(-1)
    })
  }
});
mock.module('ahooks', {
  namedExports: {
    useMemoizedFn: (callback: (replace: boolean) => Promise<void>) => {
      const current = useRef(callback);
      current.current = callback;
      return useCallback((replace: boolean) => current.current(replace), []);
    }
  }
});
mock.module('antd', {
  namedExports: {
    Alert: ({ message }: { message: string }) =>
      createElement('div', null, message),
    Flex: passthrough,
    Typography: { Text: passthrough },
    Button: ({
      children,
      onClick,
      disabled,
      loading,
      htmlType
    }: {
      children: ReactNode;
      onClick: () => void;
      disabled?: boolean;
      loading?: boolean;
      htmlType?: string;
    }) =>
      createElement(
        'button',
        { onClick, disabled: disabled || loading, type: htmlType },
        children
      )
  }
});

const { default: TokenizerPreviewPanel } =
  await import('../tokenizer-preview.tsx');

function mount(t: TestContext) {
  calls.length = 0;
  tableRows.length = 0;
  const root = createRoot(container);
  t.after(async () => act(async () => root.unmount()));
  const render = async (configuration?: TokenizerPreviewInput) =>
    act(async () =>
      root.render(
        createElement(TokenizerPreviewPanel, {
          key: JSON.stringify(configuration),
          input: configuration,
          validate: async () => true
        })
      )
    );
  return render;
}

const clickPreview = () =>
  act(async () => {
    const button = container.querySelector('button');
    assert.equal(button?.type, 'button');
    button.click();
  });

test('only an explicit click creates a preview, then the result shows preference counts', async (t) => {
  const render = mount(t);
  await render();
  assert.equal(container.querySelector('button')?.disabled, true);
  await render(input);
  assert.equal(calls.length, 0);
  await clickPreview();
  assert.equal(calls[0]?.url, api);
  assert.equal(calls[0]?.options.method, 'POST');
  assert.deepEqual(calls[0]?.options.data, input);

  await act(async () => calls[0].resolve({ id: 7, state: 'queued' }));
  assert.equal(calls[1]?.url, `${api}/7`);
  assert.match(container.textContent ?? '', /queued/);
  await act(async () =>
    calls[1].resolve({
      id: 7,
      state: 'succeeded',
      result: {
        recipe: 'dpo',
        max_length: 512,
        rows: [
          {
            split: 'validation',
            row_number: 1,
            prompt_tokens: 17,
            sequences: {
              chosen: {
                input_tokens: 40,
                retained_tokens: 39,
                target_tokens: 22
              },
              rejected: {
                input_tokens: 27,
                retained_tokens: 27,
                target_tokens: 10
              }
            }
          }
        ]
      }
    })
  );
  assert.deepEqual(tableRows.at(-1), [
    {
      key: 'validation-1-chosen',
      sample: 'validation #1',
      sequence: 'chosen',
      prompt_tokens: 17,
      input_tokens: 40,
      retained_tokens: 39,
      target_tokens: 22
    },
    {
      key: 'validation-1-rejected',
      sample: 'validation #1',
      sequence: 'rejected',
      prompt_tokens: 17,
      input_tokens: 27,
      retained_tokens: 27,
      target_tokens: 10
    }
  ]);
});

test('changing the selected dataset aborts the prior poll and cannot start a new preview', async (t) => {
  const render = mount(t);
  await render(input);
  await clickPreview();
  await act(async () => calls[0].resolve({ id: 9, state: 'running' }));
  assert.equal(calls[1]?.url, `${api}/9`);
  await render({ ...input, dataset_id: 15 });
  assert.equal(calls[1].options.signal.aborted, true);
  await act(async () =>
    calls[1].resolve({ id: 9, state: 'failed', error: 'old result' })
  );
  assert.equal(calls.length, 2);
  assert.doesNotMatch(container.textContent ?? '', /old result|running/);
});

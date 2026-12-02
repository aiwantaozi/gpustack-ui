import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mock, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { TrainingResourceEstimate } from '../../config/types';

const { default: messages } = createRequire(import.meta.url)(
  '../../../../locales/en-US/post-training.ts'
) as { default: Record<string, string> };
mock.module('@umijs/max', {
  namedExports: {
    useIntl: () => ({
      messages,
      formatNumber: (value: number) => String(value),
      formatMessage: ({ id }: { id: string }, args?: { count: number }) =>
        messages[id].replace('{count, number}', String(args?.count))
    })
  }
});

const { default: ResourceEstimate } = await import('../resource-estimate.tsx');
const render = (estimate: TrainingResourceEstimate, hasOverride = false) =>
  renderToStaticMarkup(
    createElement(ResourceEstimate, { estimate, hasOverride })
  );

test('each precision keeps its capacity and peak phase, and assumptions identify an estimated prompt', () => {
  const result = render({
    method: 'static_v1',
    bf16_gib: 12,
    fp32_gib: 21,
    bf16_peak_phase: 'training_update',
    fp32_peak_phase: 'rollout',
    prompt_tokens_assumed: true,
    prompt_tokens: 1024,
    assumptions: ['assumed_prompt_length', 'tool_context_growth']
  });
  assert.match(result, /BF16 · 12 GiB · Training update/);
  assert.match(result, /FP32 · 21 GiB · Response generation/);
  assert.match(result, /Assumed prompt length: 1024 tokens/);
  assert.match(result, /additional context for tool responses/);
  assert.match(result, /precision supported/);
});

test('unavailable estimates distinguish automatic fallback from manual override', () => {
  const estimate = { method: 'unavailable' } as const;
  assert.match(render(estimate), /default single-GPU selection/);
  assert.match(render(estimate, true), /manual GPU memory requirement/);
  assert.doesNotMatch(render(estimate, true), /GiB|default single-GPU/);
  assert.match(
    render({ method: 'static_v1', bf16_gib: 12 }, true),
    /manual memory requirement/
  );
});

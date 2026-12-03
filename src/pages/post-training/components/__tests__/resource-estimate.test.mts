import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mock, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { TrainingResourceEstimate } from '../../config/types';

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
  assert.match(result, /Assumed prompt length: 1,024 tokens/);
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

test('unavailable estimates keep validated weight evidence available', () => {
  const output = render({
    method: 'unavailable',
    estimator_version: 'memory-2',
    schema_version: 2,
    evidence: {
      model_weights: {
        source: 'huggingface_safetensors',
        revision: 'd13f97bca8211100000000000000000000000000',
        stored_elements: 125000,
        stored_bytes: 2 ** 30
      },
      teacher_weights: {
        source: 'local_safetensors',
        stored_elements: 599,
        stored_bytes: 2 ** 29
      }
    }
  });
  assert.match(output, /default single-GPU selection/);
  assert.match(output, /Estimator version memory-2/);
  assert.match(output, /Schema version 2/);
  assert.match(
    output,
    /Base model weights · Hugging Face Safetensors @ d13f97bca821 · 125,000 stored tensor elements · 1 GiB on disk/
  );
  assert.match(
    output,
    /Teacher weights · Local Safetensors · 599 stored tensor elements · 0.5 GiB on disk/
  );
});

test('reports prompt sample coverage and distinguishes qualified and advisory observations', () => {
  const output = render({
    method: 'static_v1',
    bf16_gib: 18,
    evidence: {
      prompt_measurement: {
        sampled_rows: 16,
        total_rows: 120,
        p95_tokens: 510,
        max_tokens: 601
      },
      observations: [
        {
          precision: 'bf16',
          qualified: true,
          peak_reserved_gib: 9.75,
          sample_count: 2
        },
        {
          precision: 'unknown',
          qualified: false,
          peak_reserved_gib: 7.25,
          sample_count: 1
        }
      ]
    }
  });
  assert.match(
    output,
    /16 of 120 prompts · sample P95 510 tokens · sample maximum 601 tokens/
  );
  assert.match(
    output,
    /BF16 · highest PyTorch reserved memory 9.75 GiB across 2 completed runs · eligible for sizing/
  );
  assert.match(
    output,
    /Unknown precision · highest PyTorch reserved memory 7.25 GiB across 1 completed run · reference only/
  );
});

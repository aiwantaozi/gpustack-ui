import type { FormData } from '@/pages/llmodels/config/types';
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

const request = mock.fn(async () => ({}));
mock.module('@umijs/max', { namedExports: { request } });

const { createTrainingDeployment, fetchTrainingDeploymentReadiness } =
  await import('../requests');

test('submits the standard local-file deployment settings for the checked attempt', async () => {
  const signal = new AbortController().signal;
  const deployment = {
    name: 'dpo-eval',
    source: 'local_path',
    local_path: '/models/base',
    cluster_id: 4,
    backend: 'vLLM',
    backend_version: '0.33.0',
    description: 'Validation deployment',
    replicas: 2,
    backend_parameters: ['--load-format=safetensors', '--max-model-len=2048']
  } as FormData;
  await fetchTrainingDeploymentReadiness(7, signal);
  await createTrainingDeployment(7, 2, deployment);

  assert.deepEqual(
    request.mock.calls.map(({ arguments: args }) => args),
    [
      [
        '/post-training/jobs/7/deployment',
        { method: 'GET', signal, skipErrorHandler: true }
      ],
      [
        '/post-training/jobs/7/deployment',
        {
          method: 'POST',
          skipErrorHandler: true,
          data: { attempt: 2, deployment }
        }
      ]
    ]
  );
});

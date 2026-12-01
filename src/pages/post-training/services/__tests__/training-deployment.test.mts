import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

const request = mock.fn(async () => ({}));
mock.module('@umijs/max', { namedExports: { request } });

const { createTrainingDeployment, fetchTrainingDeploymentReadiness } =
  await import('../requests');

test('reads readiness and sends only the name and configured vLLM options', async () => {
  const signal = new AbortController().signal;
  await fetchTrainingDeploymentReadiness(7, signal);
  await createTrainingDeployment(7, {
    name: ' dpo-eval ',
    backend_version: '   '
  });
  await createTrainingDeployment(7, {
    name: 'dpo-eval',
    backend_version: ' 0.18.0 ',
    gpu_memory_utilization: 0.35
  });
  assert.deepEqual(
    request.mock.calls.map(({ arguments: args }) => args),
    [
      [
        '/post-training/jobs/7/deployment',
        { method: 'GET', signal, skipErrorHandler: true }
      ],
      [
        '/post-training/jobs/7/deployment',
        { method: 'POST', skipErrorHandler: true, data: { name: 'dpo-eval' } }
      ],
      [
        '/post-training/jobs/7/deployment',
        {
          method: 'POST',
          skipErrorHandler: true,
          data: {
            name: 'dpo-eval',
            backend_version: '0.18.0',
            gpu_memory_utilization: 0.35
          }
        }
      ]
    ]
  );
});

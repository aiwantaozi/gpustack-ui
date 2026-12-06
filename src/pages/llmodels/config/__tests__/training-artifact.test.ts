import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trainingArtifactRouteGate } from '../training-artifact';

const gate = {
  candidate_id: 3,
  candidate_version: 2,
  comparison: null
};

test('a model route is allowed only when the release gate passed', () => {
  assert.deepEqual(
    trainingArtifactRouteGate({
      route_gate: { ...gate, passed: true, reason: null }
    }),
    { allowed: true }
  );
  assert.deepEqual(
    trainingArtifactRouteGate({
      route_gate: { ...gate, passed: false, reason: 'Not significant.' }
    }),
    { allowed: false, reason: 'Not significant.' }
  );
});

test('servers without a route gate keep the deployment isolated', () => {
  assert.deepEqual(trainingArtifactRouteGate({}), {
    allowed: false,
    reason: null
  });
  assert.deepEqual(trainingArtifactRouteGate({ route_gate: null }), {
    allowed: false,
    reason: null
  });
});

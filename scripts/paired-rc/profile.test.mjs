import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { project } from './profile.mjs';

const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));

test('candidate changes only the private test manifest and keeps the published ranges', () => {
  const before = structuredClone(source);
  const candidate = project(source);
  assert.deepEqual(source, before);
  assert.deepEqual(candidate, {
    ...source,
    private: true,
    peerDependencies: {
      ...source.peerDependencies,
      agentfootprint: '^9.48.0 || 21.0.0-rc.0',
    },
    devDependencies: {
      ...source.devDependencies,
      agentfootprint: '21.0.0-rc.0',
      'footprint-explainable-ui': '4.0.0-rc.1',
      footprintjs: '14.11.0',
      foottrace: '3.3.1',
      'agentfootprint-lens': 'file:agentfootprint-lens-0.95.2.tgz',
    },
  });
});

test('refuses the wrong source and a changed baseline instead of projecting over it', () => {
  for (const edit of [{ name: 'other' }, { version: '0.1.0-rc.0' }, { private: true }]) {
    assert.throws(() => project({ ...source, ...edit }), /source/);
  }
  for (const field of ['peerDependencies', 'devDependencies']) {
    const copy = structuredClone(source);
    copy[field].agentfootprint = '*';
    assert.throws(() => project(copy), /baseline/);
  }
});

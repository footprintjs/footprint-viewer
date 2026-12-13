import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const candidates = Object.freeze({
  agentfootprint: '21.0.0-rc.0',
  'footprint-explainable-ui': '4.0.0-rc.1',
  footprintjs: '14.11.0',
  foottrace: '3.3.1',
  'agentfootprint-lens': 'file:agentfootprint-lens-0.95.2.tgz',
});

// Only for a throwaway worktree. The published manifest and default lock stay on their own cohort.
export function project(source) {
  assert.ok(source.name === 'footprint-viewer' && source.version === '0.1.0' && !source.private,
    'wrong source package or version');
  const peers = source.peerDependencies;
  const dev = source.devDependencies;
  assert.equal(peers.agentfootprint, '^9.48.0', 'agent peer baseline');
  assert.equal(dev.agentfootprint, '^9.50.0', 'agent dev baseline');
  assert.equal(peers['agentfootprint-lens'], '>=0.40.0 <1.0.0', 'Lens peer baseline');
  assert.equal(dev['agentfootprint-lens'], '^0.42.0', 'Lens dev baseline');
  return {
    ...source,
    private: true,
    peerDependencies: {
      ...peers,
      agentfootprint: peers.agentfootprint + ' || ' + candidates.agentfootprint,
    },
    devDependencies: { ...dev, ...candidates },
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  console.log(JSON.stringify(project(source), null, 2));
}

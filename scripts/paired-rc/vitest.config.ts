import defaults from '../../vitest.config';

export default {
  ...defaults,
  test: { ...defaults.test, include: ['scripts/paired-rc/replay.test.tsx'], retry: 0 },
};

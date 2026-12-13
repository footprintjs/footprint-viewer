# Replay the paired candidates

The normal development install stays on the prior Viewer cohort. This additional profile targets a private packed Lens with the agent 21 and renderer 4 candidates.

1. In the unchanged checkout run `node --test scripts/paired-rc/profile.test.mjs`. Save `node scripts/paired-rc/profile.mjs` output in a separate disposable worktree of the same commit as its package manifest. Never redirect to the input manifest.
2. Put the independently measured, privately packed Lens at `agentfootprint-lens-0.95.2.tgz` in that disposable worktree. The public version alone cannot substitute for this file. Generate a strict lock, inspect the exact versions and registry archive integrity values, then run `npm ci --strict-peer-deps`. Check the installed graph with the matching Lens paired-rc script. Run both Lens probes in the Viewer worktree, following that revision's instructions.
3. Run `npm run typecheck`, `npm run build`, `npm test` and `npm run check:package`. Run `npm exec --no -- vitest run --config scripts/paired-rc/vitest.config.ts` there as a separate check. The extra cases use the built Viewer, real Lens and synthetic native recording. They require a usable story, a shared Flow and Why cursor, and refusal of a bare commit log. A missing recording fails the check.
4. Keep the versioned lock, archive identities, source revisions and actual test output with this profile. Run existing checks on the unchanged source too. Never publish this private projection or replace the normal install instructions with it.

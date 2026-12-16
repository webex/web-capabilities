---
applyTo: '.github/workflows/**,release.config.js,package.json,rollup.config.js'
name: web-capabilities CI/CD
description: Use when reviewing checks, builds, bundled worker source, maintained documentation, package entry points, or semantic-release behavior.
---

# CI/CD Instructions

## Pull-request checks

- Read `.github/workflows/pull-request-checks.yml` before changing or describing CI.
- Pull requests install with `yarn install --frozen-lockfile`, then run `yarn test:lint`,
  `yarn test:prettier`, `yarn test:spelling`, `yarn transpile:validate`, `yarn build`, and
  `yarn test:coverage`.
- The aggregate `yarn test` command does not include `yarn transpile:validate`.
- Do not claim a check is CI-enforced unless the workflow invokes it.

## Build and package outputs

- Rollup builds ESM and CommonJS JavaScript plus bundled TypeScript declarations from `src/index.ts`.
- At build time, Rollup embeds `*.worker.js` into the bundle as a string (`rollup-plugin-string`). At runtime, the WASM probe creates a `Worker` from a Blob URL. The npm package does not ship a separate worker file on disk.
- Keep `package.json` `main`, `module`, `types`, and `exports` aligned with Rollup outputs.
- The npm package includes only `dist/**/*`.
- The runtime dependency is `bowser`. Review any proposed runtime package as a compatibility and supply-chain change.
- Maintained documentation lives under `docs/knowledge-base/` and `docs/contributing/`.
- Public API detail for consumers comes from published `dist/types` declarations, source JSDoc, and tests.

## Release

- On a push to `main`, the first job repeats the pull request checks and uploads `dist/`. The publish job downloads those files without rebuilding and runs `yarn release`. Runs do not cancel a release in progress.
- npm Trusted Publishing requires a GitHub-hosted runner and `id-token: write`. The npm registration must match `npm-publish.yml` and the `npm-publish` environment. Restrict that environment to `main` in GitHub settings.
- `CI_TOKEN` lets semantic-release push the Git release commit and tag. Do not pass an npm token to the publish job.
- Keep the trailing slash in `publishConfig.registry`. The npm plugin checks the registry URL exactly before it uses trusted publishing.
- Conventional Commits on `main` determine whether semantic-release publishes and which version increment applies.
- The release configuration commits the changelog, package manifest, and lockfile when a release updates them.
- Treat changes to capability outcomes, probe classification, `src/index.ts`, exported signatures, entry points, declarations, or runtime dependencies as compatibility-sensitive.

## Failure triage and safety

- Fix deterministic lint, test, type, documentation, or build failures. Do not rerun them hoping for a different result.
- Retry only failures supported by evidence of transient runner, registry, or network problems.
- Before retrying a failed release, check the Git tag and the exact npm version. If the tag exists but the package does not, investigate before rerunning because semantic-release may skip the upload.
- Treat a release failure on `main` as a coordinated delivery issue.
- Never expose workflow tokens, npm credentials, or secret values.
- Do not run semantic-release or npm publishing locally unless the user explicitly requests a coordinated release.

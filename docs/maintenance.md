# Maintenance

## El Culto 3.0 release

The campaign team can use the [2027 rollout](launch-2027.md) to choose a reveal
date. The site goes live through the repository's existing deployment workflow.
Keep the announcement on hold until the production check below succeeds.

1. Keep the work on `release/v3.0.2`. Check `git worktree list`, `git branch -vv`
   and `git status --short` for local work missing from the release. From the repository root, run
   `pnpm install --frozen-lockfile`, `pnpm run generate:brand` and `pnpm run quality`.
   Review the generated kit, social previews and manifest together. The historical
   avatar sheet command `pnpm --filter @the-cult/web run generate:event-preview`
   targets the 2026 archive only.
2. Review the local production build in Spanish and English. Check narrow screens,
   keyboard menus, the three packs, the Council add-on, all 44 individual stickers, the proposal
   messages, archive filters and the public introduction to El Consejo. The [brand guide](brand-guidelines.md)
   lists the artwork and voice checks.
3. Use a reviewed pull request into `main`. Keep `3.0.2` aligned in all three
   manifests. Coordinate the merge with the planned reveal because a push to
   `main` starts both the release and production deployment workflows.
4. Verify the release tag and Pages deployment refer to the same reviewed commit.
   Open [the live site](https://cult.santi020k.com) and its English counterpart.
   Compare the six group cards and their full images with the
   [approved artwork](../packages/brand-kit/the-cult-avatar-preview.png).
   Test a shared card, an archive filter and a sticker on a phone. Confirm the
   retired login and dashboard URLs still return 404 before updating group
   avatars or sending any announcement.
5. If deployment fails, keep the last working deployment and follow the qualified
   artifact retry procedure below. If the published site regresses, pause the
   campaign, restore the last good Pages deployment and prepare a reviewed patch
   release. Regenerate the corresponding assets together. Keep released tags
   immutable and retain the 2026 originals.

## Quality and Git hooks

Use Node.js and pnpm from the root manifest. Install the published native
[Quality v2.1.0](https://github.com/santi020k/quality/releases/tag/v2.1.0), separately
from JavaScript dependencies. The installer verifies the release checksum:

```bash
curl --proto '=https' --tlsv1.2 -fsSL \
  https://raw.githubusercontent.com/santi020k/quality/b456ccc07a80cac227cc314be16c8309557ea8e6/install.sh \
  | sh -s -- santi020k/quality v2.1.0
quality --version
pnpm install --frozen-lockfile
pnpm run hooks:install
pnpm run hooks:status
pnpm run quality
```

Windows users can install the native binary and matching checksum from that release.
`pnpm install` does not install native tools or mutate Git hook configuration.
Knip lists `quality` as an external binary because it is a native executable,
not an npm dependency. All JavaScript dependency and unused-code checks remain active.

For a standalone clone migrating from Husky, inspect `git config --show-origin --get
core.hooksPath`. Remove the old repository-local `.husky/_` setting with
`git config --local --unset core.hooksPath` before installing Quality hooks.
Do not unset an unrelated custom hook path or overwrite unmanaged hooks.

Linked worktrees share repository configuration and the default hooks directory.
Preserve other worktrees' effective hook paths using Git's per-worktree configuration
before removing a shared Husky setting. Do not change another active checkout's policy.
Quality's launchers resolve the calling worktree at runtime and read its `quality.yml`.

### Authoring and checks

| Moment           | Command                 | What it does                                                                                     |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| Editing          | `pnpm run lint`         | Runs Pawl and Biome across both packages, checks the generated policy and fails on any warning.  |
| Formatting       | `pnpm run format`       | Uses Pawl and Biome for safe fixes and formatting across code, Markdown and YAML.                |
| Spelling         | `pnpm run spellcheck`   | Checks Spanish and English in copy, scripts, styles, configuration and workflows.                |
| Before commit    | `pnpm run check:staged` | Checks staged code, formatting and spelling through lint-staged.                                 |
| Writing a commit | `pnpm run commit`       | Opens CommitPrompt for manually staged changes. The commit-msg hook validates the final message. |
| Before push      | `pnpm run quality`      | Runs repository verification through Quality.                                                    |

Quality manages all three hooks. The PR title check uses the same CommitPrompt
validator as the commit-msg hook. Pipe a complete message to `pnpm run commit:check`
to test it without committing. The configuration check covers the dependency and
commit script. Leave hook installation to Quality so a second hook manager cannot
replace the launchers.

The native gate calls `pnpm run ci:check`. Only verified documentation-only pull
requests use the shorter set of checks, including Pawl, spelling, security and source privacy.
All other runs call `pnpm run verify`, including release and deployment. Keep this
direction to avoid recursion.

### Validation scope

`pnpm run verify` runs the full suite. It covers tooling regressions, the dependency
audit at every severity, spelling, unused code, Astro Doctor, configuration, lint,
types, build, metadata, unit tests, browser tests and privacy checks. Each Playwright
run starts a production preview on an available local port.

The [CI selector](../apps/web/scripts/ci-scope.mjs) keeps tooling and selector tests,
audit, spelling, unused-code checks, configuration, lint, formatting and source privacy
for ordinary pull requests limited to the root README or eligible Markdown files
directly in `docs/`. Changes to source, artwork, nested docs, configuration or unknown
paths run the full suite. So do pushes, release branches, manual runs and comparisons
with missing history. Run `pnpm run ci:check --full` to force full verification.

In a local Node 22 benchmark with fresh fixtures and remote caching disabled,
the documentation checks took 43.79 s against 115.99 s for full verification
(62.2% less time). Two warm pairs had medians of 26.15 s and 79.28 s respectively
(67.0% less). Both commands passed. Installation time was excluded. The host load
declined during the measurements, so these samples cannot predict hosted CI times.

### Lighthouse

After `pnpm run build`, run `pnpm run lighthouse` with Chrome installed or set
`CHROME_PATH` to the browser executable. The GitHub Ubuntu runner includes Chrome.
The official runner audits five routes three times each in an isolated local preview
using the desktop preset. It applies optimistic aggregation and the
[performance budgets](../apps/web/scripts/lighthouse-budgets.ts).
Missing measurements and navigation failures fail the check. HTML and JSON reports
and assertion results stay in the ignored `apps/web/.lighthouseci/` directory.

### Asset generation

Run these commands from the repository root.

| Task                                                                                              | Command                                             |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Rebuild vector artwork, stickers, avatars, campaign posts, animation, web assets and social cards | `pnpm run generate:brand`                           |
| Prepare logos, icons and optimized artwork for the site                                           | `pnpm --filter @the-cult/web run generate:brand`    |
| Force a rebuild of every social card                                                              | `pnpm --filter @the-cult/web run generate:og:force` |
| Check that the social cards are current                                                           | `pnpm --filter @the-cult/web run check:og`          |

Development and production builds prepare the web assets automatically. Git ignores
optimized web variants. The [brand kit](../packages/brand-kit/README.md) owns the source
artwork. Keep the [2026 archive](../packages/brand-kit/archive/2026) outside the served site.
Each public route uses a versioned image URL from the social card manifest so a changed
card gets a new URL. Commit the updated cards and manifest together.

### Privacy checks

Every build runs `pnpm --filter @the-cult/web run check:privacy`. Run it manually
after building or add `--source-only` to check tracked and unignored files without
a build. The scan looks for WhatsApp invitation and contact links, including common
URL, HTML and JSON encodings. It reports paths without printing links or tokens.

Check images, QR codes, Git history, hosted logs and shared artifacts separately.
Keep environment files and private messages out of published material. If a link
reaches the public site, ask an admin to reset it even if the repository is private.

### Updating the checks

- Edit [the Pawl policy](../pawl.config.mjs), run `pnpm run lint:sync` and review
  `biome.json` with `.pawl/biome-overrides.json`. Template checking must stay enabled
  at the top level of the Biome config. Astro Check and the build also validate Astro
  imports. The project uses zero warnings and has no findings baseline.
- `pnpm run format:check` runs the same read-only checks as `pnpm run lint`.
  Pawl includes the manually maintained changelog and skill guides. Keep
  `markdown.parser.frontmatter` enabled in Biome to preserve their YAML headers.
  The package manager and OG generator own their respective lockfile and manifest.
- Editors discover `cspell.json`, which imports the CLI’s `cspell.config.yaml`.
  Add verified Colombian vocabulary to [the project dictionary](../cspell-el-culto.txt).
  The archived 2026 handbook stays verbatim. Generated OG metadata and the lockfile
  are checked by their generators.
- Run `node --test scripts/tooling.test.mjs` to check that broken imports, inaccessible
  Astro links, invalid commit messages and misspellings fail. The test never commits.

## Dependency decisions

Use `pnpm outdated -r` to check published releases and `pnpm run audit` for the entire
lockfile, including development dependencies. Do not use audit exceptions or production-only
checks to hide tooling vulnerabilities.

- Import Lumen Astro 6.1.0 components from `@santi020k/lumen-astro/components/<Name>`
  so Astro can leave the events stylesheet off the homepage and group pages.
  Keep brand tokens in `global.css` and mount `UIPrimitives` once on the events
  pages for tabs and clipboard recovery. Check the archive and proposals with and without JavaScript.
- OG 1.2.2, Astro Doctor 1.7.0 and CommitPrompt 1.1.0 are installed from npm.
- Vitest 5 uses the existing unit suite and pnpm's automatically installed Vite peer.
  Its migration guide was reviewed; the suite does not rely on persistent mock call history.
- Pawl and its shared policy use 1.0.0. Pawl requires exactly Biome 2.6.10.
  Upgrade the pair together, then run `pnpm run lint:sync` and `pnpm run lint:config`.
- TypeScript stays on 6.0.3 while `@astrojs/check` excludes TypeScript 7.
  CI reads pnpm from the root `packageManager` field and Node.js from `.node-version`.
- The v3 lockfile uses `css-what` 8.1.0 for SVGO and `css-select`. The
  [SVG regression test](../apps/web/scripts/security-dependencies.test.mjs) checks
  that Astro still applies styles to the correct elements. Revisit the override
  when both parents accept a patched version.

Dep Beacon fits the editor workflow: install `santi020k.vscode-dep-beacon` in VS Code,
or the Dep Beacon extension in Zed, for npm version and OSV intelligence in manifests.
It does not need a website runtime dependency. Theme's application tokens are not added:
Cult already defines its own brand through Lumen's semantic tokens. The retired Auth
packages remain excluded.

Wrangler currently brings in deprecated `node-domexception@1.0.0` through
`cloudflare` and `formdata-node`. Check the chain with `pnpm why -r node-domexception`
when updating Wrangler. Keep the upstream version constraints intact.

## Quality v2 rollout and deployment retries

Version 2.4.0 adopts `.quality-version` and a conservative `quality-impact.json`.
CI records committed-source shadow plans alongside the existing documentation-only
selector and full application checks. Shared, unknown and unavailable comparisons
select the complete graph. Planning does not execute or replace release checks.
The stable `Quality gate` requires both verification and planning to succeed.

[santi020k/el-culto](https://github.com/santi020k/el-culto) owns releases and deployments.
Both `SITE_URL` and `PUBLIC_SITE_URL` default to `https://cult.santi020k.com`.
Cloudflare Web Analytics stays disabled unless `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_ID` is set.
Use [Deploy Web](https://github.com/santi020k/el-culto/actions/workflows/deploy-web.yml)
on `main` for a manual production run. Changes to documentation alone skip automatic deployment.
Keep the repository variable `CLOUDFLARE_PAGES_PROJECT_NAME` set to `the-cult`.
Store `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as secrets of the
`production` environment. Allow deployments from protected branches only.
Only the publish job uses the environment, and only its Wrangler step receives
the Cloudflare credentials.

Production qualification builds and tests once, then uploads an immutable artifact.
The workflow compares website inputs with `main` before the build and again just
before upload. If the site changed, run the workflow on the latest `main` revision.
Documentation changes alone do not invalidate a tested build.
The deployment job consumes its exact artifact ID and verifies source revision,
workflow run and independently passed digest before using the deployment token.
Retry the failed deployment job to reuse its successful build; rerunning all jobs
uses a new attempt-specific artifact name. Expired artifacts require rebuilding.
Both production jobs accept only main and deployments remain serialized.
After delivery, automated HTTP smoke checks cover both languages and Rodadas routes.

Audit, privacy, browser, Astro Doctor and Lighthouse checks remain required at their
existing boundaries; no live check is cached. No secret or provider changes are needed.
Rollback through a reviewed follow-up release reverting the pipeline changes; never
move a published tag. Local validation does not establish hosted deployment success.

### Security dependency migration

The v2.4 security update adopts Astro 7.4.12 and raises the development/CI Node
minimum from 22.23.1 to 22.23.4, matching Astro's supported runtime. Update local
Node before the frozen installation; the website remains static and has no runtime
server migration. The [Astro patch notes](https://github.com/withastro/astro/blob/astro%407.4.12/packages/astro/CHANGELOG.md)
include the fixes for the image endpoint and dynamic tag advisories.

Glob and Minimatch have no patched release in the old affected major lines. Scoped
workspace overrides limit the migration to affected ranges. The v3 lockfile
resolves Glob 14.0.6 and Minimatch 11.0.13.
The [Glob migration](https://github.com/isaacs/node-glob/blob/v14.0.6/changelog.md)
uses the new matcher and fixes cancelled traversal. The
[Minimatch migration](https://github.com/isaacs/minimatch/blob/v11.0.9/changelog.md)
removes regex-building APIs. The consumer regression suite exercises Doctor's Glob
dependency with ignored paths and cancellation, and Astro's SVG selector handling.
Revisit each override when every parent declares a patched range. Audit continues to
check every severity without exceptions. A rollback must retain the patched versions
or another verified fix; do not reintroduce the vulnerable dependency graph.

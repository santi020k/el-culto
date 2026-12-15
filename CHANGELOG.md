# Changelog

## 3.0.2 — 2026-12-15

- Move releases and verified Cloudflare Pages deployments to
  [santi020k/el-culto](https://github.com/santi020k/el-culto). Keep the existing
  public domain and bilingual routes.
- Check the website inputs against `main` before building and publishing so a
  delayed deployment cannot overwrite newer work.
- Include the meme sticker pack and eight additional Council reactions in the
  release.

## 3.0.1 — 2026-12-15

- Show Fede typing on a red laptop for Tech and driving a red convertible for
  Rodadas. Update both languages, the original PNGs and the social previews.
- Version group image URLs by content so returning visitors see updated artwork.
- Check the two illustrations against their sources and test circular crops for
  all ten WhatsApp exports. Keep the earlier designs in the brand archive.
- Include the bilingual reveal artwork and community communications guide.

## 3.0.0 — 2026-12-15

### El Culto 2027

- Introduce Fede, el Devoto, and Lito, el Diablito, in both languages.
  El Dúo appears in eight original poses alongside the hand-drawn wordmark,
  new avatars, stickers, icons, social cards and bilingual launch art.
- Rebuild both languages around the six permanent groups and the invitation
  campaign [Una silla más](docs/launch-2027.md). Keep the existing domain,
  page routes and private introductions.
- Add three proposals for 2027 with messages people can adapt and copy.
  Keep the eleven earlier proposals in a labeled archive.
- Pair each chat avatar with [bilingual descriptions and welcome messages](packages/brand-kit/groups.md).
  Include a temporary event template and a public introduction for El Consejo.
- Upgrade to Lumen Astro 6.1.0 with per-component styles, accessible tabs,
  disclosures, breadcrumbs and manual copy recovery. Update the workspace
  dependencies and check SVG selector compatibility through Astro.

### Development workflow

- Use Pawl with Biome to lint and format code, Markdown and YAML in local checks,
  Git hooks and CI. Expand bilingual spelling checks to site copy and workflows.
- Align local checks and CI on Quality 2.1.0. Cover CommitPrompt validation, Pawl’s
  Astro checks and the community dictionary with regression tests.

### Migration and recovery

Existing group avatar URLs now serve the new designs. Retired event avatars
and the old sticker paths leave the public build. The previous kit and event
previews live in [archive/2026](packages/brand-kit/archive/2026).
Change imports from the removed event preview export to that archive when
consulting historical material. Stickers now use the WebP files in the kit.
Run `pnpm run generate:brand` after editing the source artwork. No database
or provider changes are needed. See the [release checklist](docs/maintenance.md#el-culto-30-release)
for rollout and recovery.

## 2.4.0 — 2026-11-17

- Adopt Quality 2 with conservative shadow impact planning and a strict required gate.
- Preserve qualified website artifacts for deployment retries without rebuilding.
- Keep full release, security, privacy, browser and Lighthouse qualification.
- Fix the Astro, Glob and Minimatch dependency advisories, including the compatible Import-X migration.
- Require Node 22.23.4 or newer for the updated Astro toolchain.
- No data, secrets or provider settings change. Recover by reverting the
  pipeline changes in a reviewed follow-up release; published tags remain immutable.

## 2.3.0 — 2026-10-26

### Website

- Restore Rodadas as a permanent group for routes and outings by car and motorcycle.
- Add `/rodadas/` and `/en/rodadas/` with dedicated artwork, group navigation,
  language switching, and route-specific social metadata.
- Move Rodadas out of the temporary-event catalog and update the six-group overview.
- Document the Spanish group title, description, and invitation with a placeholder
  for the private group link. No invitation URL or trip date is published.

### Migration and recovery

- No data migration, new dependency, or provider configuration is required.
- Recover by reverting the Rodadas release changes in a reviewed follow-up version
  and allowing the normal GitHub deployment workflow to publish the result.
  Keep all published version tags immutable.

## 2.2.0 — Unreleased

- Add tested documentation-only CI selection while retaining the full application and release gates.
- Replace the old robots integration and its vulnerable Zod 3 dependency with an Astro endpoint;
  preserve the same user-agent, allow, sitemap and host directives.
- Keep source privacy checks active for documentation-only pull requests.

No data migration or public API change is required. Recover by reverting the selector and
running `pnpm verify`; use a new reviewed version if a published release needs correction.

## 2.1.0 — Unreleased

### Maintenance and security

- Refresh compatible application and development dependencies, including OG 1.2.1,
  Astro Doctor 1.5.0, Commitprompt 1.1.0, Vitest 5, and Playwright 1.64.
- Fix the KaTeX advisory in the Markdown lint dependency chain without audit exceptions.
- Repair Astro's missing WebAssembly runtime dependency while retaining TypeScript 6
  and the established Node.js and pnpm runtime contracts.
- Introduce native Quality configuration, managed Git hooks, and pinned CI, deployment,
  and release gates. Audit production and development dependencies at every severity.
- Refresh GitHub Action pins and preserve the existing deployment and release safeguards.
- Recover repository issue forms, security reporting, grouped Dependabot updates,
  README artwork, and workspace documentation from local modernization work.
- Complete the confirmed local consolidation of relevant website and tooling work;
  document superseded changes and preserve private and retired branches separately.
- Validate pull request titles with Commitprompt and shared ESLint configuration contracts
  in the canonical gate. Recommend Dep Beacon for editor dependency intelligence.

### Website

- Regenerate all 14 social cards with the updated OG presets and publish their content
  fingerprints in page metadata, allowing social clients to refresh changed images.
- Preserve the bilingual v2 routes and brand while adopting Astro's class-list syntax.
- Keep browser validation bounded to two workers, with screenshots on failure and
  regression coverage for generated social-image URLs.

### Migration and recovery

- Install the documented Quality v1.3.0 binary, run `pnpm install --frozen-lockfile`,
  and migrate Git hooks using [the maintenance guide](docs/maintenance.md).
- The internal app remains retired. No hosted resource, stored draft, account,
  database, or secret is changed by this release.
- Recover by reverting the release through a reviewed follow-up commit and the normal
  GitHub workflow, restoring the matching lockfile. Never move an existing release tag.

## 2.0.0 — 2026-10-20

### Website

- Establish El Culto as the public name in both languages while retaining the existing domain.
- Introduce a new Lumen 4 website with five permanent group pages, a shared events page,
  a community pact, and a clearly labeled 2027 direction for Tech.
- Present El Consejo publicly as the private admins group, with its supplied sticker references.
- Add page-preserving language links, responsive navigation, event filters, and route-specific metadata.
- Keep navigation visible while scrolling, group permanent communities in an accessible menu,
  and make Home, Events, and the current page easy to find.
- Reject WhatsApp invitation/contact links in source and built files during the build gate.

### Release hardening

- Update Astro, Sharp, Vitest, and the shared ESLint packages to compatible security releases.
- Require patched transitive dependencies without changing their major version contracts.
- Replace Lighthouse CI with the current official Lighthouse runner, preserving all five routes,
  three runs per route, desktop settings, seven budgets, and local HTML/JSON reports.
- Remove the obsolete extract-zip audit exception with the retired Lighthouse CI dependency chain.
- Align the brand guide's announcement and avatar table with all five permanent groups.

### Breaking changes and migration

- Retire `/login` and `/dashboard`; these routes now return 404.
- Remove the Auth Worker workspace and deployment workflow, authentication libraries,
  local dashboard code, and auth-specific environment variables.
- Run `pnpm install --frozen-lockfile` to remove obsolete dependencies.
- Existing browser drafts, hosted Workers, D1 databases, and secrets are not mutated or deleted.
- Permanent Gaming and Poker Night groups replace their former temporary-event classification.

### Recovery

- Revert the v2 code change through a reviewed follow-up commit and the existing GitHub workflow.
- Rebuild with the corresponding manifest and lockfile; do not move a published tag.
- Restore any prior Auth service only after verifying its own environment and access policy.
  This release performs no data migration and leaves existing stored data untouched.

## 0.2.0 — 2026-09-27

### Changed

- Replaced vendored Auth pilot archives with the public `@santi020k/auth-*` 0.5.0 npm packages.
- Upgraded the shared Lumen Astro integration and reused its copy-button behavior in the local dashboard.
- Moved Open Graph generation and metadata auditing to `@santi020k/og`.
- Applied the santi020k website source-available license instead of an open-source license.
- Added automated GitHub release creation for verified commits merged into `main`.

### Privacy and data safety

- Excluded local `outputs/` data and removed obsolete vendored package archives from the release.
- No member records, event workbooks, local databases, credentials, tokens, or environment files are included.

### Migration

- Run `pnpm install --frozen-lockfile`; no application-data migration is required.
- Dashboard Auth remains disabled by default and keeps its existing isolated D1 and explicit cutover gates.

### Recovery

- Revert the merged release commit to restore the prior code and dependency configuration.
- Do not roll back or reuse production Auth data; no production data mutation is performed by this release.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-dark.svg">
    <img src="docs/assets/readme/hero-light.svg" alt="El Culto. Fede winks at Lito beside the hand-drawn name." width="1200" height="360">
  </picture>
</p>

# El Culto

A bilingual community website at [cult.santi020k.com](https://cult.santi020k.com).
The public name is **El Culto** in Spanish and English. The website uses the Cloudflare Pages project
`the-cult` and the `@the-cult/*` packages.

## El Culto 2027 · Más parches. Más parceros.

**More plans. More friends.** El Culto helps friends in Medellín spend more time together.
**Lito, el Diablito**, asks “Want to go out?” **Fede, el Devoto**, still has faith
we’ll actually make it happen this time. Together they’re **El Dúo**.
Their [eight poses](docs/assets/brand/identity.png)
appear across the site, group avatars, downloadable stickers, [animation](docs/assets/brand/el-culto.gif)
and [bilingual launch artwork](packages/brand-kit/launch/2027).

The [hand-drawn name](packages/brand-kit/logo/logo.svg) is the primary logo.
The [C and red spark](packages/brand-kit/logo/mark.svg) identify El Culto in the
homepage header, browser tabs and the [community profile](packages/brand-kit/avatars/the-cult-community.png).

Read the [brand guide](docs/brand-guidelines.md) for voice and visual direction.
The [community communications guide](docs/community-communications.md) collects
WhatsApp examples, illustration ideas and plans for a possible Instagram album.
We write code and project documentation in English. Community messages start
in Colombian Spanish, with English versions for bilingual audiences.

The [2027 rollout](docs/launch-2027.md) covers the campaign, the proposed reveal,
copy for the community and the first-quarter review. The [release checklist](docs/maintenance.md#el-culto-30-release)
covers the website handoff.

The [WhatsApp group guide](packages/brand-kit/groups.md) pairs each avatar with a name,
a description and a welcome message in Spanish and English. It includes the community,
Anuncios, the six permanent groups and a reusable event chat template.
El Consejo has a public introduction only.

| Group       | Spanish         | English            |
| ----------- | --------------- | ------------------ |
| Tech        | `/tech/`        | `/en/tech/`        |
| Gaming      | `/gaming/`      | `/en/gaming/`      |
| Poker Night | `/poker-night/` | `/en/poker-night/` |
| Rodadas     | `/rodadas/`     | `/en/rodadas/`     |
| General     | `/general/`     | `/en/general/`     |
| El Consejo  | `/consejo/`     | `/en/consejo/`     |

The homepages are `/` and `/en/`. Visitors can save a mascot sticker from
`#stickers` and find out how introductions work at `#llegar`. Announcements
is the broadcast channel for confirmed plans. El Consejo is the only private
permanent group. Its page describes the admins’ role without exposing names,
private discussions or membership access.

`/eventos/` and `/en/events/` present three proposals for 2027. An organizer can
copy a suggested message or select the text manually. The site sends nothing
and stores no drafts. The expandable archive at `#archivo` holds the eleven
earlier ideas separately from the new proposals. None of these entries,
the Tech roadmap or the Rodadas page announces a confirmed date.

## Stack and development

- pnpm `12.29.0`, Node.js `22.23.4` or newer, Turborepo.
- Astro static website in `apps/web`.
- Lumen Astro `6.1.0` provides navigation, cards, badges, icons, buttons, disclosures, breadcrumbs and tabs.
- `@santi020k/og` for route-specific social cards and metadata auditing.
- Pawl with Biome, CSpell, Astro Doctor, CommitPrompt, Quality, Vitest and Playwright.
- Source artwork in `packages/brand-kit`; generated delivery assets in `apps/web/public/brand`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

The local website uses `http://127.0.0.1:4321/`. No credentials are required for development.
Each browser test run starts its own production preview on an available local port.

```bash
pnpm lint
pnpm check
pnpm test
pnpm doctor
pnpm verify
pnpm quality
pnpm lighthouse
```

`pnpm verify` runs the dependency audit at every severity, spellcheck, unused-code checks, Astro Doctor, lint, types, build,
metadata auditing, unit tests, and Chromium/mobile WebKit tests.

`pnpm quality` runs that same complete gate through the native Quality CLI. CI, release,
and deployment verification use the pinned Quality action and CLI v2.1.0. See [maintenance](docs/maintenance.md) for native
installation, Git hooks, dependency compatibility decisions, and editor tooling.

For local changes, `pnpm run format` applies Pawl’s safe fixes and Biome formatting
to code, Markdown and YAML. Use `pnpm run lint` to check them without writing files.
Use `pnpm run spellcheck` to check Spanish and English. Install the three Quality
hooks once per clone with `pnpm run hooks:install`, then confirm them with
`pnpm run hooks:status`. Once you have staged your changes, `pnpm run commit`
opens CommitPrompt. The [maintenance guide](docs/maintenance.md#quality-and-git-hooks)
covers existing hooks and shared worktrees.

After building, `pnpm lighthouse` uses the official Lighthouse runner and an isolated local
preview. It audits five routes three times each with the desktop preset, preserving the previous
Lighthouse CI budgets and optimistic aggregation. Thresholds live in
`apps/web/scripts/lighthouse-budgets.ts`. A missing measurement or failed navigation fails the gate.
HTML/JSON reports and assertion results are written to the ignored `apps/web/.lighthouseci/`
directory; reports are not uploaded to a public service. Chrome must be installed locally or
provided through `CHROME_PATH`; GitHub's standard Ubuntu runner includes Chrome.

## Content and assets

`apps/web/src/content.ts` owns bilingual copy, the permanent groups, 2027 proposals, archived ideas,
paths, and metadata. The shared components and generated routes consume that catalog.
The sticky header offers Home, Groups, Events and the pact, with current-page cues and a compact language switch.
Menus support keyboard navigation, Escape, outside-click dismissal, and native operation without JavaScript.
Language switching preserves the current page. The site includes canonical URLs,
matching language alternates, a sitemap, robots, and one social card per public route.

```bash
pnpm run generate:brand
pnpm --filter @the-cult/web run generate:brand
pnpm --filter @the-cult/web run generate:og:force
```

After changing [the logo artwork](packages/brand-kit/artwork.mjs), run the root
`pnpm run generate:brand` to rebuild the vector artwork, stickers, avatars, campaign posts, animation, icons and social cards.
The web package's `generate:brand` prepares the logos, icons and optimized artwork for local use.
Development and production builds run this step automatically. Do not hand-edit generated assets.
Keep the generated OG cards and their manifest together. Optimized web variants are ignored.
The previous kit lives under [archive/2026](packages/brand-kit/archive/2026) outside the served site.
Source images, naming, and group lifecycle are documented in [the brand kit](packages/brand-kit/README.md).
Social metadata consumes the generated manifest's content-versioned image URLs. Changes to
cards invalidate social caches. Run `pnpm --filter @the-cult/web run check:og` to verify freshness.

## Public source and deployment

[santi020k/el-culto](https://github.com/santi020k/el-culto) is the active repository for the bilingual site and its brand kit.
The [changelog](CHANGELOG.md) covers earlier versions for context. The retired
login and dashboard routes return 404. The site has no member database.

Use `.env.example` for local configuration. `SITE_URL` and `PUBLIC_SITE_URL`
default to `https://cult.santi020k.com`. Cloudflare Web Analytics remains
disabled unless `PUBLIC_CLOUDFLARE_WEB_ANALYTICS_ID` is set.

Merge reviewed changes into `main`. The [release workflow](.github/workflows/release.yml)
publishes version tags. The [deployment workflow](.github/workflows/deploy-web.yml)
verifies website changes and deploys the tested files to the existing Cloudflare Pages
project `the-cult`. The [maintenance guide](docs/maintenance.md) covers environment
settings, deployment checks and retries.

## Privacy and license

Keep private invitations, member information, conversations, financial records, tokens,
and environment files out of the repository and screenshots, regardless of GitHub visibility.

`pnpm --filter @the-cult/web run check:privacy` scans tracked/unignored source files and the built
site for WhatsApp invite and contact links, including common URL, HTML, and JSON encodings.
It runs after every build and reports file paths without printing links or tokens. Run a build
first when checking manually. This guard supplements review; it does not inspect image pixels,
QR codes, Git history, hosted logs, or shared artifacts. Audit those separately before publication.

A private repository does not protect an invitation embedded in a public website bundle.
Keep group invitations in the community channels and ask an admin to reset a link if it was exposed.

This project is source-available, not open source. See [LICENSE](LICENSE).

## Affected validation

Ordinary pull requests that change only the root README or Markdown files directly
in `docs/` retain audit, lint, formatting, spelling, unused-code and configuration checks,
selector regressions and source privacy validation. Source, brand assets, nested
documentation, configuration, deleted or renamed shared files and unknown paths
run the complete gate. This single-app repository keeps all application tests for
code changes. Releases, pushes, manual runs and unavailable history always run full
validation. `pnpm verify` remains the full command; `pnpm ci:check --full` forces it.
The privacy guard's `--source-only` mode still scans all tracked and unignored
source files, but does not require a built output for documentation-only changes.

Restore the complete lane by reverting the selector or running `pnpm verify`; no
application behavior, data migration or provider configuration changes are required.

A local documentation benchmark on Node 22 compared separate fresh fixtures with
remote caching disabled: cold checks fell from 115.99 s to 43.79 s (62.2%);
two warm pairs had medians of 79.28 s and 26.15 s (67.0%). Both complete and
selected commands passed. Installation was excluded; the complete command included
browser tests and the site build. The host was busy and its load declined during
the run, so these small samples establish scope savings, not a hosted CI speed guarantee.

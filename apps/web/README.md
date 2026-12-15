<p align="center">
  <a href="../../README.md">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="../../docs/assets/readme/workspace-dark.svg">
      <img src="../../docs/assets/readme/workspace-light.svg" alt="Fede calls the group and Lito celebrates beside the El Culto lettering." width="1200" height="300">
    </picture>
  </a>
</p>

<h1 align="center">Website</h1>

<p align="center">
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-source_available-22160f?style=flat-square" alt="License: source available"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/built_with-Astro-bc3112?style=flat-square" alt="Built With: Astro"></a>
</p>

<p align="center">
  <a href="../../README.md">Project overview</a> ·
  <a href="package.json">Package manifest</a> ·
  <a href="#resources">Resources</a>
</p>

**On this page:** [Purpose](#purpose) · [Source map](#source-map) · [Working on the site](#working-on-the-site) · [Workspace commands](#workspace-commands) · [Resources](#resources)

**Más parches. Más parceros.** · **More plans. More friends.**

## Purpose

The Spanish and English pages introduce the six permanent groups and El Culto’s
mascots, **Fede, el Devoto**, and **Lito, el Diablito**.
Visitors can preview 44 stickers, download individual WebPs or get the complete
El Dúo, El Consejo and Memes del parche packs. The eight new Council stickers
also have a separate download for people who already have the original 20.
Visitors can also copy a proposal for their group and browse the eleven
earlier ideas in the archive. The [launch plan](../../docs/launch-2027.md) explains the
2027 campaign. The [brand kit](../../packages/brand-kit/README.md) supplies the artwork.
The generator writes delivery copies to `public/brand`.

## Source map

| Area                             | Responsibility                                |
| -------------------------------- | --------------------------------------------- |
| [src/pages](src/pages)           | Public routes and localized entry points.     |
| [src/components](src/components) | Page compositions.                            |
| [scripts](scripts)               | Brand and social asset generation.            |
| [tests](tests)                   | Browser verification; unit tests live in src. |

## Working on the site

Use the public Lumen components and keep Spanish and English routes aligned. When source artwork changes,
run `pnpm run generate:brand` from the repository root to rebuild the mascots, sticker packs and web assets.
Consult the current [repository guide](../../README.md) before
changing content, routes, metadata, or deployment. The internal app is retired.

## Workspace commands

Run from the repository root after its documented setup. Use the Node.js and pnpm versions
declared in the root [package.json](../../package.json).

| Task                            | Command                                 |
| ------------------------------- | --------------------------------------- |
| Start local development         | `pnpm --filter @the-cult/web run dev`   |
| Build or compile this workspace | `pnpm --filter @the-cult/web run build` |
| Lint the repository with Pawl   | `pnpm run lint`                         |
| Run workspace diagnostics       | `pnpm --filter @the-cult/web run check` |
| Run workspace tests             | `pnpm --filter @the-cult/web run test`  |

## Resources

[Project overview](../../README.md) · [License](../../LICENSE)

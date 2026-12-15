<h1 align="center">
  <a href="https://cult.santi020k.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-dark.svg">
      <img src="docs/assets/readme/hero-light.svg" alt="El Culto" width="1200">
    </picture>
  </a>
</h1>

<p align="center">
  <strong>Más parches. Más parceros.</strong><br>
  <em>More plans. More friends.</em>
</p>

<p align="center">
  <a href="https://cult.santi020k.com/"><strong>Español</strong></a> ·
  <a href="https://cult.santi020k.com/en/"><strong>English</strong></a> ·
  <a href="https://cult.santi020k.com/#stickers">Stickers</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="packages/brand-kit/README.md">Brand kit</a>
</p>

**El Culto** is a group of friends in Medellín trying to put a date on “we should catch up.”
Meet **El Dúo**, our mascots. **Lito, el Diablito**, asks «¿Y si salimos?»
**Fede, el Devoto**, asks which Saturday works.

This Turborepo workspace brings together our [bilingual Astro site](apps/web/README.md)
and the [artwork](packages/brand-kit/README.md) we use in our group chats.

## Find your group

Pick a line to open that group’s page in Spanish or English.

|                                                          Group                                                          | Español                                                         | English                                                                |
| :---------------------------------------------------------------------------------------------------------------------: | --------------------------------------------------------------- | ---------------------------------------------------------------------- |
|        <img src="packages/brand-kit/avatars/the-cult-tech.png" width="48" alt="Fede at his laptop"><br>**Tech**         | [¿Me probás esta app?](https://cult.santi020k.com/tech/)        | [Try my app for a sec?](https://cult.santi020k.com/en/tech/)           |
|  <img src="packages/brand-kit/avatars/the-cult-videojuegos.png" width="48" alt="Lito with a controller"><br>**Gaming**  | [Nos falta uno. ¿Entrás?](https://cult.santi020k.com/gaming/)   | [One spot left. You in?](https://cult.santi020k.com/en/gaming/)        |
| <img src="packages/brand-kit/avatars/the-cult-poker.png" width="48" alt="Lito showing three cards"><br>**Poker Night**  | [Esa cara te delata.](https://cult.santi020k.com/poker-night/)  | [That grin gave you away.](https://cult.santi020k.com/en/poker-night/) |
|     <img src="packages/brand-kit/avatars/the-cult-general.png" width="48" alt="Fede saving a seat"><br>**General**      | [¿Quién dijo empanadas?](https://cult.santi020k.com/general/)   | [Did someone say empanadas?](https://cult.santi020k.com/en/general/)   |
| <img src="packages/brand-kit/avatars/the-cult-rodadas-grupo.png" width="48" alt="Fede in a convertible"><br>**Rodadas** | [¿A qué pueblo nos vamos?](https://cult.santi020k.com/rodadas/) | [Which town is next?](https://cult.santi020k.com/en/rodadas/)          |
|       <img src="packages/brand-kit/avatars/the-cult-admin.png" width="48" alt="Fede and Lito"><br>**El Consejo**        | [¿Quién cuida la casa?](https://cult.santi020k.com/consejo/)    | [Who keeps things running?](https://cult.santi020k.com/en/consejo/)    |

New here? [Here’s how introductions work](https://cult.santi020k.com/en/#llegar).
Invitations stay private. El Consejo’s page explains what the admins do.

### Three ideas for 2027

Save a chair for a friend of a friend over coffee, show a five-minute demo, or pair
a first-time player with a regular. The [Spanish](https://cult.santi020k.com/eventos/)
and [English](https://cult.santi020k.com/en/events/) pages have a message you can copy
for each idea. You decide when to send it. The site saves no drafts and sends nothing.

These are proposals. We share confirmed dates in **Anuncios** and keep
[eleven earlier ideas](https://cult.santi020k.com/en/events/#archivo) in the archive.

### Take El Dúo with you

<p align="center">
  <img src="packages/brand-kit/stickers/cafe.webp" width="72" alt="Fede brings coffee">
  <img src="packages/brand-kit/stickers/gaming.webp" width="72" alt="Lito plays a game">
  <img src="packages/brand-kit/stickers/tech.webp" width="72" alt="Fede works on a laptop">
  <img src="packages/brand-kit/stickers/poker.webp" width="72" alt="Lito holds up three cards">
</p>

[Browse all 44 stickers](https://cult.santi020k.com/en/#stickers) or download a pack for
WhatsApp. Choose from **El Dúo**, **El Consejo** and **Memes del parche**.
You can also [see all eight poses](docs/assets/brand/identity.png) or
[watch Fede and Lito in motion](docs/assets/brand/el-culto.gif).

## Quick start

Use **Node.js 22.23.4+** and **pnpm 12.29.0**. Run these commands from the repository root.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [Spanish](http://127.0.0.1:4321/) or [English](http://127.0.0.1:4321/en/) locally.
Development needs no credentials. See [.env.example](.env.example) for optional settings.

### Where to make changes

| Task                                            | Start here                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Edit both languages, groups, events or metadata | [Content catalog](apps/web/src/content.ts)                                                                                                 |
| Work on Astro pages with Lumen components       | [Routes](apps/web/src/pages) · [Components](apps/web/src/components) · [Design tokens](apps/web/src/styles/global.css)                     |
| Update logos, mascots or stickers               | [Source artwork](packages/brand-kit/artwork.mjs) · [Brand guide](docs/brand-guidelines.md)                                                 |
| Write a welcome or plan a launch                | [Community voice](docs/community-communications.md) · [WhatsApp guide](packages/brand-kit/groups.md) · [2027 rollout](docs/launch-2027.md) |

Write community messages in Colombian Spanish first, then adapt them for English.
Keep **El Culto** in both languages. Check language switching, keyboard navigation,
visible focus and reduced motion on both versions of a page.

After editing the artwork, run `pnpm run generate:brand` to rebuild the kit, web assets
and social cards. The generator owns `apps/web/public/brand`. Keep the cards and their
manifest together. See [asset generation](docs/maintenance.md#asset-generation) for targeted commands.

### Check your work

Install [Quality and the Git hooks](docs/maintenance.md#quality-and-git-hooks) once per clone.
Install the browsers before running the full checks.

```bash
pnpm --filter @the-cult/web run test:e2e:install
pnpm run quality
```

| For a focused check          | Run from the root                                        |
| ---------------------------- | -------------------------------------------------------- |
| Formatting and lint          | `pnpm run lint` or `pnpm run format` to apply safe fixes |
| Spanish and English spelling | `pnpm run spellcheck`                                    |
| Types and Astro diagnostics  | `pnpm run check` and `pnpm run doctor`                   |
| Unit and browser tests       | `pnpm run test`                                          |
| Performance after a build    | `pnpm run lighthouse`                                    |

Quality runs [full verification](docs/maintenance.md#validation-scope) before a push.
That includes the dependency audit, build, social metadata, Chromium and mobile WebKit
tests, and a privacy scan of the source and built site.

## Production

[![CI](https://github.com/santi020k/el-culto/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/santi020k/el-culto/actions/workflows/ci.yml)
[![Deploy Web](https://github.com/santi020k/el-culto/actions/workflows/deploy-web.yml/badge.svg?branch=main)](https://github.com/santi020k/el-culto/actions/workflows/deploy-web.yml)

[santi020k/el-culto](https://github.com/santi020k/el-culto) publishes
[cult.santi020k.com](https://cult.santi020k.com/) through Cloudflare Pages.
The Pages project still uses `the-cult` and the workspace packages use `@the-cult/*`.

Website changes on `main` trigger [Deploy Web](.github/workflows/deploy-web.yml).
To redeploy after a documentation change, run that workflow manually on `main`.
It verifies the build and publishes the exact files that passed.
See [deployment checks and retries](docs/maintenance.md#quality-v2-rollout-and-deployment-retries),
[releases](https://github.com/santi020k/el-culto/releases) and the [changelog](CHANGELOG.md).

The public site has no member database. The retired login and dashboard return 404.
Keep invitations, conversations, member details, financial records and credentials
out of commits and screenshots. Review the [privacy checks](docs/maintenance.md#privacy-checks)
before publishing.

This project is [source-available](LICENSE). The license covers code and artwork.

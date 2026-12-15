# Contributing to DocDates

Contributions should preserve its central promise: reminders for UAE documents, calculated and stored entirely in the browser.

## Prerequisites

- [Bun](https://bun.sh/) 1.4.2
- Google Chrome, only when regenerating the Open Graph image

## Local setup

```bash
bun install
bun run dev
```

## Project layout

| Path | Purpose |
| --- | --- |
| `src/lib/types.ts` | Document types and the saved entry shape |
| `src/lib/documents.ts` | The twelve document cards: label, icon, colour, hint text |
| `src/lib/reminders.ts` | Reminder profiles, days left and next reminder date |
| `src/lib/export.ts` | `.ics` and `.csv` output |
| `src/lib/share.ts` | Share links: entries in the `#items=` fragment, with old `?items=` links still read |
| `src/lib/storage.ts` | Saved entries in `localStorage` (`docdates-items`) |
| `src/lib/*.test.ts` | Tests for the logic above |
| `src/components/docdates-tracker.tsx` | The card grid, the reminders list and the exports |
| `src/components/document-dialog.tsx` | The add and edit dialog |
| `src/components/ui` | Vendored shadcn/ui primitives, trimmed to what the app uses |
| `src/analytics.ts` | Umami loader (page visits only) |
| `src/theme.ts` | Light, dark and system theme handling |
| `docs/PRD.md` | The original Stage-1 product requirements |

## Project scripts

| Command | Purpose |
| --- | --- |
| `bun run build` | Type-check and create a production build |
| `bun run check` | Check formatting, lint rules, unused code, and dependencies |
| `bun run check:fix` | Apply safe Biome formatting and lint fixes |
| `bun run dev` | Start the Vite development server |
| `bun run test` | Run the test suite once |
| `bun run capture:og` | Recreate `public/og-image.png` (1200×630) from the running app |

## Favicons

`public/favicon.svg` is the source. The `.ico`, the PNG icons and `manifest.webmanifest` next to it are generated from it: do not edit them by hand. After changing the SVG, run this from the [`faviconka`](https://github.com/gruz0/faviconka) repo (a sibling of this one) and look at the result:

```bash
bun run faviconka <path to this repo>/public/favicon.svg --base '%BASE_URL%'
```

Without cloning it, the [browser version of Faviconka](https://gruz0.github.io/faviconka/?utm_source=docdates&utm_medium=contributing) does the same: drop in the SVG, download the files and unpack them into `public/`.

## Before submitting a change

```bash
bun run check
bun run test
bun run build
```

Add or update tests when reminder, export or share-link logic changes. Keep dependencies pinned to exact versions and commit `bun.lock` when dependency resolution changes.

Saved entries and old share links are user data: do not rename the `docdates-items` storage key or the `items` link parameter, and keep `src/lib/share.ts` reading links from earlier versions.

`bun run preview` serves the build with base `/`, so the built assets 404. Use `bunx vite preview --base /docdates/` to check a production build.

## Deployment

Pull requests targeting `master` run the quality checks in `.github/workflows/ci.yml`. Merges to `master` update the Release Please pull request. Merging it creates a version tag and GitHub release, then builds and deploys that exact release to GitHub Pages at `https://gruz0.github.io/docdates/`.

Release Please uses Conventional Commit prefixes: `fix:` is a patch, `feat:` a minor, and `!` or a `BREAKING CHANGE:` footer a major release.

This repository needs its own `RELEASE_PLEASE_TOKEN` secret (a token created in the owner's GitHub profile), so that release pull requests trigger CI. The workflow falls back to `GITHUB_TOKEN` without it. A manual run can rebuild and redeploy an existing `vMAJOR.MINOR.PATCH` tag.

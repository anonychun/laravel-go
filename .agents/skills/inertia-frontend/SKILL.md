---
name: inertia-frontend
description: Builds Inertia v3, Svelte 5, TypeScript, and Tailwind frontend pages and forms in a Laravel for Go application. Use when creating or editing files under resources/js/, resources/css/, resources/views/, or wiring Inertia responses and shared props.
---

# Inertia Frontend (Svelte 5 + TypeScript + Vite Plus + Bun)

Consult `<docs>/inertia.md` (via `.agents/skills/writing-laravel-go-apps/scripts/docs-path.sh`) for Laravel for Go's server-side Inertia integration (rendering, deferred/live props, flash data, error pages, SSR, and testing). For client-side Inertia v3 APIs (`@inertiajs/svelte`, `<Form>`, `useForm`, persistent layouts, manual visits, scroll management), you can also consult the official Inertia docs at https://inertiajs.com/docs/v3—just note that server-side examples there are written in Laravel PHP, so always check the installed `<docs>/inertia.md` for the Go API.

## Layout

- `resources/js/app.ts` — Inertia client entry point.
- `resources/js/pages/` — Page components matching `inertia.Render("Posts/Index", ...)` → `resources/js/pages/Posts/Index.svelte`.
- `resources/js/pages/Error.svelte` — Custom Inertia error page.
- `resources/views/app.html` — Root HTML template.
- `resources/css/app.css` — Tailwind CSS v4 entry point.
- `bootstrap/app.go` — `inertia.Middleware` configuration, shared props (`share`), and error page.

Put reusable components in `resources/js/components/`, layouts in `resources/js/layouts/`, and shared types in `resources/js/types/`. Keep types used by only one page in the page file.

Import local files through the subpath imports in `package.json`: `#js/*` maps to `resources/js/*` and `#css/*` maps to `resources/css/*`. Never use relative imports such as `./` or `../`. Write the full file extension, as in `#js/welcome/artwork.ts` or `#js/components/Button.svelte`, because TypeScript resolves `imports` patterns literally.

## Backend-to-Frontend Conventions

- Render pages from `web` routes using `inertia.Render("Resource/Page", inertia.Props{...})`. Inertia routes must run `inertia.Middleware` (registered on the `web` middleware group in `bootstrap/app.go`).
- Pass only the props the page needs—avoid exposing sensitive fields (mark secret model fields with `json:"-"`).
- Use the `Share` function on `inertia.Middleware` in `bootstrap/app.go` for shared props, such as an authenticated user summary or the app name.
- For a one-time message after a form submission, call `inertia.Flash` before returning the redirect. Read the message from `page.flash` (import `page` from `@inertiajs/svelte`) and check its type before rendering it, for example with `typeof toast === 'string'`.
- The starter's `props.status` comes from session flash, such as a notice set with `With` on an expired-page redirect. See `inertia.md#expired-pages` in the installed docs for that pattern.
- Return `web.Redirect(...)` or `web.RedirectRoute(...)` after `POST`/`PUT`/`PATCH`/`DELETE` handlers so Inertia follows the redirect cleanly. Validation errors automatically redirect back with errors attached to the form.

## Svelte 5, Inertia v3 & Tailwind v4 Conventions

- Write components in Svelte 5 runes mode with `<script lang="ts">`. Declare props with `let { ... }: Props = $props();` and type `Props` to match the Go `inertia.Props{...}` payload. Use `$state`, `$derived`, and `$effect` instead of Svelte 4 stores and `export let`.
- Use `{#snippet}` and `{@render}` for small local pieces of markup, and `{@attach}` for DOM behavior such as listeners and animation.
- Set page titles and metadata on the Go side (`head.Merge`, `WithHead`, `head.Config`), since `resources/js/app.ts` enables `serverHead: true`. Reserve `<svelte:head>` for client-only tags that the server does not emit, because `<svelte:head>` does not add `data-inertia` and duplicates server-rendered `<title>` tags during SSR.
- Always use Inertia's `<Link>` component (not `<a>` tags) for internal links so navigation stays client-side.
- Prefer Inertia's `<Form>` component from `@inertiajs/svelte` for form submissions (it handles CSRF, validation errors, `processing`, and resets cleanly). Use `useForm` only when you need programmatic control, and never submit raw `<form>` elements without Inertia.
- Always handle the initial `undefined` state with a loading or skeleton state when rendering deferred props.
- Configure Tailwind CSS v4 theme tokens in `resources/css/app.css` with `@import "tailwindcss";` and `@theme` (do not create a `tailwind.config.js`). Avoid deprecated v3 utilities (`bg-opacity-*` → `bg-blue-500/50`, `flex-shrink-*` → `shrink-*`, `flex-grow-*` → `grow-*`), prefer `gap-*` over margins for spacing between siblings, and match existing `dark:` variants if the app supports dark mode.
- If SSR is enabled, keep initial server and client renders identical—pass timestamps, locale, or random values from Go props, or initialize browser-only state inside `$effect` or an `{@attach}` function.
- If frontend changes aren't appearing or you hit a Vite manifest error, run `bun run build` (or ensure `bun run dev` is running).

## Verification Commands

```sh
bun install           # Install dependencies (Bun only, commit bun.lock)
bun run types:check   # svelte-check typecheck of .svelte and .ts files
bun run check         # vp check (Oxfmt, Oxlint, type checks), then svelte-check
bun run check:fix     # Format and apply lint fixes with vp check --fix
bun run build         # Production frontend build
bun run build:ssr     # Production client + SSR build
bun run ssr           # Run the SSR server (bootstrap/ssr/app.js) with Bun
```

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio site for tomross.dev. A single dark page: short bio, four highlighted projects, contact links. Built with Next.js 16 (App Router, static export), React 19, TypeScript, and Tailwind CSS v4. Deployed on Cloudflare Pages.

## Commands

```bash
bun dev              # Dev server with Turbopack
bun run build        # Production build
bun run lint         # ESLint check
bun run lint:fix     # Auto-fix lint issues
bun run typecheck    # TypeScript check (tsc --noEmit)
```

## Architecture

**Routing**: One page, `/`, plus `/animations` for reviewing the background machines. Nothing links to it, and it is `noindex`. Old routes (`/about`, `/contact`, `/portfolio`) redirect to it in `public/_redirects`.

**Projects**: The `PROJECTS` array in `src/app/page.tsx`. Each entry has a `preview` node and an optional `href`. With a mouse and at least 1000×560, the page is one screen with no scrolling, and hovering or focusing a project shows its preview beside the text. On phones and smaller windows, the projects are a list and tapping one expands it. `ProjectHover` marks the open project with `data-active`, and `globals.css` does the rest. Any element with `data-project="<id>"` opens that project, and on desktop the preview stays open while the pointer is on it. The desktop media query is repeated in both files. Without JavaScript, previews are all shown inline.

**Bio links**: Belisar, Vendr and BrightBook show a logo popover on hover or focus (`Company` in `page.tsx`). This is CSS only. BrightBook also opens its preview.

**Demos**: The textdrop.sh and Zenpad graphics are short loops of the product in use, a list of `STEPS` played by `useDemo`. They start over each time their project opens. Without JavaScript or with reduced motion they show one still step.

**Server vs Client**: Everything is a server component except `EmailLink`, `Machines`, `ProjectHover` and the two demos.

**Background**: `Machines` fills the empty space on desktop with machines from past technological revolutions, taking turns in order from a random start, one every five seconds. Each is an entry in `MACHINES` with its own GLSL distance function, ray-marched and dithered to dots. To change machines, `machineRenderer.ts` reads back the dots of both and moves each one from its old place to its new one, by a short, direct path in a soft wave. Both machines keep running through a change and fade into and out of those dots, so nothing stands still. They turn with the pointer, skip ahead on click, pause and hide while a project is open, and are a still image with reduced motion. Dots get bigger if frames are slow, and nothing is drawn without WebGL.

**Email Protection**: `page.tsx` scrambles the address at build time and `EmailLink` puts it back together after a click, so it is never readable in the served HTML or JavaScript. Only call `getEmailAddress` from server components.

**Images**: Preview and popover images load on the first mouse move, key press or tap (`data-images`, set by `ProjectHover`).

## Key Files

- `src/app/page.tsx` — Bio, project list, contact links
- `src/app/globals.css` — Layout, preview behavior, project graphic styles
- `src/components/ProjectGraphics.tsx` — One graphic per project: a caption and large title over UI rebuilt from that product's own styles and copy, then a short description and any awards
- `src/components/TextdropDemo.tsx`, `ZenpadDemo.tsx` — The two demos, built from `useDemo.ts` and `DemoParts.tsx`
- `src/components/ProjectHover.tsx` — Opens and closes previews on hover, focus and tap
- `src/components/Machines.tsx` — Timing and pointer handling for the machines beside the text
- `src/components/machinePlayer.ts` — Runs a machine and plays the change to the next, for both pages
- `src/components/MachineBench.tsx` — The `/animations` page
- `src/components/machines.glsl.ts` — The machines and their shaders
- `src/components/machineRenderer.ts` — WebGL drawing and the flight between machines
- `src/components/EmailLink.tsx` — Click-to-reveal email
- `public/logos/` — Company and award logos
- `public/projects/` — Project preview images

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

**Routing**: One page, `/`. Old routes (`/about`, `/contact`, `/portfolio`) redirect to it in `public/_redirects`.

**Projects**: The `PROJECTS` array in `src/app/page.tsx`. Each entry has a `preview` node and an optional `href`. With a mouse and at least 1000×560, the page is one screen with no scrolling, and hovering or focusing a project shows its preview beside the text. On phones and smaller windows, the projects are a list and tapping one expands it. `ProjectHover` marks the open project with `data-active`, and `globals.css` does the rest. Any element with `data-project="<id>"` opens that project, and on desktop the preview stays open while the pointer is on it. The desktop media query is repeated in both files. Without JavaScript, previews are all shown inline.

**Bio links**: Belisar and Vendr show a logo popover on hover or focus (`Company` in `page.tsx`). This is CSS only. The BrightBook link opens the BrightBook preview.

**Server vs Client**: Everything is a server component except `EmailLink`, `Machines` and `ProjectHover`.

**Background**: `Machines` fills the empty space on desktop with a steam engine, a light bulb and a microprocessor, taking turns. They are ray-marched in one WebGL shader (`machines.glsl.ts`) and dithered to dots. They turn with the pointer, skip ahead on click, pause and hide while a project is open, and are a still image with reduced motion. Dots get bigger if frames are slow, and nothing is drawn without WebGL.

**Email Protection**: `EmailLink` renders the address only after a click, so it is never in the served HTML.

## Key Files

- `src/app/page.tsx` — Bio, project list, contact links
- `src/app/globals.css` — Layout, preview behavior, project graphic styles
- `src/components/ProjectGraphics.tsx` — One graphic per project: a caption and large title over UI rebuilt from that product's own styles and copy, then a short description and any awards
- `src/components/ProjectHover.tsx` — Opens and closes previews on hover, focus and tap
- `src/components/Machines.tsx`, `machines.glsl.ts` — Animated machines beside the text
- `src/components/EmailLink.tsx` — Click-to-reveal email
- `public/logos/` — Company and award logos
- `public/projects/` — Project preview images

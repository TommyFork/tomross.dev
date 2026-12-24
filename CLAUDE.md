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

**Projects**: The `PROJECTS` array in `src/app/page.tsx`. Each entry has a `preview` node and an optional `href`. With a mouse on wide screens, hovering or focusing a project shows its preview beside the text; elsewhere previews sit inline under each project. This is CSS only (`globals.css`).

**Bio links**: Belisar and Vendr show a logo popover on hover or focus (`Company` in `page.tsx`). The BrightBook link shows the BrightBook preview. Both are CSS only.

**Server vs Client**: Everything is a server component except `EmailLink`.

**Email Protection**: `EmailLink` renders the address only after a click, so it is never in the served HTML.

## Key Files

- `src/app/page.tsx` — Bio, project list, contact links
- `src/app/globals.css` — Layout, preview behavior, project graphic styles
- `src/components/ProjectGraphics.tsx` — One graphic per project: a caption and large title over UI rebuilt from that product's own styles and copy, then a short description and any awards
- `src/components/EmailLink.tsx` — Click-to-reveal email
- `public/logos/` — Company and award logos
- `public/projects/` — Project preview images

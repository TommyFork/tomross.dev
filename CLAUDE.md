# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio site for tomross.dev. Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, and Framer Motion. Deployed on Vercel.

## Commands

```bash
bun dev              # Dev server with Turbopack
bun run build        # Production build
bun run lint         # ESLint check
bun run lint:fix     # Auto-fix lint issues
bun run typecheck    # TypeScript check (tsc --noEmit)
```

## Architecture

**Routing**: Next.js App Router in `src/app/`. One page: `/`. Contact is a modal (`#contact` hash / `?contact=modal` query), redirected from the old `/contact` route. `/about` and `/portfolio` permanently redirect to `/` (`public/_redirects`).

**Server vs Client**: Components are server components by default. Interactive components use `"use client"` directive, notably ContactModal and the Providers wrapper.

**State Management**: React Context API via `ContactModalContext` for global contact modal state (open/close, anchor tracking, focus management, body scroll lock). No external state libraries.

**Styling**: Dark only. Tailwind CSS v4 with color tokens (`background`, `foreground`, `muted`, `faint`), Newsreader as the serif, Archivo (wide) for the name and ring text, and the fade-in/link styles defined in `globals.css`. The `dark` class is fixed on `<html>`. Path alias `@/*` maps to `src/*`.

**Content**: The bio is written directly in `src/components/Letter.tsx`. No database or CMS.

**Home page**: A canvas black hole (`BlackHole.tsx`) whose accretion disk is a particle system (`orbitCanvas.ts`), over the real stars above Boston (`StarField.tsx`, data in `src/lib/bright-stars.ts`). The ring text shows Boston's coordinates and live time.

**Animations**: Framer Motion for component transitions, Web Animations API for modal morphing, IntersectionObserver for scroll-triggered reveals. Respects `prefers-reduced-motion`.

**Email Protection**: ContactModal uses XOR cipher encoding with a mask sequence to prevent scraping. Includes bot detection (checks `navigator.webdriver` and suspicious user agents).

## Key Files

- `src/app/layout.tsx`: Root layout with fonts, metadata, and Providers
- `src/app/providers.tsx` — Client wrapper providing ContactModalProvider
- `src/components/ContactModal.tsx` — Portal-based modal with animation anchoring
- `src/components/ContactModalContext.tsx` — Context + custom hook `useContactModal()`
- `src/components/Home.tsx`: The page layout: star field, black hole, and bio

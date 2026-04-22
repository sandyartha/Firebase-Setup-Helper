# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + wouter

## Artifacts

- **tracker** (previewPath `/`) — Link tracking web app
  - `/` — Home page: generate tracking links + link to admin panel
  - `/admin` — Admin panel: create tracking sessions, password shown once (stored as bcrypt hash)
  - `/t/:id` — Target page: decoy "security check" page that collects visitor data, then redirects to game
  - `/t/:id/game` — Game page: 5 random questions from pool of 100 + manual lat/lng input
  - `/view/:id` — Results page: view tracking data (blurred, password-protected, max 5 attempts)

## Database Schema

- `tracking` — tracking sessions (id, nomor_target, password, status_link, status_lokasi, hit_count, created_at)
- `logs` — visitor data collected (tracking_id, ip_address, user_agent, latitude, longitude, waktu_klik)
- `password_attempts` — rate limiting for unlock attempts (tracking_id, attempt_count)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## API Endpoints

- `POST /api/tracking` — create new tracking session
- `GET /api/tracking/:id` — get public tracking info
- `POST /api/tracking/:id/collect` — collect visitor data (IP, userAgent)
- `POST /api/tracking/:id/location` — update geolocation status
- `POST /api/tracking/:id/unlock` — validate password, return full data (max 5 attempts)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

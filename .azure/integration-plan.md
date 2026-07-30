# Integration Plan

## Backend

| Field | Value |
|-------|-------|
| Folder | `services/scrapbook-api` |
| Run command | `func start` |
| Build command | `npm run build` |
| Port | 7071 |
| Health endpoint | `GET /api/health` |

## Frontend

| Field | Value |
|-------|-------|
| Folder | `services/scrapbook-web` |
| Build command | `npm run build` |
| Dev command | `npm run dev` |
| API seam file | `src/api/index.ts` — repoint from `mockClient` to live client |

### Mock files to delete

- `src/api/mockClient.ts`
- `src/api/previewState.tsx` (dev-only state switcher)

## API Routes

| # | Method | Path |
|---|--------|------|
| 1 | GET | `/api/health` |
| 2 | POST | `/api/auth/register` |
| 3 | GET | `/api/users/me` |
| 4 | POST | `/api/couples/invite` |
| 5 | POST | `/api/couples/accept` |
| 6 | GET | `/api/couples/me` |
| 7 | POST | `/api/photos/upload` |
| 8 | GET | `/api/photos` |
| 9 | DELETE | `/api/photos/:id` |
| 10 | POST | `/api/pages` |
| 11 | GET | `/api/pages` |
| 12 | GET | `/api/pages/:id` |
| 13 | PUT | `/api/pages/:id` |
| 14 | DELETE | `/api/pages/:id` |
| 15 | POST | `/api/pages/:id/stickers` |
| 16 | DELETE | `/api/stickers/:id` |
| 17 | GET | `/api/timeline` |

## Database

| Field | Value |
|-------|-------|
| Type | PostgreSQL |
| Migration tool | pg-migrate or raw SQL |
| Migration directory | `services/scrapbook-api/migrations/` |
| Connection env var | `DATABASE_URL` |
| Default (local) | `postgresql://localdev:localdevpassword@localhost:5432/scrapbookdb` |

**NO seed data is to be created.**

### Table mapping

| Table | Entity |
|-------|--------|
| `users` | User |
| `couples` | Couple |
| `couple_invites` | CoupleInvite |
| `photos` | Photo |
| `scrapbook_pages` | ScrapbookPage |
| `stickers` | Sticker |

## Shared Types

| Field | Value |
|-------|-------|
| Package | `@app/shared` |
| Location | `services/shared` |
| Import alias | `@app/shared` |

## Services

| Service | Classification | Env Vars |
|---------|---------------|----------|
| PostgreSQL (Database) | Essential | `DATABASE_URL` |
| Azure Blob Storage | Essential | `STORAGE_CONNECTION_STRING` |
| Microsoft Entra External ID (Auth) | Essential | `ENTRA_CLIENT_ID`, `ENTRA_TENANT_ID` |

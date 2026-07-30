# Project Plan

**Status**: Integrating
**Created**: 2026-07-29
**Mode**: NEW

---

## 1. Project Overview

**Goal**: A couples photo scrapbook app where paired users upload photos, decorate them with stickers/emojis, and view them in a scrapbook-style page layout. Includes authentication, photo storage, couple pairing, and full test coverage. The project is designed so that every module is independently testable.

**App Type**: SPA + API

**Mode**: NEW

**Deployment Plan**: No deployment plan found

---

## 2. Scrapbook API — Backend

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Runtime** | Node |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |
| **Orchestration** | docker-compose |

---

## 3. Scrapbook Web App — Frontend

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Framework** | React + Vite |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |

---

## 4. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|------------|---------------------|----------------------|----------------|
| Blob Storage | Store uploaded photos and sticker assets | STORAGE_CONNECTION_STRING | UseDevelopmentStorage=true | Essential |
| PostgreSQL | User accounts, couples, photo metadata, sticker placements, scrapbook pages | DATABASE_URL | postgresql://localdev:localdevpassword@localhost:5432/scrapbookdb | Essential |
| Microsoft Entra External ID | Customer-facing sign-up/sign-in with social logins | ENTRA_CLIENT_ID, ENTRA_TENANT_ID | _(configured per environment)_ | Essential |

---

## 5. Prerequisites

### Run

| Tool | Service(s) | Installed | Version | Install |
|------|-----------|-----------|---------|---------|
| Node.js | * | ✅ | v24.14.1 | https://nodejs.org/ |
| npm | * | ✅ | 11.11.0 | https://www.npmjs.com/ |
| Azure Functions Core Tools | scrapbook-api | ✅ | 4.12.1 | https://learn.microsoft.com/azure/azure-functions/functions-run-local |

### Debug

| Tool | Service(s) | Installed | Version | Install |
|------|-----------|-----------|---------|---------|
| Docker | scrapbook-api | ✅ | 29.4.3 | https://docs.docker.com/get-docker/ |
| Docker Compose | scrapbook-api | ✅ | v5.1.3 | https://docs.docker.com/compose/install/ |
| Chrome | scrapbook-web | ✅ | — | https://www.google.com/chrome/ |
| ms-azuretools.vscode-azurefunctions | scrapbook-api | ✅ | 1.22.0 | https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-azurefunctions |

---

## 6. Design System & UI

**Component Library**: Fluent UI v9
**Style Direction**: Warm, inviting interface with soft rounded corners and generous elevation, emphasizing photo content with ample white space and a romantic color palette.
**Typography**: Inter, system-ui

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#E74C6F` | Rose-pink — primary buttons, active nav links, upload CTAs |
| `accent`  | `#F5A623` | Warm gold — sticker highlights, pairing badges, secondary accents |
| `surface` | `#FEFCFA` | Warm off-white page and card backgrounds |
| `text`    | `#2D2A26` | Near-black warm body text |
| `muted`   | `#8C8580` | Warm gray captions, timestamps, secondary labels |
| `border`  | `#EDE8E4` | Warm light gray dividers, card and input borders |

### Pages

| Page | Route | Purpose | Layout |
|------|-------|---------|--------|
| Scrapbook | `/` | Main scrapbook view showing the couple's photo pages in a grid | `header, nav, hero, grid` |
| Upload | `/upload` | Photo upload with drag-and-drop zone and file picker | `header, nav, main, form` |
| Timeline | `/timeline` | Shared chronological photo feed between coupled users | `header, nav, card-list` |
| Settings | `/settings` | Account management and couple pairing/invite flow | `header, nav, main, form` |

### Sample Content

```
Scrapbook — scrapbook pages:
| Page Title         | Photos | Created     | Status    |
| Our First Date     | 8      | Jun 12 2026 | Complete  |
| Summer Vacation    | 12     | Jul 3 2026  | Decorated |
| Anniversary Dinner | 4      | Jul 20 2026 | Draft     |
| Weekend Hike       | 6      | Jul 27 2026 | Draft     |

Upload — recent uploads:
| Filename           | Size  | Uploaded     | Status   |
| sunset-beach.jpg   | 3.2MB | Jul 28 2026  | Ready    |
| park-selfie.png    | 1.8MB | Jul 27 2026  | Ready    |
| dinner-candles.jpg | 2.4MB | Jul 25 2026  | Ready    |

Timeline — photo feed entries:
| Photo              | Caption                    | By    | Date        |
| sunset-beach.jpg   | Golden hour at the beach   | Alex  | Jul 28 2026 |
| park-selfie.png    | Morning walk in the park   | Jamie | Jul 27 2026 |
| dinner-candles.jpg | Our candlelit anniversary  | Alex  | Jul 25 2026 |
| coffee-shop.jpg    | Where we first met ☕      | Jamie | Jul 22 2026 |

Settings — fields: Display Name: Alex · Partner Email: jamie@example.com · Invite Status: Paired · Theme: Light
```

---

## 7. Project Structure

```
CoRDeployDemo/
├── .azure/
│   └── project-plan.md
├── .env.example
├── .gitignore
├── package.json                        ← Root workspace config
├── services/
│   ├── scrapbook-api/                  ← Azure Functions project
│   │   ├── host.json
│   │   ├── local.settings.json
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── src/
│   │   │   ├── functions/              ← One handler per file
│   │   │   ├── services/              ← Service abstraction layer
│   │   │   │   ├── interfaces/        ← Service contracts
│   │   │   │   ├── config.ts          ← Config loader + validation
│   │   │   │   └── registry.ts        ← Service factory / DI
│   │   │   ├── errors/                ← Error types and middleware
│   │   │   └── middleware/
│   │   ├── tests/
│   │   │   ├── fixtures/
│   │   │   ├── mocks/
│   │   │   ├── services/
│   │   │   ├── functions/
│   │   │   └── validation/
│   │   └── seeds/
│   ├── scrapbook-web/                  ← React + Vite frontend
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── api/client.ts           ← Typed API client
│   │       ├── components/
│   │       ├── pages/
│   │       └── hooks/
│   └── shared/                         ← Shared types and schemas
│       ├── package.json
│       ├── types/
│       │   ├── entities.ts             ← Entity types (User, Couple, Photo, Sticker, ScrapbookPage)
│       │   └── api.ts                  ← Response contracts + ErrorCode
│       └── schemas/
│           └── validation.ts           ← Zod schemas + inferred request types
```

---

## 8. Route Definitions

| # | Method | Path | Description | Request Body | Response Body | Auth | Status Codes |
|---|--------|------|-------------|-------------|--------------|------|-------------|
| 1 | GET | `/api/health` | Health check | — | `{ status, services }` | None | 200, 503 |
| 2 | POST | `/api/auth/register` | Register new user | `{ email, displayName }` | `{ user }` | None | 201, 409, 422 |
| 3 | GET | `/api/users/me` | Get current user profile | — | `{ user, couple }` | Bearer | 200, 401 |
| 4 | POST | `/api/couples/invite` | Send couple pairing invite | `{ partnerEmail }` | `{ invite }` | Bearer | 201, 409, 422 |
| 5 | POST | `/api/couples/accept` | Accept pairing invite | `{ inviteCode }` | `{ couple }` | Bearer | 200, 404, 409 |
| 6 | GET | `/api/couples/me` | Get current couple info | — | `{ couple, partner }` | Bearer | 200, 401, 404 |
| 7 | POST | `/api/photos/upload` | Upload a photo to Blob Storage | `multipart/form-data { file, caption? }` | `{ photo }` | Bearer | 201, 413, 422 |
| 8 | GET | `/api/photos` | List couple's photos | — | `{ photos[] }` | Bearer | 200, 401 |
| 9 | DELETE | `/api/photos/:id` | Delete a photo | — | `{ success }` | Bearer | 200, 403, 404 |
| 10 | POST | `/api/pages` | Create a scrapbook page | `{ title }` | `{ page }` | Bearer | 201, 422 |
| 11 | GET | `/api/pages` | List couple's scrapbook pages | — | `{ pages[] }` | Bearer | 200, 401 |
| 12 | GET | `/api/pages/:id` | Get scrapbook page with photos and stickers | — | `{ page, photos[], stickers[] }` | Bearer | 200, 403, 404 |
| 13 | PUT | `/api/pages/:id` | Update scrapbook page (title, layout) | `{ title?, layout? }` | `{ page }` | Bearer | 200, 403, 404, 422 |
| 14 | DELETE | `/api/pages/:id` | Delete a scrapbook page | — | `{ success }` | Bearer | 200, 403, 404 |
| 15 | POST | `/api/pages/:id/stickers` | Place sticker/emoji on a page | `{ photoId, emoji, x, y, scale, rotation }` | `{ sticker }` | Bearer | 201, 403, 422 |
| 16 | DELETE | `/api/stickers/:id` | Remove a sticker placement | — | `{ success }` | Bearer | 200, 403, 404 |
| 17 | GET | `/api/timeline` | Get couple's chronological photo feed | — | `{ entries[] }` | Bearer | 200, 401 |

---

## 9. Next Steps

1. Run **azure-project-scaffold** to execute this plan
2. Run **azure-project-integrate** to wire the frontend to live data, smoke-test the backend, and create the migrations
3. Run **azure-debug-plan** → **azure-debug-generate** for Docker emulators and VS Code debugging
4. Run **azure-prepare** → **azure-deploy** when ready to deploy

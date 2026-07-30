# Azure Debug Plan

> This plan is the source of truth for generating the
> VS Code debug setup in this workspace.
>
> **Status:** Implemented
> **Execution Mode:** Guided
> **Created:** 2026-07-30T12:00:00Z
> **Last Updated:** 2026-07-30T13:30:00Z

---

## Prerequisites

| Tool / Extension | Category | Service(s) | Installed | Version | Install |
|------------------|----------|------------|-----------|---------|---------|
| Node.js | Runtime | * | ✅ | 24.14.1 | https://nodejs.org/ |
| npm | Package manager | * | ✅ | 11.11.0 | https://www.npmjs.com/ |
| Azure Functions Core Tools | Runtime | scrapbook-api | ✅ | 4.12.1 | https://learn.microsoft.com/azure/azure-functions/functions-run-local |
| Docker | Container runtime | scrapbook-api | ✅ | 29.4.3 | https://docs.docker.com/get-docker/ |
| Docker Compose | Orchestrator | scrapbook-api | ✅ | 5.1.3 | https://docs.docker.com/compose/install/ |
| Chrome | Browser | scrapbook-web | ✅ | — | https://www.google.com/chrome/ |
| `ms-azuretools.vscode-azurefunctions` | VS Code extension | scrapbook-api | ✅ | 1.22.0 | https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-azurefunctions |

---

## Debug Configurations

Each checked row below produces a VS Code debug configuration in the `.vscode/launch.json`.

| Generate | Debug Config Name | Service Label | Service Root | Project Type | Runtime | Version | Azure Dependencies |
|----------|-------------------|---------------|--------------|--------------|---------|---------|-----|
| [x] | Scrapbook API (debug) | Scrapbook API | ./services/scrapbook-api | functions | node-ts | 20.x | Azure Storage, PostgreSQL |
| [x] | Scrapbook Web (debug) | Scrapbook Web | ./services/scrapbook-web | frontend-spa | node-ts | 20.x | — |
| [x] | Debug All Services | Debug All Services | | *Compound Config* | | | |

<details>
<summary>ℹ️ Project Type Descriptions</summary>

| Project Type | Description |
|-------------|-------------|
| functions | Azure Functions — serverless compute with triggers and bindings |
| frontend-spa | Single-page application served by a dev server (Vite, Next.js, Angular, etc.) |

</details>

> ℹ️ **Proxy detected:** Scrapbook Web proxies `/api` requests to Scrapbook API (`http://localhost:7071`) via `vite.config.ts`. The compound config should start the API before the frontend.

---

## Orchestrator

| Orchestrator | Description |
|-------------|-------------|
| Docker Compose | Uses Docker Compose to orchestrate emulators and dependent services during local development |

---

## Emulators

| Dependent Service | Emulator | Purpose |
|-------------------|----------|---------|
| Azure Storage | Azurite Container | Blob storage for photo uploads (used by the API via `@azure/storage-blob`) |
| PostgreSQL | PostgreSQL Container | Relational database for users, couples, invites, photos, pages, and stickers |

---

## Architecture Diagram

During debugging, the Scrapbook API (Azure Functions) connects to Azurite for blob storage and a PostgreSQL container for data persistence, while the Scrapbook Web (Vite SPA) proxies API calls to the local Functions host.

```mermaid
graph LR
    Web[Scrapbook Web<br/>Vite dev server :5173] -->|/api proxy| API[Scrapbook API<br/>Functions host :7071]
    API --> Azurite[Azurite Container<br/>:10000/:10001/:10002]
    API --> Postgres[PostgreSQL Container<br/>:5432]
```

---

## Migrations

When selected, the generation phase creates automated VS Code tasks that run migration scripts on launch — so emulator databases are automatically provisioned with the correct schema and seed data before the app starts debugging. No manual migration steps needed.

| Generate | Service | Migration Tool |
|----------|---------|---------------|
| [x] | Scrapbook API | Raw SQL (`node migrations/migrate.mjs`) |

---

## Debug Configuration Checklist

✅ Scrapbook API (debug) — Ready signal: "Worker process started and initialized" + "Host lock lease acquired"; HTTP 200 on `GET /api/health`; Debugger listening on port 9229; sourceMap: true confirmed
✅ Scrapbook Web (debug) — Ready signal: "VITE v5.4.21 ready" + "Local: http://localhost:5173/"; HTTP 200 on `GET /`
✅ Debug All Services — Compound: all member configs passed

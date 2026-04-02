# ANTORA SHOULD-COST OS

ANTORA SHOULD-COST OS is a production-ready full-stack demo for industrial product teams that need to estimate should-cost, compare it to quote and target cost, track savings opportunities, and run AI-assisted review on stale, duplicate, or conflicting work.

It is built as a single Render-deployable service:

- React + Vite + TypeScript frontend
- Express + TypeScript REST API backend
- Tailwind CSS + shadcn-style UI primitives
- Framer Motion, Recharts, React Hook Form, Zod, TanStack Query, Zustand
- Seeded in-memory demo data with clean service/controller separation

## Product Overview

The app is designed around industrial thermal-energy-storage cost workflows:

- Executive Dashboard: KPI cards, cost trend, savings pipeline, review-now queue
- Should-Cost Builder: versioned should-cost modeling with line-item cost drivers
- Cost Opportunity Tracker: searchable opportunity table with status updates and detail drawer
- AI Review Center: duplicate detection, stale assumption scan, conflict detection, and priority ranking
- Scenario Lab: live what-if sliders with side-by-side scenario comparison
- Activity Feed: audit trail of model changes, approvals, scenarios, and review actions
- Settings: theme and review behavior controls

Seeded subassemblies include:

- Thermal Module Enclosure
- Insulation Package
- Heat Exchange Element
- Power Electronics Housing
- Sensor Harness
- Mounting Frame
- High-Temperature Materials Package

## Tech Stack

### Frontend

- React 19
- Vite 8
- TypeScript
- Tailwind CSS 4
- Radix UI primitives with shadcn-style wrappers
- Framer Motion
- Recharts
- React Hook Form + Zod
- TanStack Query
- Zustand

### Backend

- Node.js 20+
- Express 5
- TypeScript
- REST API
- Zod request validation
- In-memory seeded store with modular services

## Project Structure

```text
Antora_Project-Should_Cost/
├── public/                 # static assets and brand mark
├── shared/                 # shared domain types and zod schemas
├── server/
│   ├── controllers/        # REST controllers
│   ├── data/               # seeded store and data bootstrap
│   ├── routes/             # API routing
│   ├── services/           # business logic
│   └── utils/              # cost engine + AI heuristics
├── src/
│   ├── components/         # app shell, pages, shared components, ui primitives
│   ├── lib/                # API client, formatting, local scenario math
│   ├── pages/              # route surfaces
│   ├── store/              # UI state
│   └── types/              # frontend response shapes
├── render.yaml
└── .env.example
```

## Local Setup

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

### Install

```bash
npm install
```

### Run in development

```bash
npm run dev
```

This starts:

- Vite frontend on `http://localhost:5173`
- Express API on `http://localhost:8787`

The Vite dev server proxies `/api/*` to the backend automatically.

### Production build

```bash
npm run build
```

### Start the production server locally

```bash
npm run start
```

This serves:

- the built frontend from `dist/client`
- the REST API from the same Express service

## Environment Variables

See `.env.example`.

```env
PORT=8787
NODE_ENV=production
VITE_APP_NAME=ANTORA SHOULD-COST OS
VITE_API_BASE_URL=
```

Notes:

- Leave `VITE_API_BASE_URL` empty for same-origin deployment.
- Render will inject `PORT` automatically when deployed.

## Render Deployment

This repository is ready for a single web service deployment on Render.

### Option 1: Use `render.yaml`

Render can detect the included `render.yaml`:

- Build command: `npm install && npm run build`
- Start command: `npm run start`
- Node version: `20`

### Option 2: Manual Render setup

Create one `Web Service` with:

- Runtime: `Node`
- Build Command: `npm install && npm run build`
- Start Command: `npm run start`

Recommended environment variables:

- `NODE_ENV=production`
- `PORT` managed by Render

## REST API

Implemented endpoints:

- `GET /api/dashboard`
- `GET /api/should-cost-models`
- `POST /api/should-cost-models`
- `GET /api/should-cost-models/:id`
- `PATCH /api/should-cost-models/:id`
- `GET /api/opportunities`
- `POST /api/opportunities`
- `PATCH /api/opportunities/:id`
- `GET /api/review-flags`
- `PATCH /api/review-flags/:id`
- `GET /api/scenarios`
- `POST /api/scenarios`
- `GET /api/activity`
- `GET /api/health`

## Should-Cost Logic

The should-cost engine computes a per-unit stack from seeded industrial assumptions:

- raw material cost
- yield loss / scrap reserve
- labor
- overhead burden
- packaging
- logistics
- tooling amortization
- quality / complexity reserve

Each model stores:

- structured model inputs
- derived should-cost
- assumption list with ownership, source, confidence, and last-updated date
- sensitivity impacts
- version history

## AI Review Logic

The app works without any external LLM dependency. AI behavior is implemented through deterministic heuristics in `server/utils/review-engine.ts`.

Implemented behaviors:

- Duplicate detection
  - token similarity across name, description, tags
  - boosted when items point to the same subassembly
- Stale assumption detection
  - flags models when assumptions cross the stale threshold
- Conflict detection
  - detects open opportunities proposing incompatible changes to the same field on the same subassembly
- Priority scoring
  - combines savings value, confidence, urgency, age, and status
- Missing-data detection
  - flags weak evidence or low-confidence models
- Follow-up action generation
  - review flags can create new opportunity tasks or be marked resolved

## Sample Data Model

The seeded store includes realistic demo records for:

- `User`
- `Subassembly`
- `ShouldCostModel`
- `Assumption`
- `CostOpportunity`
- `ReviewFlag`
- `Scenario`
- `AuditEvent`
- `Comment`

The language and values are tuned to industrial hardware and sourcing workflows rather than generic SaaS placeholders.

## Verification

Verified during build-out:

- `npm run lint`
- `npm run typecheck`
- `npm run build`
- elevated localhost smoke test against the built app:
  - `GET /` returned `200`
  - `GET /api/dashboard` returned `200`

## Notes

- The backend store is in-memory by design for demo mode.
- The code is structured so a persistent database can be added behind the service layer later.
- Client routes are lazy-loaded to keep the production bundle split by surface area.

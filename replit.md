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

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### AI-Driven Cooperative V2V ADAS Dashboard (`artifacts/v2v-adas`)

A frontend-only React + Vite dashboard simulating an AI-Driven Cooperative V2V (Vehicle-to-Vehicle) ADAS system using LoRa Mesh Network for Real-Time Collision Prevention.

**Key Features:**
- Real-time LoRa mesh network visualization with animated SVG map
- 8 simulated vehicles with live telemetry (speed, TTC, risk score, behavior)
- 5 AI modules simulated: LSTM Collision Predictor, Dynamic Risk Scoring, Chain-Reaction Prevention, Driver Behavior Classifier, Isolation Forest Anomaly Detection
- Emergency alert feed with propagation across mesh nodes
- Analytics charts (risk trends, speed/TTC, behavior distribution)
- Light/dark mode

**Pages:**
- `/` — Mission Control Dashboard
- `/mesh` — LoRa Mesh Network map (interactive SVG)
- `/vehicles` — Vehicle Telemetry table with sorting
- `/alerts` — Emergency Alert Feed with filtering
- `/anomaly` — Anomaly Detection (Isolation Forest)
- `/analytics` — Charts and AI model metrics

**Tech Stack:** React, Vite, TypeScript, Tailwind CSS, Recharts, Framer Motion, Wouter, Shadcn UI

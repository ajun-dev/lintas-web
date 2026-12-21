# Lintas Web — Desktop & Responsive Indonesian Urban Rail Transit Planner

**Lintas Web** is a production-grade, frontend-only **React 19 + TypeScript Strict** responsive web application for Indonesian urban rail commuters (**MRT Jakarta**, **KRL Commuter Line**, **LRT Jabodebek**, and **Kereta Cepat Whoosh**), designed end-to-end from Figma Desktop Design System (`1440×900`) to clean modular code.

## Live Links & Design-to-Code Artifacts

- **Live Web App (Vercel):** https://lintas-web.vercel.app/
- **Figma Interactive Web Prototype:** [Lintas Web Prototype (1440×900)](https://www.figma.com/proto/nM7kjR37n9RhfKussAxTkc/Lintas-Web-Desktop-Transit?node-id=3-7&starting-point-node-id=3-7&scaling=scale-down-width&content-scaling=fixed)
- **Figma Web Design File & System (81 Variables, 7 Component Sets):** [Lintas Web Figma File](https://www.figma.com/design/nM7kjR37n9RhfKussAxTkc/Lintas-Web-Desktop-Transit?node-id=1-2)

## Key Capabilities

1. **Interactive Swiss Transit Network SVG Map & Dijkstra Multi-Modal Router**
   - 19 interconnected stations and interchanges across MRT, KRL, LRT, and Whoosh loaded from `/api/v1/transit-network.json` (governed by OpenAPI 3.1.0 + Zod validation + offline fallback).
   - Clickable & keyboard-accessible SVG stations to pick Origin/Destination directly on the schematic map.
   - Pure deterministic Dijkstra solver comparing **Tercepat (Fastest)** vs **Termurah (Cheapest)** with transfer walking penalties, exact integer `IDR` fares (ISO 4217), and bidirectional URL query synchronization (`?asal=...&tujuan=...&mode=tercepat|termurah`).
2. **Station Departure Board & 6-Car Occupancy Visualizer**
   - Tabular WIB countdowns (`tabular-nums`) and an accessible 6-car train occupancy diagram combining bar fills, color contrast (WCAG 2.2 AA), and explicit Indonesian labels (_Lancar_, _Sedang_, _Padat_) with recommended boarding cars.
3. **Simulated Kartu Lintas Wallet & Local Vector SVG QR Tap-In Pass**
   - Simulated ticket checkout deducting from `localStorage`-persisted balance (`Rp150.000` initial demo balance), instant Top-Up modal (`Rp25.000`–`Rp200.000`), printable deterministic local **Vector SVG QR Code** (`#LN-2026-XXXX`, zero external QR APIs), and trip history table.
4. **4-Network Operational Status & Commuter Favorites**
   - Operational status board for MRT, KRL, LRT, and Whoosh plus bookmarkable favorite commuter routes and departure reminder toggles.

## Architecture & Engineering Standards

- **Layered Clean Architecture (SOLID):**
  - `src/domain/transit/` — Pure Dijkstra graph solver, integer IDR fare engine, 6-car occupancy engine, entities & repository ports.
  - `src/infrastructure/` — Abortable HTTP transit graph client (RFC 9457 Problem Details + offline fallback), Zod validation schemas, `localStorage` & in-memory wallet repositories, local SVG QR matrix adapter, URL query sync.
  - `src/application/` — Custom React hooks with Dependency Injection (`useTransitNetwork`, `useRoutePlanner`, `useTransitWallet`).
  - `src/presentation/` — WCAG 2.2 AA primitives, accessible SVG map, views, and React Error Boundary.
- **API Contract:** [docs/openapi/transit-network.openapi.yaml](./docs/openapi/transit-network.openapi.yaml)
- **Security (OWASP):** Zero `dangerouslySetInnerHTML`/`innerHTML`/`eval`, strict CSP in `index.html`, OWASP response headers in `vercel.json`.

## Local Development & Verification

```bash
npm install
npm run dev          # Live Preview at http://localhost:5173
npm run typecheck    # TypeScript Strict (noUncheckedIndexedAccess + exactOptionalPropertyTypes)
npm run lint         # ESLint 9 + typescript-eslint + jsx-a11y (--max-warnings=0)
npm run format:check # Prettier formatting check
npm test             # Vitest + React Testing Library suite
npm run build        # Production bundle verification
```

# System Design: Warehouse Management System

## 1. Brief Interpretation
The application models a 5×5 warehouse floor (`A1`–`E5`) served by a single shuttle:
- **A1** is a transient transfer point where pallets enter during Load and exit warehouse stock during Unload without a separate tray-clear step.
- **24 storage locations** (`B1`–`E5`, `A2`–`A5`) each hold at most one active pallet.
- **Operations complete immediately** in the database with transactional locking (`select_for_update()`).

## 2. Architecture & Data Relationships
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS communicating over REST (`Authorization: Token <key>`).
- **Backend**: Django 5 + DRF with SQLite (`SQLITE_PATH`) for local evaluation and PostgreSQL (`DATABASE_URL`) for hosted deployment.
- **Core Entities**:
  - `User` (`ADMIN`, `AUDITOR`, `TECHNICIAN`)
  - `Location` (`A1`–`E5`, `is_transfer_point`)
  - `Pallet` (`STORED` / `UNLOADED`, unique `pallet_number`, `OneToOneField` to `Location` while stored)
  - `PalletOperationLog` (immutable `LOAD` / `UNLOAD` audit trail)
  - `Shuttle` (`identifier`, `status`, `battery_percentage`)
  - `DailyOccupancySnapshot` (7-day historical occupancy records)

## 3. Workflows & RBAC Enforcement
Backend DRF permissions (`IsAdmin`, `IsTechnicianOrAdmin`, `IsAuditorOrAdmin`) enforce access on every API route, mirrored by UI route guards and conditional controls:
- **Admin**: Full access + user creation, role assignment, password reset, and removal (blocked from self-deletion/self-deactivation).
- **Auditor**: Read-only map, shuttle status, and Auditor Dashboard (counts, 7-day chart, pallet inventory).
- **Technician**: Warehouse map, shuttle status, and Load/Unload operations.

## 4. Historical Chart Definition
`DailyOccupancySnapshot` records end-of-day occupied vs. free storage counts out of the 24 storage slots for the past 7 days. `seed_demo` generates reproducible historical counts leading up to the current date, while the summary cards reflect live database occupancy.

## 5. Trade-offs & Assumptions
- **4-second polling** vs. WebSockets: Chosen for simplicity and stateless compatibility with free-tier hosting while meeting the ≤5-second cross-session update requirement.
- **Token Authentication**: Avoids cross-origin CSRF cookie complexity between separate UI and API hosts.

# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.1.0] - 2026-12-20

Brings the repository up to date with the latest version of the project and adds a free-tier
deployment setup. Folder names stay `backend/`, `passenger-web/` and `admin-portal/`.

### Added
- Wallet payments: new accounts get an in-app wallet balance that can pay for bookings, with the fare re-checked on the server.
- Live bus map (Leaflet + OpenStreetMap) on the passenger tracking page and the admin Live Tracking page.
- Automatic GPS location sharing for conductors while a trip is running, and a conductor change-password card.
- Admin staff picker for assigning drivers and conductors, and safe rescheduling of completed or cancelled trips as new trips.
- `npm run db:indexes` / `db:indexes:apply`: creates only the missing database indexes on Atlas; never drops anything.
- `TRUST_PROXY_HOPS` setting so login limits count each visitor separately behind hosting proxies.
- Production builds of both sites stop if `VITE_API_BASE_URL` is missing or not `https://`.
- Deployment configuration: `render.yaml` (Render free plan), `vercel.json` for both sites, `.nvmrc` and `engines` (Node.js 22).
- GitHub Actions CI: backend test suites, site tests and production builds, a committed-secrets check and a dependency audit gate.

### Changed
- The backend now connects to MongoDB Atlas only (`ATLAS_MONGODB_URI`); the local MongoDB mode and its variables (`USE_LOCAL_DB`, `MONGODB_URI`, …) are refused at startup.
- `.env.example` files updated for Atlas, Razorpay test mode and production builds; `.gitignore` also blocks AI assistant and coding-tool files.
- Non-breaking security updates: body-parser, mongoose 8.24.15, qs, semver and ws (backend); react-router 7.18.8 (admin portal).
- README, per-application READMEs, project structure guide and release checklist updated for the new setup.

### Removed
- `npm run db:sync-indexes` and `admin:bootstrap:local` (local-database only); use `db:indexes` and `admin:bootstrap`.
- Older integration and phase-validation scripts that targeted the local database.

## [1.0.0] - 2026-12-18

First public repository release of SAFARIX.

### Added
- Backend API (Express, MongoDB): authentication with roles, search, seat availability and booking, payment lifecycle with Razorpay test mode and development demo payments, cancellation and refunds, conductor location tracking, notifications, SOS alerts, crowd reports, contact messages and admin management endpoints.
- Passenger and conductor site (React, Vite, Tailwind CSS).
- Admin portal (React, CoreUI) with dashboard, fleet, route, schedule, staff, booking, payment, refund, alert and report screens.
- Repository documentation: README, per-application READMEs, environment templates (`.env.example`), release checklist, structure guide and development reports.
- `npm run db:sync-indexes` helper in the backend to create database indexes on a new local development database.
- Real application screenshots in `docs/screenshots/`.

### Changed
- Reorganised the project into `backend/`, `passenger-web/` and `admin-portal/` (previously `gsrtc-backend/`, `gsrtc-tracker/` and `safarix admin site/`). No application code or business logic was changed.
- Moved development reports to `docs/development-reports/` and the verification notes to `docs/RELEASE_CHECKLIST.md`.
- Corrected the Razorpay webhook path in the release checklist to `/api/v1/payments/razorpay/webhook`.
- Backend `.env.example` now lists all variable names the backend reads: secrets and URIs are empty placeholders and the demo switches default to `false`.

### Removed
- Generic CoreUI template documents from the admin portal (`DEVELOPMENT.md`, `ARCHITECTURE.md`, `.cursorrules`). The CoreUI MIT `LICENSE` is kept.

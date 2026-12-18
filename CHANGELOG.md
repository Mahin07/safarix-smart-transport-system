# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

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

<div align="center">

# 🚌 SAFARIX — Smart Bus Booking & Tracking System

**A full-stack platform for searching intercity and local buses, booking seats, tracking buses live on a map, and managing a bus network from an admin portal.**

[![CI](https://github.com/Mahin07/safarix-smart-transport-system/actions/workflows/ci.yml/badge.svg)](https://github.com/Mahin07/safarix-smart-transport-system/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18%20%7C%2019-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-build-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![CoreUI](https://img.shields.io/badge/CoreUI-React-321FDB)
![Leaflet](https://img.shields.io/badge/Leaflet-OpenStreetMap-199900?logo=leaflet&logoColor=white)
![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-lightgrey)

</div>

> Final-year BSc IT project, LJ University, Ahmedabad.

---

## Table of contents

1. [Project overview](#project-overview)
2. [Problem statement](#problem-statement)
3. [Objectives](#objectives)
4. [Key features](#key-features)
5. [Technology stack](#technology-stack)
6. [System architecture](#system-architecture)
7. [Repository structure](#repository-structure)
8. [Screenshots](#screenshots)
9. [Getting started](#getting-started)
10. [Deployment (free tier)](#deployment-free-tier)
11. [Environment variables](#environment-variables)
12. [API overview](#api-overview)
13. [Testing](#testing)
14. [Verification status](#verification-status)
15. [Security considerations](#security-considerations)
16. [Known limitations](#known-limitations)
17. [Future enhancements](#future-enhancements)
18. [Documentation](#documentation)
19. [Contributing](#contributing)
20. [License](#license)
21. [Authors](#authors)
22. [Acknowledgements](#acknowledgements)

---

## Project overview

SAFARIX connects three applications to one shared backend API:

| Application | Folder | Audience | Purpose |
|---|---|---|---|
| Passenger & conductor site | [`passenger-web`](./passenger-web) | Passengers, conductors | Search buses, choose seats, book and pay, manage bookings, track buses live; conductor login, trip tools and GPS sharing |
| Admin portal | [`admin-portal`](./admin-portal) | Administrators | Manage buses, routes, schedules, staff, bookings, payments, refunds, alerts and reports; live tracking map |
| Backend API | [`backend`](./backend) | Both frontends | Authentication, search, bookings, payments (Razorpay test mode and wallet), cancellations/refunds, tracking, notifications |

## Problem statement

Bus travellers often cannot see schedules, seat availability and fares in one place, and operators
manage routes, staff, bookings and passenger safety with disconnected tools. SAFARIX explores a
single system where passengers can plan and book trips and operators can run the network.

## Objectives

- Let passengers search routes and schedules, select seats and manage bookings online.
- Give operators one portal for fleet, route, schedule, staff and booking management.
- Support live bus location sharing from conductors and map-based tracking for passengers and admins.
- Handle payments, cancellations and refunds through a provider-agnostic payment lifecycle.
- Provide safety and support features (SOS alerts, crowd reports, contact messages).

## Key features

The features below are implemented in the codebase. See [Verification status](#verification-status)
for what has been checked.

**Passenger site**
- Registration, login, password reset by email, profile and notifications
- Intercity bus search by route and date, bus details, seat layout and seat selection
- Booking with seat holds, payment with **Razorpay (test mode)** or the **in-app SAFARIX wallet**, cancellation with refund quote, and "My bookings"
- Local bus network browsing and **live bus location on an OpenStreetMap map** (Leaflet), refreshed every 15 seconds
- Group booking requests and an SOS alert option

**Conductor tools** (same site)
- Intercity and local conductor login with an employee ID, trip start, passenger manifest and crowd reports
- **Automatic GPS location sharing** from the conductor's phone while a trip is running (at most one update every 10 seconds), plus a one-tap manual update
- Conductor password change

**Admin portal**
- Dashboard, users, buses (with seat layouts), routes and stops, schedules (completed or cancelled trips are rescheduled as new trips)
- Staff management (drivers and conductors, conductor password reset, staff picker when assigning schedules)
- Bookings, payments, refunds, group reservations
- **Live tracking map**, crowd management, SOS alerts (acknowledge/resolve), contact messages, maintenance, reports

**Backend**
- JWT authentication with role checks (passenger, conductor, admin); per-visitor login rate limiting, also behind hosting proxies
- Seat holds with automatic expiry, booking pricing, cancellation tiers and refund service
- Razorpay integration locked to test mode, with webhook handling; wallet payments with a server-side fare check
- MongoDB Atlas only, with startup checks that refuse unsafe configuration
- Optional email notifications through SMTP

## Technology stack

| Layer | Technologies |
|---|---|
| Backend | Node.js 22 (ES modules), Express 4, Mongoose 8, JSON Web Tokens, bcryptjs, Nodemailer |
| Database | MongoDB Atlas |
| Passenger site | React 18, React Router 6, Vite 5, Tailwind CSS 3, Leaflet |
| Admin portal | React 19, React Router 7, Redux, CoreUI React, Chart.js, Leaflet, Sass, Vite 8 |
| Maps | Leaflet with OpenStreetMap tiles (no API key needed) |
| Payments | Razorpay (test mode), in-app wallet |
| Tooling | npm, GitHub Actions, ESLint and Prettier (admin portal), Node's built-in test tools |
| Hosting (free tier) | Render (API), Vercel (both sites), MongoDB Atlas free cluster |

## System architecture

```mermaid
flowchart LR
    P[Passenger & conductor site<br/>React + Vite] -->|REST /api/v1| B
    A[Admin portal<br/>React + CoreUI] -->|REST /api/v1| B
    B[Backend API<br/>Express] --> D[(MongoDB Atlas)]
    B -->|orders, webhooks| R[Razorpay test mode]
    B -.->|optional reset links, notices| M[SMTP server]
    P -->|map tiles| O[OpenStreetMap]
    A -->|map tiles| O
```

The backend is organised by responsibility:

| Module (`backend/src/`) | Responsibility |
|---|---|
| `routes/`, `controllers/` | HTTP endpoints and request handling |
| `models/` | Mongoose schemas (users, buses, routes, schedules, bookings, payments, tickets, tracking, SOS, …) |
| `bookings/` | Pricing, booking creation, seat holds, cancellation rules |
| `payments/` | Payment lifecycle, Razorpay provider, wallet payments, refunds, webhook handling |
| `tracking/` | Conductor location updates and passenger tracking |
| `middleware/` | Authentication, roles, rate limiting, security headers, error handling |
| `config/` | Database, proxy and runtime configuration |
| `scripts/` | Test scripts and one-time tools (index creation, first-admin bootstrap, demo fleet seed) |

## Repository structure

```
safarix-smart-transport-system/
├── backend/               Express + MongoDB Atlas API
│   ├── src/
│   └── .env.example
├── passenger-web/         Passenger & conductor site (React, Vite, Tailwind, Leaflet)
│   ├── src/
│   ├── .env.example
│   └── vercel.json
├── admin-portal/          Admin portal (React, CoreUI, Leaflet)
│   ├── src/
│   ├── .env.example
│   └── vercel.json
├── docs/
│   ├── PROJECT_STRUCTURE.md
│   ├── RELEASE_CHECKLIST.md
│   ├── development-reports/
│   └── screenshots/
├── scripts/               CI helpers (secret check, dependency audit gate)
├── security/              Reviewed dependency-audit exceptions
├── .github/workflows/     GitHub Actions CI
├── render.yaml            Render blueprint for the API
├── .nvmrc                 Node.js version (22)
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
└── README.md
```

See [docs/PROJECT_STRUCTURE.md](./docs/PROJECT_STRUCTURE.md) for a more detailed breakdown.

## Screenshots

These screenshots were captured from release 1.0.0 running on a local development database with
**seeded demo data** (names such as "Demo INTERCITY Bus 01" and "Demo Passenger" come from the
project's demo seed script and a test account). The live tracking map and wallet screens added in
1.1.0 are not shown yet.

### Passenger site

| | |
|---|---|
| ![Home](./docs/screenshots/passenger-01-home.png)<br/>**Home and search** | ![Search results](./docs/screenshots/passenger-02-search-results.png)<br/>**Search results** |
| ![Bus details](./docs/screenshots/passenger-03-bus-details.png)<br/>**Bus details** | ![Seat selection](./docs/screenshots/passenger-04-seat-selection.png)<br/>**Seat selection** |
| ![Local bus tracking](./docs/screenshots/passenger-05-local-bus-tracking.png)<br/>**Local bus network** | ![Profile](./docs/screenshots/passenger-08-profile.png)<br/>**Passenger profile** |
| ![Login](./docs/screenshots/passenger-06-login.png)<br/>**Login** | ![Register](./docs/screenshots/passenger-07-register.png)<br/>**Registration** |

### Conductor

![Conductor login](./docs/screenshots/conductor-01-login.png)

### Admin portal

| | |
|---|---|
| ![Admin login](./docs/screenshots/admin-01-login.png)<br/>**Login** | ![Dashboard](./docs/screenshots/admin-02-dashboard.png)<br/>**Dashboard** |
| ![Users](./docs/screenshots/admin-03-users.png)<br/>**Users** | ![Buses](./docs/screenshots/admin-04-buses.png)<br/>**Buses** |
| ![Routes](./docs/screenshots/admin-05-routes.png)<br/>**Routes** | ![Schedules](./docs/screenshots/admin-06-schedules.png)<br/>**Schedules** |
| ![Staff](./docs/screenshots/admin-07-staff.png)<br/>**Staff** | ![Reports](./docs/screenshots/admin-08-reports.png)<br/>**Reports and analytics** |
| ![Settings](./docs/screenshots/admin-09-settings.png)<br/>**Settings** | |

## Getting started

### Prerequisites

- [Node.js 22](https://nodejs.org/) and npm (the version is pinned in [`.nvmrc`](./.nvmrc))
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (the free cluster is enough). SAFARIX connects to Atlas in every environment; there is no local MongoDB mode.
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Mahin07/safarix-smart-transport-system.git
cd safarix-smart-transport-system
```

### 2. Start the backend

```bash
cd backend
npm install
```

Create `backend/.env` from the template (see [Environment variables](#environment-variables)):

```bash
# macOS / Linux / Git Bash
cp .env.example .env
# Windows PowerShell
Copy-Item .env.example .env
```

Fill in at least `ATLAS_MONGODB_URI` (your private Atlas connection string) and a long, random
`JWT_SECRET`. Keep these values only in `.env`, which Git ignores. Then start the API:

```bash
npm run dev        # or: npm start
```

Check it is running: open <http://127.0.0.1:5000/api/v1/health>. It should report `"connected": true`.

### 3. Create the database indexes and the first admin (one-time)

The backend never creates database indexes automatically, and the first-admin script needs the
unique email/mobile indexes. On a new database, first see what is missing, then create it:

```bash
npm run db:indexes          # read-only check: lists present and missing indexes
npm run db:indexes:apply    # creates only the missing indexes; never drops anything
npm run admin:bootstrap     # creates the first admin (interactive; hides the password)
```

Admin accounts cannot be created through public registration. See
[docs/development-reports/admin-first-account-bootstrap.md](./docs/development-reports/admin-first-account-bootstrap.md).

### 4. Start the passenger & conductor site

```bash
cd ../passenger-web
npm install
npm run dev        # http://localhost:5173
```

### 5. Start the admin portal

```bash
cd ../admin-portal
npm install
npm start          # http://localhost:5174
```

During development both frontends talk to `http://127.0.0.1:5000/api/v1`. To use another backend,
set `VITE_API_BASE_URL` in the frontend's `.env` file (see the `.env.example` files).

### Optional: load demo data

The backend includes a reviewed demo-fleet seed script (5 routes, 10 buses, 5 schedules, 5 conductor
accounts). It runs only with `NODE_ENV=development` and an explicit opt-in, uses Atlas transactions,
and asks for each conductor password:

```bash
cd backend
# set NODE_ENV=development and ALLOW_MAIN_DEMO_FLEET_SEED=true for this one command, then:
npm run seed:demo-fleet
```

Otherwise create buses, routes and schedules from the admin portal. See
[docs/development-reports/phase12-local-e2e-setup.md](./docs/development-reports/phase12-local-e2e-setup.md).

### Production builds

A production build needs the API address, which Vite bakes into the site. The build stops if
`VITE_API_BASE_URL` is missing or not `https://` (plain `http://` is allowed only for localhost):

```bash
cd passenger-web && VITE_API_BASE_URL=https://your-api.example.com/api/v1 npm run build   # output: passenger-web/dist
cd admin-portal  && VITE_API_BASE_URL=https://your-api.example.com/api/v1 npm run build   # output: admin-portal/build
```

## Deployment (free tier)

The repository includes configuration for a zero-cost deployment:

| Part | Service | Configuration |
|---|---|---|
| Backend API | Render (free web service) | [`render.yaml`](./render.yaml) blueprint; deploys only after CI passes |
| Passenger & conductor site | Vercel (Hobby) | [`passenger-web/vercel.json`](./passenger-web/vercel.json), Root Directory `passenger-web` |
| Admin portal | Vercel (Hobby) | [`admin-portal/vercel.json`](./admin-portal/vercel.json), Root Directory `admin-portal` |
| Database | MongoDB Atlas free cluster | Connection string entered in the Render dashboard |
| Payments | Razorpay test mode | Test keys entered in the Render dashboard |

Order of setup:

1. Create the Atlas database, then run the one-time steps in [step 3](#3-create-the-database-indexes-and-the-first-admin-one-time) from your computer.
2. In Render, create a **Blueprint** from this repository. Render asks for the values marked `sync: false` in `render.yaml` (Atlas URI, allowed origins, frontend URL, Razorpay test keys) and generates `JWT_SECRET` itself.
3. In Vercel, import the repository twice (Root Directory `passenger-web` and `admin-portal`) and set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1` for each.
4. Back in Render, set `CORS_ALLOWED_ORIGINS` to both Vercel addresses and `FRONTEND_URL` to the passenger site.
5. In the Razorpay test dashboard, add a webhook to `https://<your-render-service>.onrender.com/api/v1/payments/razorpay/webhook` for `payment.captured` and `payment.failed`, using the same secret as `RAZORPAY_WEBHOOK_SECRET`.
6. Work through the [release checklist](./docs/RELEASE_CHECKLIST.md) on the live sites.

Free-tier notes: the Render service sleeps after 15 minutes without traffic and takes about a minute
to wake; Render's free plan blocks SMTP ports, so leave the `SMTP_*` variables empty there (the app
skips email safely).

## Environment variables

Every variable has a placeholder in the matching `.env.example`. Secrets and connection strings are left empty. Real `.env` files are ignored by Git; in production the values live in the Render and Vercel dashboards.

| File | Purpose |
|---|---|
| [`backend/.env.example`](./backend/.env.example) | Runtime, Atlas database, JWT, CORS, proxy hops, SMTP email, Razorpay and demo switches |
| [`passenger-web/.env.example`](./passenger-web/.env.example) | `VITE_API_BASE_URL` |
| [`admin-portal/.env.example`](./admin-portal/.env.example) | `VITE_API_BASE_URL` |

The most important backend variables:

| Variable | Description |
|---|---|
| `ATLAS_MONGODB_URI` | Private MongoDB Atlas connection string. Required; localhost is refused. |
| `JWT_SECRET` | Secret used to sign tokens. Required; at least 32 characters. |
| `CORS_ALLOWED_ORIGINS` | Browser origins allowed to call the API (in production, only these) |
| `TRUST_PROXY_HOPS` | Number of proxies in front of the API, so login limits count real visitors (`3` on Render; empty locally) |
| `SMTP_*`, `MAIL_FROM`, `FRONTEND_URL` | Optional email for password reset and cancellation notices |
| `RAZORPAY_MODE`, `RAZORPAY_*` | Payment provider settings. Test mode only (`rzp_test_` keys); payments stay disabled until all are set. |

## API overview

Base path: `/api/v1`. Authentication uses a bearer token returned by the login endpoints.

| Prefix | Description |
|---|---|
| `GET /health` | Service and database status |
| `/auth` | Register, login, admin login, conductor login, forgot/reset password, profile |
| `/search` | Search metadata (cities, popular routes) and bus search |
| `/buses`, `/routes`, `/schedules` | Fleet, route and schedule data |
| `/bookings` | Availability, price quote, create/list/get booking, cancellation quote and cancel |
| `/payments` | Payment config, order, verify, retry, wallet payment, status, Razorpay webhook |
| `/tracking` | Passenger tracking and local network data |
| `/users` | Passenger profile data, notifications, group requests, SOS |
| `/conductor` | Conductor login and trip tools (location, crowd reports, manifest) |
| `/contact` | Contact form messages |
| `/admin/*` | Admin-only management endpoints (requires the `ADMIN` role) |

More detail: [backend/README.md](./backend/README.md).

## Testing

None of these commands need a database:

```bash
cd backend       && npm run test:ci      # all 25 backend test suites that need no database
cd passenger-web && npm test
cd admin-portal  && npm test
```

[GitHub Actions](./.github/workflows/ci.yml) runs these on every push and pull request, together with
production builds of both sites, a check that no secrets are committed, and a dependency audit
that fails on any new critical advisory.

Two backend suites need a real database and are not part of CI: `npm run test:concurrency` and
`npm run test:db`. Run them only against a disposable Atlas test cluster.

## Verification status

| Area | Status |
|---|---|
| Backend test suites (`npm run test:ci`, 25 suites) | ✅ Passed (release 1.1.0, Node.js 22) |
| Passenger site tests and production build | ✅ Passed |
| Admin portal tests and production build | ✅ Passed |
| Secret check and dependency audit gate | ✅ Passed (one reviewed exception, see [Known limitations](#known-limitations)) |
| Admin portal lint (`npm run lint`) | ⚠️ Reports existing style findings |
| Database-backed suites (`test:concurrency`, `test:db`) | ⚠️ Not run (need a disposable Atlas cluster) |
| Click-through on a running system (booking, Razorpay test payment, wallet, live tracking, SOS, admin pages) | ⚠️ To be repeated on the deployed demo with the [release checklist](./docs/RELEASE_CHECKLIST.md) |

Release 1.0.0 was clicked through on a local database. Release 1.1.0 moves the database to Atlas and
adds features, so the click-through is repeated on the deployed system.

## Security considerations

- Secrets live only in `.env` files (ignored by Git) and in the hosting dashboards. Only `.env.example` templates are committed, and CI fails if a secret-like value is committed.
- Passwords are stored as bcrypt hashes; tokens are signed with `JWT_SECRET`, which must be at least 32 characters.
- Login and password-reset endpoints are rate limited per visitor. Behind a proxy, `TRUST_PROXY_HOPS` makes the limit count real visitors, and values a client could fake (such as `true`) are refused.
- Admin, passenger and conductor routes are protected by role checks. Admin accounts cannot be created through the public API; the first admin is created with a CLI.
- The backend applies security headers, allows only configured CORS origins in production and returns sanitised error responses. Both sites send basic security headers from `vercel.json`.
- Razorpay is locked to test mode in code. Demo payments and demo data tools are development-only and refused in production.
- Before going live: rotate the database password and `JWT_SECRET`, and verify the test-mode payment flow first.

## Known limitations

- The MongoDB driver used by Mongoose 8 has a critical advisory (GHSA-qmhq-mh7j-xr7c, exploitable only with control of DNS for the Atlas address) and related high/moderate ones. The fix needs Mongoose 9, a major upgrade planned separately; the exception is recorded in [`security/audit-allowlist.json`](./security/audit-allowlist.json).
- Nodemailer 6 and React Router 6 (passenger site) have known advisories that need major upgrades. Nodemailer is loaded only when SMTP is configured.
- On Render's free plan the API sleeps when idle, and email cannot be sent because SMTP ports are blocked.
- `npm run lint` in `admin-portal` reports existing problems (mostly Prettier formatting, plus a few React hooks findings). They do not stop the build and have been left unchanged.
- The passenger site and admin portal use different React versions (18 and 19) because they were built separately.
- The historical reports in `docs/development-reports/` describe earlier setups (original folder names, local database, Windows paths).

## Future enhancements

- Upgrade to Mongoose 9, React Router 7 (passenger site) and Nodemailer 10
- Send email through an HTTP email service so notices work on free hosting
- Automated end-to-end tests for booking, payment and cancellation flows
- Database-backed tests against a disposable Atlas cluster in CI
- Mobile-friendly conductor app
- Multi-language support

## Documentation

| Document | Description |
|---|---|
| [backend/README.md](./backend/README.md) | Backend setup, scripts and API notes |
| [passenger-web/README.md](./passenger-web/README.md) | Passenger and conductor site |
| [admin-portal/README.md](./admin-portal/README.md) | Admin portal |
| [docs/PROJECT_STRUCTURE.md](./docs/PROJECT_STRUCTURE.md) | Folder-by-folder breakdown |
| [docs/RELEASE_CHECKLIST.md](./docs/RELEASE_CHECKLIST.md) | Deployment and manual verification steps |
| [docs/development-reports/](./docs/development-reports/) | Historical audits, QA and payment reports |
| [CHANGELOG.md](./CHANGELOG.md) | Notable changes |

## Contributing

This is an academic project and the source is not open for reuse (see [License](#license)).
Team members should follow [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

Copyright © 2026 Sahil Dabhi, Mahin Radhanpuri and Namrata Dave. **All rights reserved.** See [LICENSE](./LICENSE).

The admin portal is built on the CoreUI Free React Admin Template, which is licensed separately under the
MIT License. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) and
[admin-portal/LICENSE](./admin-portal/LICENSE).

## Authors

| Name | GitHub |
|---|---|
| Sahil Dabhi | _add profile link_ |
| Mahin Radhanpuri | _add profile link_ |
| Namrata Dave | _add profile link_ |

## Acknowledgements

- **Mr. Rushabh Jain**, Project Guide
- **Mr. Dhaval Patel**, Head of Department
- [CoreUI](https://coreui.io/) for the free React admin template
- [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors for maps
- Razorpay, MongoDB, React, Vite and the wider open-source community

<div align="center">

# 🚌 SAFARIX — Smart Bus Booking & Tracking System

**A full-stack platform for searching intercity and local buses, booking seats, and managing a bus network from an admin portal.**

![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18%20%7C%2019-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-build-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![CoreUI](https://img.shields.io/badge/CoreUI-React-321FDB)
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
10. [Environment variables](#environment-variables)
11. [API overview](#api-overview)
12. [Testing](#testing)
13. [Verification status](#verification-status)
14. [Security considerations](#security-considerations)
15. [Known limitations](#known-limitations)
16. [Future enhancements](#future-enhancements)
17. [Documentation](#documentation)
18. [Contributing](#contributing)
19. [License](#license)
20. [Authors](#authors)
21. [Acknowledgements](#acknowledgements)

---

## Project overview

SAFARIX connects three applications to one shared backend API:

| Application | Folder | Audience | Purpose |
|---|---|---|---|
| Passenger & conductor site | [`passenger-web`](./passenger-web) | Passengers, conductors | Search buses, choose seats, book, manage bookings, track buses; conductor login and trip tools |
| Admin portal | [`admin-portal`](./admin-portal) | Administrators | Manage buses, routes, schedules, staff, bookings, payments, refunds, alerts and reports |
| Backend API | [`backend`](./backend) | Both frontends | Authentication, search, bookings, payments, cancellations/refunds, tracking, notifications |

## Problem statement

Bus travellers often cannot see schedules, seat availability and fares in one place, and operators
manage routes, staff, bookings and passenger safety with disconnected tools. SAFARIX explores a
single system where passengers can plan and book trips and operators can run the network.

## Objectives

- Let passengers search routes and schedules, select seats and manage bookings online.
- Give operators one portal for fleet, route, schedule, staff and booking management.
- Support live bus location sharing from conductors and tracking for passengers with a booking.
- Handle payments, cancellations and refunds through a provider-agnostic payment lifecycle.
- Provide safety and support features (SOS alerts, crowd reports, contact messages).

## Key features

The features below are implemented in the codebase. See [Verification status](#verification-status)
for what has been exercised end-to-end.

**Passenger site**
- Registration, login, password reset by email, profile and notifications
- Intercity bus search by route and date, bus details, seat layout and seat selection
- Booking, payment, cancellation with refund quote, and "My bookings"
- Local bus network browsing and live tracking of buses on running trips
- Group booking requests and an SOS alert option

**Conductor tools** (same site)
- Conductor login with an employee ID, trip start, location sharing and crowd reports, passenger manifest

**Admin portal**
- Dashboard, users, buses (with seat layouts), routes and stops, schedules
- Staff management (drivers and conductors, conductor password reset)
- Bookings, payments, refunds, group reservations
- Live tracking, crowd management, SOS alerts, contact messages, maintenance, reports

**Backend**
- JWT authentication with role checks (passenger, conductor, admin), login rate limiting
- Seat holds, booking pricing, cancellation tiers and refund service
- Razorpay integration (test mode) with webhook handling, plus a development-only demo payment mode
- Email notifications through SMTP (optional)

## Technology stack

| Layer | Technologies |
|---|---|
| Backend | Node.js (ES modules), Express 4, Mongoose 8, JSON Web Tokens, bcryptjs, Nodemailer, `ws` |
| Database | MongoDB |
| Passenger site | React 18, React Router 6, Vite 5, Tailwind CSS 3 |
| Admin portal | React 19, React Router 7, Redux, CoreUI React, Chart.js, Sass, Vite |
| Payments | Razorpay (test mode) |
| Tooling | npm, ESLint and Prettier (admin portal), Node's built-in `assert` for backend tests |

## System architecture

```mermaid
flowchart LR
    P[Passenger & conductor site<br/>React + Vite :5173] -->|REST /api/v1| B
    A[Admin portal<br/>React + CoreUI :5174] -->|REST /api/v1| B
    B[Backend API<br/>Express :5000] --> D[(MongoDB)]
    B -->|orders, webhooks| R[Razorpay]
    B -->|reset links, notices| M[SMTP server]
```

The backend is organised by responsibility:

| Module (`backend/src/`) | Responsibility |
|---|---|
| `routes/`, `controllers/` | HTTP endpoints and request handling |
| `models/` | Mongoose schemas (users, buses, routes, schedules, bookings, payments, tickets, tracking, SOS, …) |
| `bookings/` | Pricing, booking creation, seat holds, cancellation rules |
| `payments/` | Payment lifecycle, Razorpay provider, refunds, webhook handling |
| `tracking/` | Conductor location updates and passenger tracking |
| `middleware/` | Authentication, roles, rate limiting, security headers, error handling |
| `config/` | Database and runtime configuration |
| `scripts/` | Test scripts and local development tools (first-admin bootstrap, demo fleet seed) |

## Repository structure

```
safarix-smart-transport-system/
├── backend/            Express + MongoDB API
│   ├── src/
│   └── .env.example
├── passenger-web/      Passenger & conductor site (React, Vite, Tailwind)
│   ├── src/
│   └── .env.example
├── admin-portal/       Admin portal (React, CoreUI)
│   ├── src/
│   └── .env.example
├── docs/
│   ├── PROJECT_STRUCTURE.md
│   ├── RELEASE_CHECKLIST.md
│   ├── development-reports/
│   └── screenshots/
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
└── README.md
```

See [docs/PROJECT_STRUCTURE.md](./docs/PROJECT_STRUCTURE.md) for a more detailed breakdown.

## Screenshots

All screenshots were captured from the running application on a local development database that
contained **seeded demo data** (names such as "Demo INTERCITY Bus 01" and "Demo Passenger" come from
the project's demo seed script and a test account). Pages that were empty in the demo database are
not shown.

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

- [Node.js](https://nodejs.org/) (developed and tested with Node.js 22) and npm
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on `127.0.0.1:27017`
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

Create `backend/.env` from the template and fill it in (see [Environment variables](#environment-variables)):

```bash
# macOS / Linux / Git Bash
cp .env.example .env
# Windows PowerShell
Copy-Item .env.example .env
```

A minimal local configuration needs these values:

```env
NODE_ENV=development
PORT=5000
USE_LOCAL_DB=true
ALLOW_MAIN_LOCAL_DB=true
LOCAL_MONGODB_URI=mongodb://127.0.0.1:27017/gsrtc_tracker
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=1d
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

Then start the API:

```bash
npm run dev        # or: npm start
```

Check it is running: open <http://127.0.0.1:5000/api/v1/health>. It should report `"connected": true`.

### 3. Create the database indexes and the first admin (one-time)

In local mode the backend does not create database indexes automatically, and the first-admin
script needs the unique email/mobile indexes. Create them once, then create the first admin
account. The admin script asks for the details interactively and needs a real terminal (it hides
the password while you type):

```bash
npm run db:sync-indexes
npm run admin:bootstrap:local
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

Both frontends talk to `http://127.0.0.1:5000/api/v1` by default. To use another backend, set
`VITE_API_BASE_URL` in the `.env` file of the frontend (see the `.env.example` files).

### Optional: load demo data

The backend includes a reviewed demo-fleet seed script (5 routes, 10 buses, 5 schedules, 5 conductor
accounts) for local development. It needs MongoDB **transactions**, so MongoDB must run as a
single-node replica set, and it prompts for each conductor password. It refuses to run unless you
opt in explicitly:

```bash
cd backend
# set ALLOW_MAIN_DEMO_FLEET_SEED=true in the environment for this one command, then:
npm run seed:demo-fleet
```

Otherwise create buses, routes and schedules from the admin portal. See
[docs/development-reports/phase12-local-e2e-setup.md](./docs/development-reports/phase12-local-e2e-setup.md).

### Production builds

```bash
cd passenger-web && npm run build      # output: passenger-web/dist
cd admin-portal  && npm run build      # output: admin-portal/build
```

## Environment variables

Every variable has a placeholder in the matching `.env.example`. Secrets and connection strings are left empty; the development-only demo switches are set to `false` and must stay `true` or `false` (an empty value stops the backend from starting). Real `.env` files are ignored by Git.

| File | Purpose |
|---|---|
| [`backend/.env.example`](./backend/.env.example) | Runtime, database, JWT, CORS, SMTP email, Razorpay and demo switches |
| [`passenger-web/.env.example`](./passenger-web/.env.example) | `VITE_API_BASE_URL` |
| [`admin-portal/.env.example`](./admin-portal/.env.example) | `VITE_API_BASE_URL` |

The most important backend variables:

| Variable | Description |
|---|---|
| `JWT_SECRET` | Secret used to sign tokens. Required. Use a long random value. |
| `USE_LOCAL_DB`, `ALLOW_MAIN_LOCAL_DB`, `LOCAL_MONGODB_URI` | Select the local MongoDB for development |
| `MONGODB_URI` | Hosted database connection string (when not using the local database) |
| `CORS_ALLOWED_ORIGINS` | Browser origins allowed to call the API |
| `SMTP_*`, `MAIL_FROM`, `FRONTEND_URL` | Optional email for password reset and cancellation notices |
| `RAZORPAY_*` | Payment provider keys. Payments stay disabled until set. |

## API overview

Base path: `/api/v1`. Authentication uses a bearer token returned by the login endpoints.

| Prefix | Description |
|---|---|
| `GET /health` | Service and database status |
| `/auth` | Register, login, admin login, conductor login, forgot/reset password, profile |
| `/search` | Search metadata (cities, popular routes) and bus search |
| `/buses`, `/routes`, `/schedules` | Fleet, route and schedule data |
| `/bookings` | Availability, price quote, create/list/get booking, cancellation quote and cancel |
| `/payments` | Payment config, order, verify, retry, status, Razorpay webhook |
| `/tracking` | Passenger tracking and local network data |
| `/users` | Passenger profile data, notifications, group requests, SOS |
| `/conductor` | Conductor login and trip tools (location, crowd reports, manifest) |
| `/contact` | Contact form messages |
| `/admin/*` | Admin-only management endpoints (requires the `ADMIN` role) |

More detail: [backend/README.md](./backend/README.md).

## Testing

Backend (no database needed for the unit suite):

```bash
cd backend
npm run test:unit
```

Passenger site:

```bash
cd passenger-web
npm test
```

Admin portal:

```bash
cd admin-portal
npm run test:api-contract
npm run build
```

The backend also contains many additional `test:*` scripts (see `backend/package.json`). Some are
integration tests that need MongoDB and explicit environment settings; read the script header
before running them.

## Verification status

Checked while preparing this repository, on Node.js 22 with a local MongoDB:

| Area | Status |
|---|---|
| Backend unit tests (`npm run test:unit`) | ✅ Passed |
| Passenger site tests (`npm test`) and production build | ✅ Passed |
| Admin portal production build and API contract test | ✅ Passed |
| Admin portal lint (`npm run lint`) | ⚠️ Reports style findings, see [Known limitations](#known-limitations) |
| Backend starts and connects to local MongoDB (`/health`) | ✅ Verified |
| First-admin bootstrap and demo fleet seed scripts | ✅ Ran successfully |
| Passenger registration and login through the UI | ✅ Verified |
| Admin login and all admin pages loading | ✅ Verified |
| Bus search, bus details and seat layout display | ✅ Verified |
| Conductor login | ✅ Verified (see [Known limitations](#known-limitations) for the dashboard) |
| Completing a booking and payment, refunds | ⚠️ Not re-verified here |
| Razorpay test-mode checkout and webhook | ⚠️ Needs keys; see [release checklist](./docs/RELEASE_CHECKLIST.md) |
| Email delivery (SMTP) | ⚠️ Needs SMTP settings |
| Live tracking, SOS, crowd reports with real trips | ⚠️ Not re-verified here |

The [release checklist](./docs/RELEASE_CHECKLIST.md) lists the manual click-through steps for the
items that need external services.

## Security considerations

- Secrets live only in `.env` files, which are excluded by `.gitignore`. Only `.env.example` templates are committed.
- Passwords are stored as bcrypt hashes; tokens are signed with `JWT_SECRET`.
- Login and password-reset endpoints are rate limited. Admin, passenger and conductor routes are protected by role checks.
- The backend applies security headers, restricts CORS to configured origins and returns sanitised error responses.
- Admin accounts cannot be created through the public API; the first admin is created with a local-only CLI.
- Demo payments and demo data tools are development-only and disabled by default.
- Before going live: rotate `JWT_SECRET` and database passwords, set `NODE_ENV=production`, and use Razorpay live keys only after the test-mode flow is verified.

## Known limitations

- Online payment needs Razorpay credentials and has not been verified end-to-end in this repository's setup.
- Local development mode starts MongoDB connections with automatic index creation turned off, so run `npm run db:sync-indexes` once on a new database.
- The demo seed script requires MongoDB transactions (replica set) and its demo journeys are dated in the future, so the conductor dashboard shows "no trip assigned" until a trip is scheduled for the current day.
- `npm run lint` in `admin-portal` currently reports problems (mostly Prettier formatting, plus a few React hooks rule findings in `SafarixContext.jsx`). They do not stop the build or the app and have been left unchanged.
- The passenger site and admin portal use different React versions (18 and 19) because they were built separately.
- Some historical development reports in `docs/development-reports/` use the original folder names.

## Future enhancements

- Continuous integration (lint, tests, build) on every push
- Docker setup for MongoDB and the three applications
- Automated end-to-end tests for booking, payment and cancellation flows
- Production deployment guide and monitoring
- Mobile-friendly conductor app
- Multi-language support

## Documentation

| Document | Description |
|---|---|
| [backend/README.md](./backend/README.md) | Backend setup, scripts and API notes |
| [passenger-web/README.md](./passenger-web/README.md) | Passenger and conductor site |
| [admin-portal/README.md](./admin-portal/README.md) | Admin portal |
| [docs/PROJECT_STRUCTURE.md](./docs/PROJECT_STRUCTURE.md) | Folder-by-folder breakdown |
| [docs/RELEASE_CHECKLIST.md](./docs/RELEASE_CHECKLIST.md) | Manual verification steps before release |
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
- Razorpay, MongoDB, React, Vite and the wider open-source community

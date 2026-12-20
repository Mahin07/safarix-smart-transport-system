# Project structure

```
safarix-smart-transport-system/
├── backend/             Express + MongoDB Atlas API
├── passenger-web/       Passenger & conductor site (React, Vite, Tailwind, Leaflet)
├── admin-portal/        Admin portal (React, CoreUI, Leaflet)
├── docs/                Documentation, screenshots, development reports
├── scripts/             CI helpers: committed-secret check, dependency audit gate
├── security/            Reviewed dependency-audit exceptions (with reasons)
├── .github/workflows/   GitHub Actions CI
├── render.yaml          Render blueprint for the backend API
├── .nvmrc               Node.js version (22)
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
└── README.md
```

Each application is independent: it has its own `package.json`, `node_modules` and `.env.example`.
There is no root `package.json`; install and run each folder separately (see the root README).
Each site also has its own `vercel.json` for deployment on Vercel.

## `docs/`

| Path | Content |
|---|---|
| `docs/RELEASE_CHECKLIST.md` | Deployment order and manual verification steps that need a database, keys and network |
| `docs/screenshots/` | Application screenshots used in the README |
| `docs/development-reports/` | Historical audits, QA and payment reports |

## Source folders

### `backend/src/`

```
├── bookings/
├── config/
├── controllers/
├── middleware/
├── models/
├── payments/
├── routes/
├── scripts/
├── tracking/
├── utils/
└── server.js
```

### `passenger-web/src/`

```
├── assets/
├── components/
├── data/
├── hooks/
├── layouts/
├── pages/
├── utils/
├── App.jsx
├── index.css
└── main.jsx
```

### `admin-portal/src/`

```
├── assets/
├── components/
├── context/
├── data/
├── hooks/
├── layout/
├── pages/
├── scss/
├── utils/
├── views/
├── App.jsx
├── _nav.jsx
├── index.jsx
├── routes.js
└── store.js
```

## What each backend folder does

| Folder | Responsibility |
|---|---|
| `routes/` | URL to handler mapping |
| `controllers/` | Request validation and responses |
| `models/` | Mongoose schemas |
| `bookings/` | Pricing, seat holds, booking creation, cancellation rules |
| `payments/` | Payment lifecycle, Razorpay provider, wallet payments, refunds, webhooks |
| `tracking/` | Conductor location updates and passenger tracking |
| `middleware/` | Authentication, roles, rate limiting, security headers |
| `config/` | Atlas database, proxy (`trustProxy.js`) and runtime configuration |
| `utils/` | Shared helpers (JWT, mailer, search metadata, index planning, rescheduling, ...) |
| `scripts/` | Test scripts and one-time tools (`createMissingIndexes.js`, `bootstrapFirstAdmin.js`, demo fleet seed) |

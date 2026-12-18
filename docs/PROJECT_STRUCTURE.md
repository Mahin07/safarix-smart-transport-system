# Project structure

```
safarix-smart-transport-system/
├── backend/             Express + MongoDB API
├── passenger-web/       Passenger & conductor site (React, Vite, Tailwind)
├── admin-portal/        Admin portal (React, CoreUI)
├── docs/                Documentation, screenshots, development reports
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
└── README.md
```

Each application is independent: it has its own `package.json`, `node_modules` and `.env.example`.
There is no root `package.json`; install and run each folder separately (see the root README).

## `docs/`

| Path | Content |
|---|---|
| `docs/RELEASE_CHECKLIST.md` | Manual verification steps that need a database, keys and network |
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
| `payments/` | Payment lifecycle, Razorpay provider, refunds, webhooks |
| `tracking/` | Conductor location updates and passenger tracking |
| `middleware/` | Authentication, roles, rate limiting, security headers |
| `config/` | Database and runtime configuration |
| `utils/` | Shared helpers (JWT, mailer, search metadata, ...) |
| `scripts/` | Test scripts and local development tools |

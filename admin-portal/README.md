# SAFARIX Admin Portal

React 19 admin dashboard for operating the SAFARIX network. It is built on the
[CoreUI Free React Admin Template](https://github.com/coreui/coreui-free-react-admin-template)
(MIT licensed, see [LICENSE](./LICENSE) and [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES.md)),
with SAFARIX-specific pages and data layer on top.

## Screens

Dashboard, Users, Buses (with seat layouts), Routes, Schedules, Staff (drivers and conductors,
conductor password reset), Bookings, Payments, Refunds, Group Reservations, Live Tracking,
Crowd Management, SOS Alerts, Contact Messages, Maintenance, Reports and Analytics, Settings.

## Setup

Requires the [backend](../backend) running and at least one admin account
(see the root [README](../README.md#3-create-the-database-indexes-and-the-first-admin-one-time)).

```bash
cd admin-portal
npm install
cp .env.example .env     # optional; PowerShell: Copy-Item .env.example .env
npm start                # http://localhost:5174
```

Set `VITE_API_BASE_URL` in `.env` only if the API is not at the default `http://127.0.0.1:5000/api/v1`.
Sign in at `/#/authentication/login` (the app uses hash-based URLs).

## Scripts

| Script | Purpose |
|---|---|
| `npm start` | Development server (port 5174) |
| `npm run build` | Production build into `build/` |
| `npm run serve` | Preview the production build |
| `npm run test:api-contract` | API client contract test |
| `npm run lint` | ESLint and Prettier (currently reports existing style findings) |

## Source layout

`src/pages` (Safarix screens), `src/views` (login and error pages), `src/layout`, `src/components`,
`src/context` (data provider), `src/utils` (API client), `src/scss` (styles).

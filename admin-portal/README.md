# SAFARIX Admin Portal

React 19 admin dashboard for operating the SAFARIX network. It is built on the
[CoreUI Free React Admin Template](https://github.com/coreui/coreui-free-react-admin-template)
(MIT licensed, see [LICENSE](./LICENSE) and [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES.md)),
with SAFARIX-specific pages and data layer on top.

## Screens

Dashboard, Users, Buses (with seat layouts), Routes, Schedules, Staff (drivers and conductors,
conductor password reset), Bookings, Payments, Refunds, Group Reservations, Live Tracking (map of
buses on running trips, using Leaflet and OpenStreetMap), Crowd Management, SOS Alerts
(acknowledge/resolve), Contact Messages, Maintenance, Reports and Analytics, Settings.

## Setup

Requires the [backend](../backend) running and at least one admin account
(see the root [README](../README.md#3-create-the-database-indexes-and-the-first-admin-one-time)).

```bash
cd admin-portal
npm install
cp .env.example .env     # optional for development; PowerShell: Copy-Item .env.example .env
npm start                # http://localhost:5174
```

For development, set `VITE_API_BASE_URL` in `.env` only if the API is not at the default
`http://127.0.0.1:5000/api/v1`. **Production builds require it** and stop if it is missing or not
`https://`. Sign in at `/#/authentication/login` (the app uses hash-based URLs).

## Scripts

| Script | Purpose |
|---|---|
| `npm start` | Development server (port 5174) |
| `npm run build` | Production build into `build/` (needs `VITE_API_BASE_URL`) |
| `npm run serve` | Preview the production build |
| `npm test` | API client contract test and build check |
| `npm run lint` | ESLint and Prettier (currently reports existing style findings) |

## Deployment

[`vercel.json`](./vercel.json) configures Vercel: Vite build into `build/` and basic security
headers. Hash-based URLs need no rewrite rules. In Vercel set the Root Directory to `admin-portal`
and add `VITE_API_BASE_URL` for production, then redeploy.

## Source layout

`src/pages` (Safarix screens), `src/views` (login and error pages), `src/layout`, `src/components`
(including `safarix/LiveLocationMap` and `safarix/StaffCombobox`), `src/context` (data provider),
`src/utils` (API client), `src/scss` (styles).

# SAFARIX Passenger & Conductor Site

React 18 + Vite + Tailwind CSS front end for passengers and conductors, with live bus maps built on
Leaflet and OpenStreetMap.

## Pages

| Area | Routes |
|---|---|
| Public | `/` (home and search), `/about`, `/contact`, `/login`, `/register`, `/forgot-password` |
| Search and booking | `/search`, `/bus/:id`, `/bus/:id/book`, `/bus/:id/passengers`, `/bus/:id/booking-summary`, `/bus/:id/payment` (Razorpay test mode or wallet), `/bus/:id/confirmation` |
| Passenger account | `/profile`, `/profile/bookings`, `/profile/bookings/:id`, `/notifications`, `/group-booking` |
| Tracking | `/local-bus`, `/local-bus/:busId`, `/bus/:id/track` (live map, refreshed every 15 seconds) |
| Conductor | `/conductor/login`, `/conductor/dashboard`, `/conductor/passengers`, `/local-conductor/login`, `/local-conductor/dashboard` |

While a trip is running, the conductor dashboard can share the phone's GPS location automatically
(at most one update every 10 seconds). Browsers allow location access only on `https://` sites or
on `localhost`.

## Setup

Requires the [backend](../backend) running (default `http://127.0.0.1:5000/api/v1`).

```bash
cd passenger-web
npm install
cp .env.example .env     # optional for development; PowerShell: Copy-Item .env.example .env
npm run dev              # http://localhost:5173
```

For development, set `VITE_API_BASE_URL` in `.env` only if the API is not at the default address.
**Production builds require it:** `npm run build` stops if `VITE_API_BASE_URL` is missing or not
`https://` (plain `http://` is allowed only for localhost).

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Development server (port 5173) |
| `npm run build` | Production build into `dist/` (needs `VITE_API_BASE_URL`) |
| `npm run preview` | Preview the production build |
| `npm test` | Unit test scripts (pricing, tracking, cancellation, API client, local network, search meta, build check) |

## Deployment

[`vercel.json`](./vercel.json) configures Vercel: Vite build into `dist/`, a rewrite so that page
addresses such as `/profile/bookings` work after a refresh, and basic security headers. In Vercel set
the Root Directory to `passenger-web` and add `VITE_API_BASE_URL` for production, then redeploy.

## Notes

- A development-only demo login for local conductors is compiled in only for the dev server (`vite` serve), not for production builds.
- Map tiles come from OpenStreetMap's public servers, which ask for light use and visible attribution (shown on the map).
- Source layout: `src/pages` (screens), `src/components` (including `LiveLocationMap` and `ConductorLocationCard`), `src/layouts`, `src/hooks`, `src/utils` (API client and helpers), `src/data`.

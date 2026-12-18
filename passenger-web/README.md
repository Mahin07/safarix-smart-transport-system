# SAFARIX Passenger & Conductor Site

React 18 + Vite + Tailwind CSS front end for passengers and conductors.

## Pages

| Area | Routes |
|---|---|
| Public | `/` (home and search), `/about`, `/contact`, `/login`, `/register`, `/forgot-password` |
| Search and booking | `/search`, `/bus/:id`, `/bus/:id/book`, `/bus/:id/passengers`, `/bus/:id/booking-summary`, `/bus/:id/payment`, `/bus/:id/confirmation` |
| Passenger account | `/profile`, `/profile/bookings`, `/profile/bookings/:id`, `/notifications`, `/group-booking` |
| Tracking | `/local-bus`, `/local-bus/:busId`, `/bus/:id/track` |
| Conductor | `/conductor/login`, `/conductor/dashboard`, `/conductor/passengers` |

## Setup

Requires the [backend](../backend) running (default `http://127.0.0.1:5000/api/v1`).

```bash
cd passenger-web
npm install
cp .env.example .env     # optional; PowerShell: Copy-Item .env.example .env
npm run dev              # http://localhost:5173
```

Set `VITE_API_BASE_URL` in `.env` only if the API is not at the default address.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Development server (port 5173) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run the unit test scripts (pricing, tracking, cancellation, API client, local network, search meta) |

## Notes

- A development-only demo login for local conductors is compiled in only for the dev server (`vite` serve), not for production builds.
- Source layout: `src/pages` (screens), `src/components`, `src/layouts`, `src/hooks`, `src/utils` (API client and helpers), `src/data`.

# SAFARIX Backend API

Express + MongoDB Atlas REST API shared by the [passenger & conductor site](../passenger-web) and the
[admin portal](../admin-portal). Base path: `/api/v1`.

## Requirements

- Node.js 22 and npm
- A MongoDB Atlas cluster. Atlas is the only supported database in development, tests that connect
  to a database, and production; there is no local MongoDB mode or localhost fallback.

## Setup

```bash
cd backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
```

Fill in `.env`: set `ATLAS_MONGODB_URI` to the private Atlas connection string and a unique
`JWT_SECRET` (at least 32 characters). The backend loads this folder's `.env` automatically; values
already set in the environment take precedence. Startup fails with a safe error if the Atlas URI is
missing, malformed, points to localhost, or Atlas cannot be reached. The URI is never logged.

Start the API and check `http://127.0.0.1:5000/api/v1/health`:

```bash
npm run dev        # restarts on file changes
npm start          # plain start
```

### One-time database setup

The server connects with automatic index creation turned off, so a new database has none of the
unique rules the app relies on (one booking per seat and trip, unique PNRs, unique user email and
mobile, …). Create them once, then create the first admin:

```bash
npm run db:indexes          # read-only: lists present, missing and conflicting indexes
npm run db:indexes:apply    # creates only the missing indexes
npm run admin:bootstrap     # creates the first admin (interactive, needs a real terminal)
```

The index script never drops or rebuilds an index and never changes documents. An existing index
with the same keys but different options is reported as a conflict and left alone.

## Scripts

| Script | Purpose |
|---|---|
| `npm start` / `npm run dev` | Run the API |
| `npm run test:ci` | All 25 test suites that need no database (used by CI) |
| `npm run test:unit` | Quick dependency-free unit suites |
| `npm run test:*` | Individual suites; see `package.json`. `test:concurrency` and `test:db` need a disposable Atlas test cluster. |
| `npm run db:indexes` / `db:indexes:apply` | Check / create missing database indexes |
| `npm run admin:bootstrap` | Create the first admin account |
| `npm run seed:demo-fleet` | Seed demo buses, routes, schedules and conductors (needs `NODE_ENV=development` and `ALLOW_MAIN_DEMO_FLEET_SEED=true`) |
| `npm run audit:payments:dry-run` | Read-only payment reconciliation report |

## Source layout

```
src/
├── server.js        App setup, routes, startup checks
├── config/          Atlas, proxy and runtime configuration
├── routes/          Express routers
├── controllers/     Request handlers
├── models/          Mongoose models
├── bookings/        Pricing, booking creation, cancellation rules
├── payments/        Payment lifecycle, Razorpay provider, wallet, refunds, webhooks
├── tracking/        Conductor location and passenger tracking
├── middleware/      Auth, roles, rate limiting, security, errors
├── utils/           Helpers (mailer, JWT, search metadata, index planning, rescheduling, ...)
└── scripts/         Test scripts and one-time tools
```

## API areas

| Prefix | Description |
|---|---|
| `GET /health` | Service and database status |
| `/auth` | Register, login, admin login, conductor login, forgot/reset password, profile |
| `/search` | Search metadata and bus search |
| `/buses`, `/routes`, `/schedules` | Fleet, route and schedule data |
| `/bookings` | Availability, quote, create/list/get, cancellation quote and cancel |
| `/payments` | Config, order, verify, retry, wallet (`/payments/bookings/:bookingId/wallet`), status, Razorpay webhook (`/payments/razorpay/webhook`) |
| `/tracking` | Passenger tracking and local network data |
| `/users` | Notifications, group requests, SOS and other passenger data |
| `/conductor` | Conductor login and trip tools |
| `/contact` | Contact messages |
| `/admin/*` | Admin-only management endpoints |

## Feature notes

- **Cancellation:** `GET /bookings/:id/cancellation-quote`, `POST /bookings/:id/cancel`. Refund tiers are defined in `src/bookings/cancellationService.js`. Demo-payment refunds are simulated. Razorpay refunds can be retried or settled from the admin Refunds page.
- **Password reset:** `POST /auth/forgot-password`, `POST /auth/reset-password`. Set `SMTP_HOST`, `MAIL_FROM` and `FRONTEND_URL` to email the reset link. Without SMTP, outside `NODE_ENV=production`, the token is returned as `devResetToken` for testing; in production it is never returned. Conductor passwords are reset by admins.
- **Contact, group requests, SOS, crowd, notifications:** `/contact`, `/users/group-requests`, `/users/sos`, `/conductor/trips/:id/crowd`, `/users/notifications`; admin views are under `/admin/*`.
- **Live tracking:** conductors send locations for their running trip; `GET /tracking/buses/:busId` serves passengers with a confirmed booking on that bus. Admins see running buses through `GET /admin/live-buses`.
- **Payments:** Razorpay stays disabled until `RAZORPAY_MODE=test` and all `RAZORPAY_*` values are set; only `rzp_test_` key IDs are accepted. Wallet payments re-check the fare on the server. Verify the flow with the [release checklist](../docs/RELEASE_CHECKLIST.md).
- **Seat holds:** unpaid holds expire automatically (a 30-second background job, enabled unless `PAYMENT_RECONCILIATION_ENABLED=false`).
- **Behind a proxy:** set `TRUST_PROXY_HOPS` to the number of proxies in front of the API (`3` on Render) so login limits count each visitor separately. `true` is refused because clients could fake their address.

## Security notes

Never commit `.env` files, Atlas credentials, JWT secrets, SMTP credentials or payment keys. The
backend rejects the old local-database variables (`USE_LOCAL_DB`, `MONGODB_URI`, …); remove them from
any shell or service configuration. Rotate `JWT_SECRET` and database credentials before deploying,
and set `NODE_ENV=production`. Demo payment and demo fleet options are refused in production.

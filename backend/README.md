# SAFARIX Backend API

Express + MongoDB REST API shared by the [passenger & conductor site](../passenger-web) and the
[admin portal](../admin-portal). Base path: `/api/v1`.

## Requirements

- Node.js (tested with 22) and npm
- MongoDB on `127.0.0.1:27017` for local development

## Setup

```bash
cd backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
```

Fill in `.env`. A minimal local configuration:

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

Start the API and check `http://127.0.0.1:5000/api/v1/health`:

```bash
npm run dev        # restarts on file changes
npm start          # plain start
```

### One-time database setup (local)

```bash
npm run db:sync-indexes        # creates indexes, including unique email/mobile
npm run admin:bootstrap:local  # creates the first admin (interactive, needs a real terminal)
```

In local mode the server connects with automatic index creation disabled, which is why the
index step is needed on a new database.

## Scripts

| Script | Purpose |
|---|---|
| `npm start` / `npm run dev` | Run the API |
| `npm run test:unit` | Dependency-free unit suites (cancellation, contact, features, refunds, mailer, search meta) |
| `npm run test:*` | Further unit and integration scripts; see `package.json`. Integration scripts need MongoDB and explicit environment settings. |
| `npm run db:sync-indexes` | Create indexes on the local development database |
| `npm run admin:bootstrap:local` | Create the first local admin account |
| `npm run seed:demo-fleet` | Seed demo buses, routes, schedules and conductors (needs `ALLOW_MAIN_DEMO_FLEET_SEED=true` and a MongoDB replica set) |

## Source layout

```
src/
├── server.js        App setup, routes, startup checks
├── config/          Database and runtime configuration
├── routes/          Express routers
├── controllers/     Request handlers
├── models/          Mongoose models
├── bookings/        Pricing, booking creation, cancellation rules
├── payments/        Payment lifecycle, Razorpay provider, refunds, webhooks
├── tracking/        Conductor location and passenger tracking
├── middleware/      Auth, roles, rate limiting, security, errors
├── utils/           Helpers (mailer, JWT, search metadata, ...)
└── scripts/         Test scripts and local development tools
```

## API areas

| Prefix | Description |
|---|---|
| `GET /health` | Service and database status |
| `/auth` | Register, login, admin login, conductor login, forgot/reset password, profile |
| `/search` | Search metadata and bus search |
| `/buses`, `/routes`, `/schedules` | Fleet, route and schedule data |
| `/bookings` | Availability, quote, create/list/get, cancellation quote and cancel |
| `/payments` | Config, order, verify, retry, status, Razorpay webhook (`/payments/razorpay/webhook`) |
| `/tracking` | Passenger tracking and local network data |
| `/users` | Notifications, group requests, SOS and other passenger data |
| `/conductor` | Conductor login and trip tools |
| `/contact` | Contact messages |
| `/admin/*` | Admin-only management endpoints |

## Feature notes

- **Cancellation:** `GET /bookings/:id/cancellation-quote`, `POST /bookings/:id/cancel`. Refund tiers are defined in `src/bookings/cancellationService.js` (90% more than 24 h before departure, 50% for 6 to 24 h, 0% under 6 h). Demo-payment refunds are simulated. Razorpay refunds are attempted after cancellation and can be retried or settled manually from the admin Refunds page.
- **Password reset:** `POST /auth/forgot-password`, `POST /auth/reset-password`. Set `SMTP_HOST`, `MAIL_FROM` and `FRONTEND_URL` to email the reset link. Without SMTP, outside `NODE_ENV=production`, the token is returned as `devResetToken` for testing; in production it is never returned. Conductor passwords are reset by admins.
- **Live tracking:** `GET /tracking/buses/:busId` for a passenger with a confirmed booking on that bus.
- **Payments:** Razorpay stays disabled until the `RAZORPAY_*` variables are set. Verify the test-mode flow with the [release checklist](../docs/RELEASE_CHECKLIST.md) before using live keys.
- **Data endpoints for database-driven screens:** `GET /search/meta`, `GET /tracking/local-network`, `GET /admin/live-buses`, `GET /admin/alerts`.

## Security notes

Never commit `.env`. Rotate `JWT_SECRET` and database credentials before any deployment, and set
`NODE_ENV=production`. Demo payment and demo fleet options are for local development only.

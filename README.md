# ZepGo (`zepgo-1`) — Seven-Day Prototype Sprint

Uber-inspired ride-booking web application prototype built with **Angular 19**, **Node.js + Express 5**, **Socket.IO**, and **SQLite** (with PostgreSQL-compatible relational schema).

> **Prototype Disclaimer:** This repository is a 7-day demonstration prototype. It uses fictional/demo users, synthetic GPS coordinates, mock map data, and a labelled **Mock Payment Sandbox Adapter**. Safety/SOS buttons are prototype UI logs only and are **not** connected to live emergency dispatch services. Legal documents are clearly marked as **Review Drafts**.

---

## Brand & Core Services

- **Brand Green:** `#019314` on clean `#FFFFFF` surfaces
- **Primary Experience Sequence:**
  1. **Driver** (`/services/driver`, `/driver`, `/drive`) — Hire a verified chauffeur or manage driver trips
  2. **Rider** (`/rider`) — Instant booking for **ZepGo Sedan** & **ZepGo SUV** (plus Reserve, Intercity, Driver)
  3. **Reserve** (`/services/reserve`) — Scheduled pickups up to 90 days ahead
  4. **Intercity** (`/services/intercity`) — City-to-city highway rides across Gujarat & India

---

## Tech Stack

- **Frontend:** Angular `^19.2.0`, TypeScript, CSS design tokens, `socket.io-client`
- **Backend API & Realtime:** Node.js (`v24+` built-in `node:sqlite`), Express `^5.1.0`, Socket.IO `^4.8.1`
- **Database Schema:** `server/src/db/schema.sql` (`users`, `drivers`, `vehicles`, `pricing`, `rides`, `payments`, `ratings`, `saved_locations`, `support_tickets`, `safety_reports`, `privacy_preferences`)

---

## Setup & Running Locally

### 1. Install Dependencies

```powershell
# Frontend dependencies
cd zepgo-1
npm install

# Backend dependencies
cd server
npm install
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` (never commit `.env` or real secrets):

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend API & Socket.IO port | `4000` |
| `NODE_ENV` | Runtime mode (`development` / `production`) | `development` |
| `CORS_ORIGIN` | Allowed frontend origin(s) | `http://localhost:4200` |
| `JWT_SECRET` | HMAC-SHA256 signing secret (use 32+ chars in staging/prod) | local dev fallback |
| `SQLITE_PATH` | SQLite file path | `./data/zepgo-dev.sqlite` |
| `DATABASE_URL` | Optional PostgreSQL URI for production migration | unset (uses SQLite) |

### 3. Start Backend & Frontend

```powershell
# Terminal 1 — Start Express + Socket.IO API server (port 4000)
cd zepgo-1\server
npm start

# Terminal 2 — Start Angular dev server with /api + /socket.io proxy (port 4200)
cd zepgo-1
npm start
```

Open **http://localhost:4200/** in your browser (resize below `768px` or use Chrome DevTools `Ctrl+Shift+M` for mobile view).

---

## Test Accounts (Demo Mode Only)

You can sign in with one click on `/login` (`Test Rider`, `Test Driver`, `Test Admin`), or register a new account on `/signup`:

| Role | Email | Password | Primary Route |
|---|---|---|---|
| **Rider** | `rider@zepgo.demo` | `demo1234` | `/rider`, `/trips`, `/profile` |
| **Driver** | `driver@zepgo.demo` | `demo1234` | `/driver` |
| **Admin** | `admin@zepgo.demo` | `demo1234` | `/admin` |

> Unregistered accounts are rejected (`401`) on login; users must sign up or use a test account.

---

## End-to-End Demo Flow

1. **Homepage (`/`):** Switch cities (`Ahmedabad, IN`, `Surat`, `Vadodara`, `Rajkot`, `Bhavnagar`, `Gandhinagar`), enter pickup/dropoff, click **See prices**, and continue into `/rider` (or click **Rider** directly).
2. **Rider Booking (`/rider`):**
   - Pick **Sedan**, **SUV**, **Reserve**, **Intercity**, or **Driver** on the interactive mock map.
   - Apply demo promo codes (`ZEPGO20` for ₹20 off or `GREEN50` for ₹50 off).
   - Select **UPI (Demo)**, **Card (Sandbox)**, or **Cash** — toggle **"Simulate payment failure"** to verify `402` failure handling & retry/Cash fallback.
   - Confirm ride to watch live automatic progression (`Driver assigned` → `Driver arrived` with **4-digit Trip PIN** → `Trip in progress` with synthetic GPS movement → `Trip completed`), test **Share Trip (Prototype)** / **Safety / SOS UI (Prototype)**, view the **Mock Adapter Receipt**, and submit a **1–5 star rating**.
3. **Driver Dashboard (`/driver`):** Sign in as `Test Driver`, toggle **Online / Offline**, accept/decline pending requests (atomic lock prevents double acceptance), mark **Arrived**, verify the rider's **4-digit PIN**, step synthetic GPS, and complete trips to record earnings.
4. **Admin Console (`/admin`):** Role-protected (`403` for non-admins). Inspect summary statistics, riders, approve/reject pending drivers, edit live vehicle category pricing, resolve support tickets, cancel active demo rides, and review safety & account-deletion logs.
5. **Privacy & Account Deletion (`/profile`, `/privacy`, `/delete-account`):** Toggle location/promo/analytics preferences and submit prototype account deletion requests.

---

## Running Tests & Production Build

```powershell
# Backend API integration tests (auth, RBAC, duplicate/race guards, payment sandbox, safety, admin)
cd zepgo-1\server
npm test

# Angular production build
cd zepgo-1
npx ng build --configuration production
```

---

## Known Limitations & Post-Sprint Next Steps

- **Map & GPS:** Uses deterministic mock city coordinates and synthetic GPS movement rather than a live Google Maps API key.
- **Payments:** Uses `MockPaymentSandboxAdapter`; live Razorpay keys are not bundled.
- **Legal Pages:** Privacy Policy, Terms, Cancellation/Refund, and Community Guidelines are **Review Drafts** requiring legal sign-off and confirmed retention timelines before public launch.
- **Production Hardening:** Migrate SQLite to managed PostgreSQL (`DATABASE_URL`), enforce real OTP/email verification, integrate live dispatch & emergency helplines, and obtain local transport permits before accepting commercial rides.

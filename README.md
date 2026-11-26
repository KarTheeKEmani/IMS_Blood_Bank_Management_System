# VitalFlow — Blood Bank Information Management System (IMS)

VitalFlow is a full-stack, enterprise-grade Blood Bank Information Management System that seamlessly integrates an interactive React + Vite frontend with an Express + Node.js + MongoDB backend.

---

## Architecture Overview

```
IMS Blood Bank/
├── backend/                   # Node.js + Express + Mongoose Backend
│   ├── config/                # Database connection (MongoDB)
│   ├── controllers/           # Auth, Donors, Inventory, Requests controllers
│   ├── middleware/            # JWT authentication & role-based access control
│   ├── models/                # User, Donor, BloodUnit, BloodInventory, BloodRequest, ColdChain, AuditLog
│   ├── routes/                # Express API routes (/api/*)
│   ├── seed.js                # Auto-seeder for initial clinical data & default users
│   └── server.js              # Server entry point with CORS & static build serving
├── src/                       # React 19 + TypeScript + Tailwind CSS Frontend
│   ├── components/            # Reusable UI & navigation components
│   ├── features/              # Modular views (Overview, Inventory, Requests, Donors, Cold-Chain, Compliance)
│   ├── pages/                 # LandingPage, AuthPage, DashboardPage
│   ├── services/              # BloodBankService (API integration & reactive state)
│   └── types/                 # Domain TypeScript interfaces
├── vite.config.ts             # Vite configuration with automatic /api proxy to backend
├── package.json               # Root scripts orchestrating full-stack dev via concurrently
├── start.bat                  # One-click Windows starter
└── start.sh                   # One-click Unix starter
```

---

## Quick Start (Combined Full-Stack Mode)

### 1. Ensure MongoDB is Running
MongoDB should be running locally (`mongodb://127.0.0.1:27017/bloodbank`).

### 2. Start Both Frontend and Backend Concurrently
From the project root:

```bash
npm run dev
```

*(or run `start.bat` on Windows / `./start.sh` on macOS/Linux)*

This will concurrently:
- Start the Express API server on **http://localhost:5000** (auto-seeds database on first launch).
- Start the Vite development server on **http://localhost:5173** with automatic reverse proxy for `/api/*`.

### 3. Open in Browser
Visit **http://localhost:5173** to access the application.

---

## Default Clinical Credentials

You can sign in with any of the pre-seeded accounts (or use the 1-click **Quick Access Profiles** in the Sign In interface):

| Role | Email | Password |
|---|---|---|
| **Supervisor** | `supervisor@vitalflow.med` | `password123` |
| **Chief Medical Officer** | `cmo@boston-health.org` | `password123` |
| **Hospital Triage Director** | `triage@massgeneral.org` | `password123` |
| **System Administrator** | `admin@vitalflow.med` | `password123` |
| **Clinical Staff** | `staff@vitalflow.med` | `password123` |

You can also switch to **Register Staff** in the auth page to create new accounts.

---

## API Endpoints Summary

- **Authentication**:
  - `POST /api/auth/register` — Create a new clinical staff account
  - `POST /api/auth/login` — Sign in and receive JWT token
  - `GET /api/auth/me` — Retrieve current authenticated user profile
- **Blood Inventory & Units**:
  - `GET /api/inventory/units` — Get all verified RFID blood units
  - `POST /api/inventory/units` — Register a newly collected & cleared blood bag
  - `PATCH /api/inventory/units/:id/reserve` — Reserve unit for emergency hospital order
  - `PATCH /api/inventory/units/:id/dispatch` — Dispatch unit to courier
  - `GET /api/inventory/metrics` — Aggregate operational metrics
  - `GET /api/inventory` — Blood group stock distribution
- **Hospital Demand Requests**:
  - `GET /api/requests` — View active orders across trauma network
  - `POST /api/requests` — Submit emergency/urgent demand request
  - `PATCH /api/requests/:id/allocate` — Cross-match & allocate units
  - `PATCH /api/requests/:id/status` — Update order fulfillment status
- **Donor Registry**:
  - `GET /api/donors` — Fetch registered blood donors
  - `POST /api/donors` — Register new donor with contact and medical clearance
- **Cold-Chain Telemetry**:
  - `GET /api/coldchain` — Live IoT sensor telemetry across vaults
- **Compliance & Audit**:
  - `GET /api/audit-logs` — Tamper-evident chain of custody audit trail
  - `POST /api/audit-logs` — Record clinical action log
- **System Health**:
  - `GET /api/health` — Verify API server status

---

## Building for Production

```bash
# Build the frontend production bundle
npm run build

# Start the standalone server (serves both API and production frontend)
npm run server
```

The production server at **http://localhost:5000** serves both the REST API and the compiled React SPA.

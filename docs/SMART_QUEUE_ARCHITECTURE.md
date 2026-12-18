# DineLoop Smart Queue — Architecture, Algorithm & Deployment Guide

## 1. Overview
**DineLoop Smart Queue** extends the DineLoop multi-tenant restaurant ecosystem with:
- Live restaurant wait-time discovery & cross-restaurant wait comparison.
- Remote virtual queue joining with unique monotonic tokens (`Q-101`, `EM-104`, etc.).
- Multi-factor server-side wait-time range estimation (`min..max` minutes).
- Real-time position & wait-time updates over WebSockets + push notifications via FCM provider adapter.
- Order-ahead pre-ordering tied to kitchen capacity and synchronized to the Kitchen Display System (KDS).
- Arrival confirmation, configurable no-show grace timers, and role-based Restaurant Host / Manager dashboard controls.

---

## 2. Module Topology
| Layer | Location | Purpose |
| :--- | :--- | :--- |
| **KMP Shared Engine** | `mobile/shared/` | Shared Smart Queue domain models, state-machine validator, and `SmartQueueEstimator` algorithm consumed by Android, iOS, and backend logic. |
| **Backend API (Ktor)** | `backend/` | REST + WebSocket server, PostgreSQL Flyway migration (`V1__smart_queue_schema.sql`), RBAC authorization guard, concurrency locks, Redis cache adapter, and FCM push adapter. |
| **Web / PWA & Staff Portal** | `src/` | 9 Customer Smart Queue routes (`/queue/*`) + Manager & Worker Smart Queue Console (`/staff/queue`), KDS pre-order sync (`/staff/kds`), and Dashboard KPIs (`/staff/dashboard`). |
| **Android App** | `mobile/android/` | Jetpack Compose Material 3 Smart Queue Discovery, Live Ticket, Pre-Order & Arrival Confirmation screens wired to `:shared`. |
| **iOS App** | `mobile/ios/` | SwiftUI Smart Queue screens (`SmartQueueViews.swift`) integrated into `DineLoopStore` and `MainTabView`. |

---

## 3. Smart Queue Wait-Time Estimation Algorithm
Implemented in `SmartQueueEstimator` (shared across KMP & Backend):
1. **Capacity Matching**: Filters restaurant tables where `seatingCapacity >= partySize`, prioritizing best-fit tables (`<= partySize + 2`) before larger fallback tables.
2. **Immediate Availability**: If a matching table is `AVAILABLE` and no earlier compatible group is ahead, wait time compresses to `0–5 mins`.
3. **Occupied & Turnover Modeling**: Examines `OCCUPIED` / `BILL_REQUESTED` tables, factoring elapsed seating duration vs. historical `avgTurnoverMinutes` and real table release timestamps.
4. **Groups Ahead**: Counts active `WAITING` / `REQUESTED` / `CALLED` groups ahead whose table capacity tier overlaps with the target party size.
5. **Upcoming Reservations**: Counts confirmed reservations within the next 45 minutes that claim compatible table inventory, reducing effective free turnover slots.
6. **Range Output**: Produces `[minMinutes, maxMinutes]` with explicit breakdown factors (`groupsAhead`, `matchingTablesFree`, `upcomingReservations`, `historicalTurnoverMinutes`), recalculating automatically on every join, accept, reject, cancel, seat, no-show, or table release event.

---

## 4. Environment Variables (`backend`)
| Variable | Default (Dev) | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | Ktor HTTP & WebSocket server port |
| `DATABASE_URL` | `jdbc:postgresql://localhost:5432/dineloop` | PostgreSQL JDBC URL |
| `DATABASE_USER` | `dineloop` | PostgreSQL user |
| `DATABASE_PASSWORD` | `dineloop_dev` | PostgreSQL password |
| `REDIS_URL` | `redis://localhost:6379` | Redis endpoint for cross-node pub/sub & queue coordination |
| `FCM_PROJECT_ID` | *(optional)* | Firebase project ID for FCM HTTP v1 notifications |
| `FCM_SERVER_KEY` | *(optional)* | FCM credentials / service account path |
| `DINELOOP_CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed frontend origins |

---

## 5. Setup, Testing & Deployment

### Local Infrastructure (PostgreSQL + Redis + Backend)
```bash
cd backend
docker compose up -d postgres redis
```

### Run Backend Unit & Integration Tests
```bash
cd backend
./gradlew test
```

### Run Backend Server
```bash
cd backend
./gradlew run
```

### Build Kotlin Multiplatform Shared & Android APK
```bash
cd mobile/android
./gradlew :shared:jvmTest :app:testDebugUnitTest :app:assembleDebug
```

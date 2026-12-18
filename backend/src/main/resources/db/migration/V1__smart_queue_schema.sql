-- DineLoop Smart Queue: PostgreSQL Migration V1
-- Multi-tenant isolated virtual queue, wait-time estimation, pre-orders, and table assignments.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Restaurants (Tenant & Branch configuration for Smart Queue)
CREATE TABLE restaurants (
    id                      VARCHAR(64) PRIMARY KEY,
    tenant_id               VARCHAR(64) NOT NULL,
    slug                    VARCHAR(120) NOT NULL UNIQUE,
    name                    VARCHAR(180) NOT NULL,
    branch_name             VARCHAR(180) NOT NULL,
    area                    VARCHAR(120) NOT NULL,
    city                    VARCHAR(120) NOT NULL,
    avg_turnover_minutes    INTEGER NOT NULL DEFAULT 42 CHECK (avg_turnover_minutes > 0),
    kitchen_capacity_limit  INTEGER NOT NULL DEFAULT 18 CHECK (kitchen_capacity_limit > 0),
    arrival_grace_minutes   INTEGER NOT NULL DEFAULT 10 CHECK (arrival_grace_minutes >= 2),
    auto_expire_minutes     INTEGER NOT NULL DEFAULT 120 CHECK (auto_expire_minutes >= 15),
    allow_pre_order         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_restaurants_tenant ON restaurants(tenant_id);
CREATE INDEX idx_restaurants_area ON restaurants(city, area);

-- 2. Restaurant Tables (Capacity, live occupancy, and turnover metadata)
CREATE TABLE restaurant_tables (
    id                      VARCHAR(64) PRIMARY KEY,
    tenant_id               VARCHAR(64) NOT NULL,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    table_code              VARCHAR(32) NOT NULL,
    seating_capacity        INTEGER NOT NULL CHECK (seating_capacity > 0),
    zone                    VARCHAR(32) NOT NULL DEFAULT 'INDOOR', -- INDOOR, OUTDOOR, BOOTH
    status                  VARCHAR(32) NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, OCCUPIED, RESERVED, HELD_FOR_QUEUE, BILL_REQUESTED
    occupied_since          TIMESTAMPTZ,
    estimated_free_at       TIMESTAMPTZ,
    qr_token                VARCHAR(128) NOT NULL UNIQUE,
    nfc_tag_id              VARCHAR(128),
    UNIQUE (restaurant_id, table_code)
);

CREATE INDEX idx_tables_restaurant_status ON restaurant_tables(restaurant_id, status);
CREATE INDEX idx_tables_capacity ON restaurant_tables(restaurant_id, seating_capacity);

-- 3. Queue Sessions (Daily / Shift virtual queue state & pause/resume control)
CREATE TABLE queue_sessions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               VARCHAR(64) NOT NULL,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    status                  VARCHAR(24) NOT NULL DEFAULT 'OPEN', -- OPEN, PAUSED, CLOSED
    pause_reason            VARCHAR(255),
    next_sequence_number    INTEGER NOT NULL DEFAULT 101,
    active_since            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at               TIMESTAMPTZ,
    updated_by_staff_id     VARCHAR(64),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_active_queue_session_per_restaurant
    ON queue_sessions(restaurant_id)
    WHERE status IN ('OPEN', 'PAUSED');

-- 4. Queue Tickets (Customer virtual queue entries with optimistic concurrency version)
CREATE TABLE queue_tickets (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               VARCHAR(64) NOT NULL,
    session_id              UUID NOT NULL REFERENCES queue_sessions(id) ON DELETE CASCADE,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    customer_id             VARCHAR(64) NOT NULL,
    customer_name           VARCHAR(160) NOT NULL,
    customer_phone          VARCHAR(32) NOT NULL,
    fcm_device_token        VARCHAR(512),
    queue_token             VARCHAR(24) NOT NULL,
    party_size              INTEGER NOT NULL CHECK (party_size BETWEEN 1 AND 24),
    seating_preference      VARCHAR(32) NOT NULL DEFAULT 'ANY',
    status                  VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
    -- REQUESTED, WAITING, CALLED, ARRIVAL_CONFIRMED, SEATED, REJECTED, CANCELLED, EXPIRED, NO_SHOW
    queue_position          INTEGER NOT NULL DEFAULT 0 CHECK (queue_position >= 0),
    estimated_wait_min      INTEGER NOT NULL DEFAULT 0,
    estimated_wait_max      INTEGER NOT NULL DEFAULT 0,
    notes                   TEXT,
    joined_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at             TIMESTAMPTZ,
    called_at               TIMESTAMPTZ,
    arrival_deadline_at     TIMESTAMPTZ,
    arrival_confirmed_at    TIMESTAMPTZ,
    seated_at               TIMESTAMPTZ,
    expires_at              TIMESTAMPTZ NOT NULL,
    ended_at                TIMESTAMPTZ,
    version                 INTEGER NOT NULL DEFAULT 1,
    UNIQUE (session_id, queue_token)
);

CREATE INDEX idx_tickets_restaurant_status ON queue_tickets(restaurant_id, status, joined_at);
CREATE INDEX idx_tickets_customer ON queue_tickets(customer_id, joined_at DESC);
-- Prevent a customer holding duplicate active tickets at the same restaurant concurrently
CREATE UNIQUE INDEX uq_one_active_ticket_per_customer_restaurant
    ON queue_tickets(restaurant_id, customer_id)
    WHERE status IN ('REQUESTED', 'WAITING', 'CALLED', 'ARRIVAL_CONFIRMED');

-- 5. Queue Events (Immutable audit log for all state transitions & notifications)
CREATE TABLE queue_events (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               VARCHAR(64) NOT NULL,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    ticket_id               UUID REFERENCES queue_tickets(id) ON DELETE CASCADE,
    event_type              VARCHAR(64) NOT NULL,
    actor_type              VARCHAR(32) NOT NULL, -- CUSTOMER, STAFF, SYSTEM
    actor_id                VARCHAR(64) NOT NULL,
    previous_status         VARCHAR(32),
    new_status              VARCHAR(32),
    payload_json            JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_queue_events_ticket ON queue_events(ticket_id, created_at DESC);
CREATE INDEX idx_queue_events_restaurant ON queue_events(restaurant_id, created_at DESC);

-- 6. Wait-Time Estimates (Snapshot history for analytics and customer notification diffs)
CREATE TABLE wait_time_estimates (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               VARCHAR(64) NOT NULL,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    ticket_id               UUID REFERENCES queue_tickets(id) ON DELETE CASCADE,
    party_size              INTEGER NOT NULL,
    groups_ahead            INTEGER NOT NULL,
    matching_tables_total   INTEGER NOT NULL,
    matching_tables_free    INTEGER NOT NULL,
    historical_turnover_min INTEGER NOT NULL,
    upcoming_reservations   INTEGER NOT NULL DEFAULT 0,
    min_wait_minutes        INTEGER NOT NULL,
    max_wait_minutes        INTEGER NOT NULL,
    trigger_reason          VARCHAR(64) NOT NULL,
    calculated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_wait_estimates_ticket ON wait_time_estimates(ticket_id, calculated_at DESC);

-- 7. Pre-Orders (Order-ahead linked to a Virtual Queue Ticket & Kitchen KDS capacity)
CREATE TABLE pre_orders (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               VARCHAR(64) NOT NULL,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    ticket_id               UUID NOT NULL REFERENCES queue_tickets(id) ON DELETE CASCADE,
    order_number            VARCHAR(32) NOT NULL UNIQUE,
    status                  VARCHAR(32) NOT NULL DEFAULT 'QUEUED_FOR_KITCHEN',
    -- DRAFT, QUEUED_FOR_KITCHEN, SENT_TO_KDS, PREPARING, READY, SERVED, CANCELLED
    subtotal_paise          INTEGER NOT NULL CHECK (subtotal_paise >= 0),
    gst_paise               INTEGER NOT NULL CHECK (gst_paise >= 0),
    total_paise             INTEGER NOT NULL CHECK (total_paise >= 0),
    payment_method          VARCHAR(32) NOT NULL, -- UPI, CARD, PAY_AT_TABLE
    payment_status          VARCHAR(24) NOT NULL DEFAULT 'PENDING', -- PENDING, PAID, REFUNDED
    special_instructions    TEXT,
    released_to_kds_at      TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pre_orders_ticket ON pre_orders(ticket_id);
CREATE INDEX idx_pre_orders_restaurant_status ON pre_orders(restaurant_id, status);

-- 8. Pre-Order Items (Immutable purchase-time snapshot per item)
CREATE TABLE pre_order_items (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pre_order_id            UUID NOT NULL REFERENCES pre_orders(id) ON DELETE CASCADE,
    menu_item_id            VARCHAR(64) NOT NULL,
    item_name               VARCHAR(180) NOT NULL,
    kitchen_station         VARCHAR(64) NOT NULL,
    unit_price_paise        INTEGER NOT NULL CHECK (unit_price_paise >= 0),
    quantity                INTEGER NOT NULL CHECK (quantity > 0),
    modifiers_summary       TEXT NOT NULL DEFAULT '',
    prep_minutes            INTEGER NOT NULL DEFAULT 10
);

CREATE INDEX idx_pre_order_items_order ON pre_order_items(pre_order_id);

-- 9. Table Assignments (Explicit mapping when host assigns a table to a called/arrived ticket)
CREATE TABLE table_assignments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               VARCHAR(64) NOT NULL,
    restaurant_id           VARCHAR(64) NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    ticket_id               UUID NOT NULL REFERENCES queue_tickets(id) ON DELETE CASCADE,
    table_id                VARCHAR(64) NOT NULL REFERENCES restaurant_tables(id) ON DELETE RESTRICT,
    assigned_by_staff_id    VARCHAR(64) NOT NULL,
    assigned_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    confirmed_at            TIMESTAMPTZ,
    released_at             TIMESTAMPTZ,
    status                  VARCHAR(24) NOT NULL DEFAULT 'HELD', -- HELD, SEATED, RELEASED, CANCELLED
    UNIQUE (ticket_id, status)
);

CREATE INDEX idx_table_assignments_table ON table_assignments(table_id, status);

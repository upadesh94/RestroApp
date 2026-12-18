"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CalendarClock,
  Check,
  ChefHat,
  Clock,
  CreditCard,
  IndianRupee,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { formatElapsedMins, formatINR } from "@/lib/formatting";
import { isActiveQueueStatus } from "@/lib/smartQueueEngine";

const HOURLY_REVENUE = [
  { label: "11a", val: 3200 },
  { label: "1p", val: 8400 },
  { label: "3p", val: 5600 },
  { label: "5p", val: 7100 },
  { label: "7p", val: 12900 },
  { label: "9p", val: 16400 },
];

export function RestaurantDashboardScreen() {
  const {
    orders,
    waiterRequests,
    updateWaiterRequest,
    menuItems,
    menuAvailability,
    toggleItemAvailability,
    managedTables,
    ingredients,
    reservations,
    staffMembers,
    activeStaffRole,
    activeStaffRestaurantId,
    queueSessions,
    queueTickets,
  } = useDineLoop();

  const restaurant =
    RESTAURANTS.find((r) => r.id === activeStaffRestaurantId) || RESTAURANTS[0];

  const outletTables = useMemo(
    () => managedTables.filter((t) => t.restaurantId === restaurant.id),
    [managedTables, restaurant.id]
  );

  const outletMenu = useMemo(
    () => menuItems.filter((m) => m.restaurantId === restaurant.id),
    [menuItems, restaurant.id]
  );

  const lowStockItems = useMemo(
    () =>
      ingredients.filter(
        (ing) =>
          ing.restaurantId === restaurant.id && ing.stockQty <= ing.minLevel
      ),
    [ingredients, restaurant.id]
  );

  const metrics = useMemo(() => {
    const validOrders = orders.filter(
      (o) => o.restaurantId === restaurant.id && o.status !== "cancelled"
    );
    const baseSales = restaurant.id === "rest-ember" ? 34280 : 21900;
    const liveSales = validOrders.reduce((s, o) => s + o.total, 0);
    const totalSales = baseSales + liveSales;
    const pendingCount = validOrders.filter(
      (o) => o.status !== "completed" && o.status !== "served"
    ).length;
    const avgOrder = Math.round(totalSales / (38 + validOrders.length));
    return {
      totalSales,
      pendingCount,
      avgOrder,
      totalOrdersCount: 38 + validOrders.length,
    };
  }, [orders, restaurant.id]);

  const maxRev = Math.max(...HOURLY_REVENUE.map((h) => h.val));
  const onShiftStaff = staffMembers.filter((s) => s.onShift).length;
  const upcomingReservations = reservations.filter(
    (r) => r.restaurantId === restaurant.id && r.status === "confirmed"
  ).length;
  const queueSession = queueSessions.find(
    (s) => s.restaurantId === restaurant.id
  );
  const activeQueueCount = queueTickets.filter(
    (t) => t.restaurantId === restaurant.id && isActiveQueueStatus(t.status)
  ).length;
  const requestedQueueCount = queueTickets.filter(
    (t) => t.restaurantId === restaurant.id && t.status === "REQUESTED"
  ).length;
  const preOrdersCount = queueTickets.filter(
    (t) =>
      t.restaurantId === restaurant.id &&
      isActiveQueueStatus(t.status) &&
      t.preOrder
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {activeStaffRole} Console • {restaurant.name} ({restaurant.branches[0].name})
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Restaurant Operations Hub
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/staff/kds"
            className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
          >
            <ChefHat className="h-3.5 w-3.5" />
            Kitchen KDS
          </Link>
          <Link
            href="/staff/pos"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <CreditCard className="h-3.5 w-3.5" />
            POS Terminal
          </Link>
          <Link
            href="/staff/tables"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Utensils className="h-3.5 w-3.5" />
            Floor & QR
          </Link>
          <Link
            href="/staff/queue"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border-[var(--accent-primary)]/40 text-[var(--accent-primary)]"
          >
            <Clock className="h-3.5 w-3.5" />
            Smart Queue ({activeQueueCount})
          </Link>
        </div>
      </div>

      {/* Smart Queue Live Operations Banner */}
      <section className="dl-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border border-[var(--accent-primary)]/30">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold">DineLoop Smart Queue</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  queueSession?.status === "OPEN"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {queueSession?.status ?? "OPEN"}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {activeQueueCount} active parties • {requestedQueueCount} pending host approval •{" "}
              {preOrdersCount} queue pre-orders synced
            </p>
          </div>
        </div>
        <Link
          href="/staff/queue"
          className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
        >
          Manage Queue & Tables
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            label: "Today's Sales",
            value: formatINR(metrics.totalSales),
            sub: "+18.4% vs last Tue",
            icon: IndianRupee,
          },
          {
            label: "Live / Pending Orders",
            value: String(metrics.pendingCount),
            sub: `${metrics.totalOrdersCount} orders today`,
            icon: ShoppingBag,
          },
          {
            label: "Average Order Value",
            value: formatINR(metrics.avgOrder),
            sub: `${onShiftStaff} staff on shift`,
            icon: TrendingUp,
          },
          {
            label: "Active Tables & Bookings",
            value: `${
              outletTables.filter((t) => t.status !== "available").length
            } / ${outletTables.length}`,
            sub: `${upcomingReservations} confirmed bookings`,
            icon: Users,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="dl-card rounded-3xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span className="font-semibold">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>
              <div className="font-mono text-2xl font-extrabold">
                {kpi.value}
              </div>
              <div className="text-[11px] text-emerald-500 font-medium">
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue Trend Chart */}
        <section className="lg:col-span-7 dl-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold">Today&apos;s Revenue Flow</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {restaurant.branches[0].name} • Dine-in + Takeaway + QR
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-500">
              <ArrowUpRight className="h-3.5 w-3.5" />
              Peak 7–9 PM
            </span>
          </div>

          <div className="h-48 flex items-end gap-3 pt-4">
            {HOURLY_REVENUE.map((bar) => {
              const pct = Math.round((bar.val / maxRev) * 100);
              return (
                <div
                  key={bar.label}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    ₹{(bar.val / 1000).toFixed(1)}k
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end rounded-2xl bg-[var(--bg-surface-elevated)]/60 p-1">
                    <div
                      className="w-full rounded-xl bg-[var(--accent-primary)] transition-all duration-500"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Waiter Assistance Queue */}
        <section className="lg:col-span-5 dl-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[var(--accent-primary)]" />
              Waiter Service Queue
            </h2>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              {waiterRequests.filter((w) => w.status !== "resolved").length} open
            </span>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {waiterRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 text-[11px] font-mono font-bold text-[var(--accent-primary)]">
                      {req.tableCode}
                    </span>
                    <span className="text-sm font-bold">{req.type}</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {req.restaurantName} • {formatElapsedMins(req.createdAt)}
                  </div>
                </div>

                {req.status === "resolved" ? (
                  <span className="text-xs font-bold text-emerald-500 inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> Done
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5">
                    {req.status === "pending" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateWaiterRequest(req.id, "acknowledged")
                        }
                        className="dl-pill rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      >
                        Ack
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateWaiterRequest(req.id, "resolved")}
                      className="dl-btn-primary rounded-full px-3 py-1 text-xs font-bold"
                    >
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Table Layout & Quick Menu Availability / Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 dl-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">Live Table Floor</h2>
            <Link
              href="/staff/tables"
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
            >
              Manage Tables & QR →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {outletTables.map((t) => {
              const badgeColor =
                t.status === "occupied"
                  ? "bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/35"
                  : t.status === "bill_requested"
                  ? "bg-amber-500/15 text-amber-400 border-amber-500/35"
                  : "bg-emerald-500/15 text-emerald-500 border-emerald-500/35";
              return (
                <Link
                  key={t.id}
                  href="/staff/tables"
                  className={`rounded-2xl border p-3.5 space-y-1.5 transition hover:scale-[1.02] ${badgeColor}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-extrabold">
                      {t.code}
                    </span>
                    <span className="text-[11px] font-semibold">
                      {t.seats} seats
                    </span>
                  </div>
                  <div className="text-xs font-bold capitalize">
                    {t.status.replaceAll("_", " ")}
                  </div>
                  <div className="text-[11px] opacity-80">
                    Waiter: {t.waiterName}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 dl-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[var(--accent-primary)]" />
              Quick Stock & Menu Toggle
            </h2>
            <Link
              href="/staff/operations"
              className="inline-flex items-center gap-1 text-[11px] text-amber-400 font-semibold hover:underline"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {lowStockItems.length} Low Stock Alerts
            </Link>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {outletMenu.map((item) => {
              const inStock = menuAvailability[item.id] ?? item.isAvailable;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-bold">{item.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {item.station} • {formatINR(item.price)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      inStock
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-rose-500/15 text-rose-500"
                    }`}
                  >
                    {inStock ? "In Stock" : "Sold Out"}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="pt-1 flex flex-wrap gap-2">
            <Link
              href="/staff/menu"
              className="dl-pill rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              + Add / Edit Dishes
            </Link>
            <Link
              href="/staff/team"
              className="dl-pill rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              Manage Staff Shifts ({onShiftStaff})
            </Link>
            <Link
              href="/staff/operations"
              className="dl-pill inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Reservations ({upcomingReservations})
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

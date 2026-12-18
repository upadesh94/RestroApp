"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Printer,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { isActiveQueueStatus } from "@/lib/smartQueueEngine";
import { KitchenStation, OrderStatus } from "@/types/models";

const STATIONS: ("All" | KitchenStation)[] = [
  "All",
  "Grill & Mains",
  "Coffee & Bar",
  "Bakery & Sides",
];

function formatTimer(iso: string, nowMs: number): { label: string; isDelayed: boolean } {
  const diffSec = Math.max(
    0,
    Math.floor((nowMs - new Date(iso).getTime()) / 1000)
  );
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return {
    label: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
    isDelayed: mins >= 10,
  };
}

export function KitchenDisplayScreen() {
  const {
    orders,
    updateOrderStatus,
    toggleOrderItemPrepared,
    showToast,
    queueTickets,
    queueSessions,
    activeStaffRestaurantId,
    sendQueuePreOrderToKitchen,
  } = useDineLoop();

  const [stationFilter, setStationFilter] = useState<"All" | KitchenStation>(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<"active" | "completed">(
    "active"
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const iv = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const isDone =
        ord.status === "served" ||
        ord.status === "completed" ||
        ord.status === "cancelled";
      if (statusFilter === "active" && isDone) return false;
      if (statusFilter === "completed" && !isDone) return false;

      if (stationFilter !== "All") {
        return ord.items.some((i) => i.station === stationFilter);
      }
      return true;
    });
  }, [orders, stationFilter, statusFilter]);

  const nextStatusAction = (
    status: OrderStatus
  ): { next: OrderStatus; label: string } | null => {
    if (status === "placed" || status === "accepted" || status === "sent_to_kitchen") {
      return { next: "preparing", label: "Start Preparing" };
    }
    if (status === "preparing") {
      return { next: "ready", label: "Mark Ready" };
    }
    if (status === "ready") {
      return { next: "served", label: "Mark Served" };
    }
    return null;
  };

  const activeSession = queueSessions.find(
    (s) => s.restaurantId === activeStaffRestaurantId
  );
  const queuedPreOrderTickets = queueTickets.filter(
    (t) =>
      t.restaurantId === activeStaffRestaurantId &&
      isActiveQueueStatus(t.status) &&
      t.preOrder
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-5">
      {/* KDS Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            <ChefHat className="h-4 w-4" />
            Kitchen Display System (KDS) • Real-Time Sync
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Active Kitchen Queue ({filteredOrders.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => showToast("Sound alert test: New KOT chime played")}
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
          >
            <Volume2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Audio Alerts On
          </button>
          <div className="flex rounded-full bg-[var(--bg-surface-elevated)] p-1 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setStatusFilter("active")}
              className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                statusFilter === "active"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Active Queue
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("completed")}
              className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                statusFilter === "completed"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              History
            </button>
          </div>
        </div>
      </div>

      {/* Station Routing Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATIONS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStationFilter(st)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              stationFilter === st
                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                : "dl-pill hover:border-[var(--border-strong)]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Smart Queue Pre-Order Hold & Kitchen Sync Strip */}
      {queuedPreOrderTickets.length > 0 && (
        <section className="dl-card rounded-3xl p-4 space-y-3 border border-[var(--accent-primary)]/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
              <h2 className="text-sm font-extrabold">
                Smart Queue Order-Ahead Sync ({queuedPreOrderTickets.length})
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>
                Capacity: {activeSession?.activeKitchenOrders ?? 0}/
                {activeSession?.kitchenCapacityLimit ?? 16}
              </span>
              <Link
                href="/staff/queue"
                className="dl-pill rounded-full px-3 py-1 font-semibold"
              >
                Host Console
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {queuedPreOrderTickets.map((qt) => (
              <div
                key={qt.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-sm font-extrabold">
                      {qt.queueToken} • {qt.customerName}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Party of {qt.partySize} • {qt.status} •{" "}
                      {qt.preOrder!.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </div>
                  </div>
                  <span className="rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                    {qt.preOrder!.status.replaceAll("_", " ")}
                  </span>
                </div>
                {qt.preOrder!.status === "QUEUED_FOR_KITCHEN" && (
                  <button
                    type="button"
                    onClick={() => sendQueuePreOrderToKitchen(qt.id)}
                    className="dl-btn-primary rounded-full py-1.5 text-[11px] font-bold"
                  >
                    Fire to Kitchen Tickets
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tickets Grid */}
      {filteredOrders.length === 0 ? (
        <div className="dl-card rounded-3xl p-10 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <div className="text-base font-bold">Kitchen Queue Clear</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Place a new customer order to watch it appear here instantaneously.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((ord) => {
            const timer = formatTimer(ord.createdAt, nowMs);
            const action = nextStatusAction(ord.status);

            const statusColor =
              ord.status === "ready"
                ? "border-emerald-500/60"
                : ord.status === "preparing"
                ? "border-[var(--accent-primary)]/60"
                : timer.isDelayed
                ? "border-rose-500/70"
                : "border-[var(--border-subtle)]";

            return (
              <div
                key={ord.id}
                className={`dl-card rounded-3xl p-4 flex flex-col justify-between gap-4 border-2 ${statusColor}`}
              >
                <div className="space-y-3">
                  {/* Ticket Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-extrabold">
                          {ord.orderNumber}
                        </span>
                        <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-primary)]">
                          {ord.tableCode ? `Table ${ord.tableCode}` : ord.channel}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {ord.restaurantName} • {ord.customerName}
                      </div>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-mono font-bold ${
                        timer.isDelayed && ord.status !== "ready"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                      }`}
                    >
                      {timer.isDelayed && ord.status !== "ready" ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {timer.label}
                    </div>
                  </div>

                  {/* Status Pill */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-1 font-bold uppercase tracking-wider text-[10px]">
                      <Flame className="h-3 w-3 text-[var(--accent-primary)]" />
                      {ord.status.replaceAll("_", " ")}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        showToast(`Printed KOT for ${ord.orderNumber}`)
                      }
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 text-[11px]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      KOT
                    </button>
                  </div>

                  {/* Item Checkboxes */}
                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    {ord.items
                      .filter(
                        (it) =>
                          stationFilter === "All" || it.station === stationFilter
                      )
                      .map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleOrderItemPrepared(ord.id, item.id)}
                          className={`w-full text-left rounded-2xl border px-3 py-2.5 transition flex items-start gap-2.5 ${
                            item.isPrepared
                              ? "border-emerald-500/40 bg-emerald-500/10 opacity-75"
                              : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45"
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 mt-0.5 shrink-0 ${
                              item.isPrepared
                                ? "text-emerald-500"
                                : "text-[var(--text-muted)]"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-sm font-bold ${
                                item.isPrepared ? "line-through" : ""
                              }`}
                            >
                              {item.quantity} × {item.name}
                            </div>
                            {item.selectedOptionsSummary.length > 0 && (
                              <div className="text-[11px] text-[var(--text-secondary)]">
                                {item.selectedOptionsSummary.join(", ")}
                              </div>
                            )}
                            {item.specialInstructions && (
                              <div className="text-[11px] font-semibold text-amber-400 mt-0.5">
                                Note: {item.specialInstructions}
                              </div>
                            )}
                            <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                              {item.station} • Diner: {item.addedByName}
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                  {action && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(ord.id, action.next)}
                      className="dl-btn-primary flex-1 rounded-full py-2.5 text-xs font-bold"
                    >
                      {action.label}
                    </button>
                  )}
                  {statusFilter === "active" && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(ord.id, "cancelled")}
                      className="dl-pill rounded-full px-3 py-2.5 text-xs font-semibold text-rose-400 hover:border-rose-400"
                    >
                      Cancel
                    </button>
                  )}
                  <Link
                    href={`/orders/${ord.id}`}
                    className="dl-pill rounded-full px-3.5 py-2.5 text-xs font-semibold"
                  >
                    Track
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

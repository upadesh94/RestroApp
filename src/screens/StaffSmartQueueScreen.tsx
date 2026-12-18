"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { formatElapsedMins, formatINR } from "@/lib/formatting";

export function StaffSmartQueueScreen() {
  const {
    activeStaffRestaurantId,
    activeStaffRole,
    queueSessions,
    queueTickets,
    queueEvents,
    managedTables,
    acceptQueueTicket,
    rejectQueueTicket,
    assignTableAndCallTicket,
    seatQueueParty,
    markQueueNoShow,
    toggleQueuePause,
    updateQueuePolicy,
    releaseManagedTable,
    sendQueuePreOrderToKitchen,
  } = useDineLoop();

  const restaurant =
    RESTAURANTS.find((r) => r.id === activeStaffRestaurantId) || RESTAURANTS[0];

  const session =
    queueSessions.find((s) => s.restaurantId === restaurant.id) ||
    queueSessions[0];

  const [selectedTables, setSelectedTables] = useState<Record<string, string>>(
    {}
  );
  const [pauseReason, setPauseReason] = useState("Kitchen rush (15m)");
  const [graceDraft, setGraceDraft] = useState(
    String(session.arrivalGraceMinutes)
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const outletTickets = useMemo(
    () => queueTickets.filter((t) => t.restaurantId === restaurant.id),
    [queueTickets, restaurant.id]
  );

  const incomingRequests = useMemo(
    () =>
      outletTickets
        .filter((t) => t.status === "REQUESTED")
        .sort(
          (a, b) =>
            new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
        ),
    [outletTickets]
  );

  const activeQueue = useMemo(
    () =>
      outletTickets
        .filter(
          (t) =>
            t.status === "WAITING" ||
            t.status === "CALLED" ||
            t.status === "ARRIVAL_CONFIRMED"
        )
        .sort(
          (a, b) =>
            new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
        ),
    [outletTickets]
  );

  const outletTables = useMemo(
    () => managedTables.filter((t) => t.restaurantId === restaurant.id),
    [managedTables, restaurant.id]
  );

  const availableTables = outletTables.filter((t) => t.status === "available");

  const seatedHistory = outletTickets.filter((t) => t.status === "SEATED");
  const noShowCount = outletTickets.filter(
    (t) => t.status === "NO_SHOW"
  ).length;
  const avgActualWaitMins =
    seatedHistory.length > 0
      ? Math.round(
          seatedHistory.reduce((sum, t) => {
            if (!t.seatedAt) return sum + 12;
            return (
              sum +
              Math.max(
                1,
                (new Date(t.seatedAt).getTime() -
                  new Date(t.joinedAt).getTime()) /
                  60_000
              )
            );
          }, 0) / seatedHistory.length
        )
      : Math.round(session.avgTurnoverMinutes * 0.42);

  const isPaused = session.status !== "OPEN";
  const recentEvents = queueEvents
    .filter((e) => e.restaurantId === restaurant.id)
    .slice(0, 10);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      {/* Header & Pause/Resume Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {activeStaffRole} Smart Queue Host Console • {restaurant.name}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Virtual Queue & Pre-Order Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isPaused && (
            <input
              type="text"
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
              placeholder="Pause reason..."
              className="dl-pill rounded-full px-3.5 py-2 text-xs w-44 focus:outline-none"
            />
          )}
          <button
            type="button"
            onClick={() =>
              toggleQueuePause(restaurant.id, !isPaused, pauseReason)
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
              isPaused
                ? "bg-emerald-600 text-white"
                : "bg-amber-500 text-black"
            }`}
          >
            {isPaused ? (
              <>
                <PlayCircle className="h-4 w-4" />
                Resume Queue
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4" />
                Pause Queue
              </>
            )}
          </button>

          <Link
            href="/staff/kds"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <ChefHat className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            KDS ({session.activeKitchenOrders}/{session.kitchenCapacityLimit})
          </Link>
        </div>
      </div>

      {/* Analytics Strip + Policy */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Incoming Requests", val: String(incomingRequests.length) },
          { label: "Active Queue", val: String(activeQueue.length) },
          { label: "Free Tables", val: `${availableTables.length}/${outletTables.length}` },
          { label: "Avg Wait Analytics", val: `${avgActualWaitMins} min` },
          { label: "No-Shows Today", val: String(noShowCount) },
        ].map((kpi) => (
          <div key={kpi.label} className="dl-card rounded-2xl p-3.5">
            <div className="text-[11px] text-[var(--text-muted)] font-semibold">
              {kpi.label}
            </div>
            <div className="font-mono text-2xl font-extrabold mt-1">
              {kpi.val}
            </div>
          </div>
        ))}
      </section>

      {actionError && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-3.5 flex items-center justify-between text-xs font-semibold text-rose-400">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" />
            {actionError}
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Incoming Requests + Active Queue */}
        <div className="lg:col-span-8 space-y-5">
          {/* Incoming Queue Requests */}
          <section className="dl-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--accent-primary)]" />
                Incoming Queue Requests ({incomingRequests.length})
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Accept or decline before entering live queue
              </span>
            </div>

            {incomingRequests.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-3">
                No pending requests right now.
              </p>
            ) : (
              <div className="space-y-2.5">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface-elevated)]/60 p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[var(--accent-primary)]">
                          {req.queueToken}
                        </span>
                        <span className="text-sm font-bold">
                          {req.customerName}
                        </span>
                        <span className="dl-pill rounded-full px-2 py-0.5 text-[11px] font-semibold">
                          {req.partySize} guests • {req.seatingPreference}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {req.customerPhone} • Est. {req.estimatedWaitMin}–
                        {req.estimatedWaitMax}m • {formatElapsedMins(req.joinedAt)}
                      </div>
                      {req.notes && (
                        <div className="text-[11px] italic text-amber-400 mt-0.5">
                          Note: {req.notes}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          rejectQueueTicket(req.id, "Host declined due to capacity")
                        }
                        className="dl-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-400"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => acceptQueueTicket(req.id)}
                        className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accept
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Active Waiting / Called / Arrived Queue */}
          <section className="dl-card rounded-3xl p-5 space-y-3">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--accent-primary)]" />
              Active Virtual Queue ({activeQueue.length})
            </h2>

            {activeQueue.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-4">
                Queue is currently clear.
              </p>
            ) : (
              <div className="space-y-3">
                {activeQueue.map((tkt) => {
                  const compatibleTables = availableTables.filter(
                    (tb) => tb.seats >= tkt.partySize
                  );
                  const chosenTableId =
                    selectedTables[tkt.id] || compatibleTables[0]?.id || "";

                  return (
                    <div
                      key={tkt.id}
                      className={`rounded-2xl border p-4 space-y-3 ${
                        tkt.status === "ARRIVAL_CONFIRMED"
                          ? "border-emerald-500/60 bg-emerald-500/5"
                          : tkt.status === "CALLED"
                          ? "border-amber-500/60 bg-amber-500/5"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-base font-extrabold">
                              {tkt.queuePosition > 0 ? `#${tkt.queuePosition}` : "READY"}
                            </span>
                            <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--accent-primary)]">
                              {tkt.queueToken}
                            </span>
                            <span className="text-sm font-bold">
                              {tkt.customerName} ({tkt.partySize}p)
                            </span>
                            <span className="dl-pill rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase">
                              {tkt.status.replaceAll("_", " ")}
                            </span>
                          </div>

                          <div className="text-xs text-[var(--text-secondary)] mt-1">
                            Est. {tkt.estimatedWaitMin}–{tkt.estimatedWaitMax}m •{" "}
                            {tkt.seatingPreference} • {tkt.customerPhone}
                            {tkt.assignedTableCode && (
                              <>
                                {" "}
                                • Assigned{" "}
                                <strong className="text-[var(--text-primary)]">
                                  Table {tkt.assignedTableCode}
                                </strong>
                              </>
                            )}
                          </div>
                        </div>

                        <Link
                          href={`/queue/ticket/${tkt.id}`}
                          className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          Customer Pass →
                        </Link>
                      </div>

                      {/* Pre-Order Attached */}
                      {tkt.preOrder && (
                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-mono font-bold text-emerald-500">
                              {tkt.preOrder.orderNumber}
                            </span>{" "}
                            •{" "}
                            {tkt.preOrder.items
                              .map((i) => `${i.quantity}× ${i.name}`)
                              .join(", ")}{" "}
                            ({formatINR(tkt.preOrder.total)} •{" "}
                            {tkt.preOrder.status.replaceAll("_", " ")})
                          </div>
                          {tkt.preOrder.status === "QUEUED_FOR_KITCHEN" && (
                            <button
                              type="button"
                              onClick={() => sendQueuePreOrderToKitchen(tkt.id)}
                              className="dl-btn-primary rounded-full px-3 py-1 text-[11px] font-bold"
                            >
                              Fire Pre-Order to KDS
                            </button>
                          )}
                        </div>
                      )}

                      {/* Host Actions */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {tkt.status === "WAITING" && (
                          <>
                            {compatibleTables.length > 0 ? (
                              <>
                                <select
                                  value={chosenTableId}
                                  onChange={(e) =>
                                    setSelectedTables((prev) => ({
                                      ...prev,
                                      [tkt.id]: e.target.value,
                                    }))
                                  }
                                  className="dl-pill rounded-full px-3 py-1.5 text-xs font-semibold"
                                >
                                  {compatibleTables.map((tb) => (
                                    <option
                                      key={tb.id}
                                      value={tb.id}
                                      className="text-black"
                                    >
                                      {tb.code} ({tb.seats} seats)
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = assignTableAndCallTicket(
                                      tkt.id,
                                      chosenTableId
                                    );
                                    if (!res.ok) setActionError(res.error || "Failed");
                                    else setActionError(null);
                                  }}
                                  className="dl-btn-primary rounded-full px-4 py-1.5 text-xs font-bold"
                                >
                                  Assign Table & Call
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-amber-400 font-semibold">
                                Waiting for {tkt.partySize}+ seat table release
                              </span>
                            )}
                          </>
                        )}

                        {(tkt.status === "CALLED" ||
                          tkt.status === "ARRIVAL_CONFIRMED") && (
                          <>
                            <button
                              type="button"
                              onClick={() => seatQueueParty(tkt.id)}
                              className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Seat Party
                            </button>
                            <button
                              type="button"
                              onClick={() => markQueueNoShow(tkt.id)}
                              className="dl-pill rounded-full px-3 py-1.5 text-xs font-semibold text-rose-400"
                            >
                              Mark No-Show
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Table Release Control + Grace Policies + Audit Events */}
        <div className="lg:col-span-4 space-y-5">
          {/* Table Release Controls (Directly triggers Smart Queue Wait Recalc!) */}
          <section className="dl-card rounded-3xl p-5 space-y-3">
            <h2 className="text-sm font-extrabold">
              Table Availability & Turnover Release
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Releasing an occupied table automatically recalculates queue wait times and pushes alerts.
            </p>
            <div className="space-y-2">
              {outletTables.map((tb) => (
                <div
                  key={tb.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 px-3 py-2 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-extrabold">{tb.code}</span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({tb.seats}s)
                    </span>{" "}
                    •{" "}
                    <span className="capitalize font-semibold">
                      {tb.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  {tb.status !== "available" ? (
                    <button
                      type="button"
                      onClick={() => releaseManagedTable(tb.id)}
                      className="dl-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-emerald-500"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Release
                    </button>
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-500">
                      Free
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Configurable Grace & Expiry Policies */}
          <section className="dl-card rounded-3xl p-5 space-y-3">
            <h2 className="text-sm font-extrabold">
              No-Show & Arrival Grace Policy
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={2}
                max={30}
                value={graceDraft}
                onChange={(e) => setGraceDraft(e.target.value)}
                className="dl-pill rounded-xl px-3 py-2 text-xs font-mono w-20"
              />
              <span className="text-xs text-[var(--text-secondary)]">
                mins arrival grace
              </span>
              <button
                type="button"
                onClick={() =>
                  updateQueuePolicy(
                    restaurant.id,
                    Number(graceDraft) || 10,
                    session.autoExpireMinutes
                  )
                }
                className="dl-btn-primary rounded-full px-3.5 py-1.5 text-xs font-bold ml-auto"
              >
                Save
              </button>
            </div>
          </section>

          {/* Audit Events */}
          <section className="dl-card rounded-3xl p-5 space-y-2.5">
            <h2 className="text-sm font-extrabold">Live Queue Audit Events</h2>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {recentEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="text-[11px] rounded-xl bg-[var(--bg-surface-elevated)]/50 px-3 py-2"
                >
                  <div className="font-semibold">{ev.message}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {ev.actorType} • {formatElapsedMins(ev.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

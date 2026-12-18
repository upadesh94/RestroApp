"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  CheckCircle2,
  GitMerge,
  Nfc,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { ManagedTable } from "@/types/models";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { formatINR } from "@/lib/formatting";

export function TableFloorManagementScreen() {
  const {
    activeStaffRestaurantId,
    managedTables,
    orders,
    staffMembers,
    createTable,
    regenerateTableToken,
    assignTableWaiter,
    mergeTables,
    closeTableSession,
    transferTableOrder,
  } = useDineLoop();

  const restaurant =
    RESTAURANTS.find((r) => r.id === activeStaffRestaurantId) || RESTAURANTS[0];

  const outletTables = useMemo(
    () => managedTables.filter((t) => t.restaurantId === restaurant.id),
    [managedTables, restaurant.id]
  );

  const waiters = useMemo(
    () =>
      staffMembers.filter(
        (s) => s.role === "Waiter" || s.role === "Branch Manager"
      ),
    [staffMembers]
  );

  const [newCode, setNewCode] = useState("");
  const [newSeats, setNewSeats] = useState(4);
  const [newWaiter, setNewWaiter] = useState(waiters[0]?.name || "Meera Rao");
  const [qrPreviewTable, setQrPreviewTable] = useState<ManagedTable | null>(
    null
  );
  const [closeError, setCloseError] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    createTable(restaurant.id, newCode, newSeats, newWaiter);
    setNewCode("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            Floor, QR & Waiter Operations • {restaurant.name}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Table Management & QR/NFC Provisioning
          </h1>
        </div>

        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="Code (e.g. T-10)"
            className="dl-pill rounded-full px-3.5 py-2 text-xs font-mono uppercase w-32 focus:outline-none"
          />
          <input
            type="number"
            min={1}
            max={16}
            value={newSeats}
            onChange={(e) => setNewSeats(Number(e.target.value))}
            aria-label="Seats"
            className="dl-pill rounded-full px-3 py-2 text-xs font-mono w-16 text-center focus:outline-none"
          />
          <select
            value={newWaiter}
            onChange={(e) => setNewWaiter(e.target.value)}
            aria-label="Default waiter"
            className="dl-pill rounded-full px-3 py-2 text-xs font-semibold cursor-pointer"
          >
            {waiters.map((w) => (
              <option key={w.id} value={w.name} className="text-black">
                {w.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Table
          </button>
        </form>
      </div>

      {closeError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-400 flex items-center justify-between">
          <span>{closeError}</span>
          <button
            type="button"
            onClick={() => setCloseError(null)}
            className="underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Table Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {outletTables.map((table) => {
          const tableOrders = orders.filter(
            (o) =>
              o.restaurantId === restaurant.id &&
              o.tableCode === table.code &&
              o.status !== "completed" &&
              o.status !== "cancelled"
          );
          const unpaidTotal = tableOrders
            .filter((o) => o.paymentStatus === "pending")
            .reduce((s, o) => s + o.total, 0);

          const statusStyles =
            table.status === "occupied"
              ? "border-[var(--accent-primary)]/50"
              : table.status === "bill_requested"
              ? "border-amber-500/60"
              : "border-emerald-500/40";

          return (
            <div
              key={table.id}
              className={`dl-card rounded-3xl p-4 space-y-3.5 border-2 ${statusStyles}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xl font-extrabold">
                      {table.code}
                    </span>
                    <span className="dl-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {table.seats}
                    </span>
                    {table.mergedWith && (
                      <span className="rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                        Merged → {table.mergedWith}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] mt-1 flex items-center gap-1.5">
                    <Nfc className="h-3 w-3 text-emerald-500" />
                    {table.nfcTagId} • token: {table.token}
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    table.status === "occupied"
                      ? "bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                      : table.status === "bill_requested"
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-emerald-500/15 text-emerald-500"
                  }`}
                >
                  {table.status.replaceAll("_", " ")}
                </span>
              </div>

              {/* Waiter Assignment */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--text-secondary)]">Waiter:</span>
                <select
                  value={table.waiterName}
                  onChange={(e) => assignTableWaiter(table.id, e.target.value)}
                  className="dl-pill rounded-full px-3 py-1 text-xs font-semibold cursor-pointer"
                >
                  {waiters.map((w) => (
                    <option key={w.id} value={w.name} className="text-black">
                      {w.name}
                    </option>
                  ))}
                  {!waiters.some((w) => w.name === table.waiterName) && (
                    <option value={table.waiterName} className="text-black">
                      {table.waiterName}
                    </option>
                  )}
                </select>
              </div>

              {/* Active Orders on Table */}
              {tableOrders.length > 0 && (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-2.5 space-y-2">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>{tableOrders.length} active order(s)</span>
                    {unpaidTotal > 0 && (
                      <span className="text-amber-400 font-mono">
                        Unpaid: {formatINR(unpaidTotal)}
                      </span>
                    )}
                  </div>
                  {tableOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="font-mono font-bold">
                        {ord.orderNumber} ({formatINR(ord.total)})
                      </span>
                      <div className="flex items-center gap-1">
                        <ArrowRightLeft className="h-3 w-3 text-[var(--text-muted)]" />
                        <select
                          value={table.code}
                          onChange={(e) =>
                            transferTableOrder(ord.id, e.target.value)
                          }
                          aria-label="Transfer order to table"
                          className="dl-pill rounded-full px-2 py-0.5 text-[10px]"
                        >
                          {outletTables.map((dest) => (
                            <option
                              key={dest.id}
                              value={dest.code}
                              className="text-black"
                            >
                              {dest.code}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Actions Row */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setQrPreviewTable(table)}
                  className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  QR Link
                </button>

                <button
                  type="button"
                  onClick={() => regenerateTableToken(table.id)}
                  className="dl-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold"
                  title="Revoke & regenerate QR token"
                >
                  <RefreshCw className="h-3 w-3" />
                  Rotate
                </button>

                {outletTables.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = outletTables.find((t) => t.id !== table.id);
                      if (target) mergeTables(table.id, target.code);
                    }}
                    className="dl-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold"
                  >
                    <GitMerge className="h-3 w-3" />
                    Merge
                  </button>
                )}

                {table.status !== "available" && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = closeTableSession(table.id);
                      if (!res.ok) setCloseError(res.message);
                      else setCloseError(null);
                    }}
                    className="dl-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-emerald-500"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Clear
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* QR & NFC Print Preview Modal */}
      {qrPreviewTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setQrPreviewTable(null)}
        >
          <div
            className="dl-card w-full max-w-sm rounded-[32px] p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-mono font-bold text-[var(--accent-primary)]">
                {restaurant.name} • {qrPreviewTable.code}
              </span>
              <button
                type="button"
                onClick={() => setQrPreviewTable(null)}
                className="dl-pill flex h-8 w-8 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex justify-center">
              <QrCodeSvg
                value={`https://dineloop.in/r/${restaurant.slug}/t/${qrPreviewTable.token}`}
                size={170}
              />
            </div>

            <div className="text-xs font-mono text-[var(--text-muted)] flex items-center justify-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              /r/{restaurant.slug}/t/{qrPreviewTable.token}
            </div>

            <Link
              href={`/r/${restaurant.slug}/t/${qrPreviewTable.token}`}
              onClick={() => setQrPreviewTable(null)}
              className="dl-btn-primary block w-full rounded-full py-3 text-xs font-bold"
            >
              Open Customer Table Menu →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

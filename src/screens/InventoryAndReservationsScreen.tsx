"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Minus,
  Package,
  Plus,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { formatINR } from "@/lib/formatting";

export function InventoryAndReservationsScreen() {
  const {
    activeStaffRestaurantId,
    ingredients,
    adjustIngredientStock,
    reservations,
    addReservation,
    updateReservationStatus,
    managedTables,
  } = useDineLoop();

  const restaurant =
    RESTAURANTS.find((r) => r.id === activeStaffRestaurantId) || RESTAURANTS[0];

  const outletIngredients = useMemo(
    () => ingredients.filter((i) => i.restaurantId === restaurant.id),
    [ingredients, restaurant.id]
  );

  const outletReservations = useMemo(
    () => reservations.filter((r) => r.restaurantId === restaurant.id),
    [reservations, restaurant.id]
  );

  const outletTables = useMemo(
    () => managedTables.filter((t) => t.restaurantId === restaurant.id),
    [managedTables, restaurant.id]
  );

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("+91 98");
  const [partySize, setPartySize] = useState(4);
  const [timeSlot, setTimeSlot] = useState("Today • 8:00 PM");
  const [tableCode, setTableCode] = useState(outletTables[0]?.code || "T-01");

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    addReservation({
      restaurantId: restaurant.id,
      guestName: guestName.trim(),
      guestPhone,
      partySize,
      timeSlot,
      tableCode,
    });
    setGuestName("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
          Supply & Floor Reservations • {restaurant.name}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Inventory Control & Table Bookings
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inventory & Suppliers */}
        <section className="lg:col-span-6 dl-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Package className="h-4 w-4 text-[var(--accent-primary)]" />
              Raw Ingredients & Stock Valuation
            </h2>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              {outletIngredients.filter((i) => i.stockQty <= i.minLevel).length}{" "}
              low
            </span>
          </div>

          <div className="space-y-3">
            {outletIngredients.map((ing) => {
              const isLow = ing.stockQty <= ing.minLevel;
              return (
                <div
                  key={ing.id}
                  className={`rounded-2xl border p-3.5 space-y-2 ${
                    isLow
                      ? "border-amber-500/50 bg-amber-500/5"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold flex items-center gap-2">
                        {ing.name}
                        {isLow && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                            <AlertTriangle className="h-3 w-3" />
                            Low Stock
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Supplier: {ing.supplierName} • Exp {ing.expiryDate} •{" "}
                        {formatINR(ing.costPerUnit)}/{ing.unit}
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-base font-extrabold">
                        {ing.stockQty} {ing.unit}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        Min: {ing.minLevel} {ing.unit}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => adjustIngredientStock(ing.id, -1)}
                      className="dl-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold"
                    >
                      <Minus className="h-3 w-3" />
                      -1 Usage/Waste
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustIngredientStock(ing.id, 5)}
                      className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                    >
                      <Plus className="h-3 w-3" />
                      +5 Restock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Table Reservations */}
        <section className="lg:col-span-6 dl-card rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-extrabold flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-[var(--accent-primary)]" />
            Table Reservations ({outletReservations.length})
          </h2>

          <form
            onSubmit={handleBook}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 p-3.5 grid grid-cols-2 gap-2"
          >
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Guest Name"
              className="dl-pill rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="Phone"
              className="dl-pill rounded-xl px-3 py-2 text-xs font-mono"
            />
            <input
              type="text"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              placeholder="Time slot"
              className="dl-pill rounded-xl px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={20}
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="dl-pill rounded-xl px-2 py-2 text-xs font-mono w-14 text-center"
              />
              <select
                value={tableCode}
                onChange={(e) => setTableCode(e.target.value)}
                className="dl-pill rounded-xl px-2 py-2 text-xs flex-1"
              >
                {outletTables.map((t) => (
                  <option key={t.id} value={t.code} className="text-black">
                    {t.code}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="col-span-2 dl-btn-primary rounded-full py-2 text-xs font-bold"
            >
              + Book Table
            </button>
          </form>

          <div className="space-y-2.5">
            {outletReservations.map((res) => (
              <div
                key={res.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-bold">
                      {res.guestName} ({res.partySize} guests)
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {res.timeSlot} • Table{" "}
                      <span className="font-mono font-bold">
                        {res.tableCode}
                      </span>{" "}
                      • {res.guestPhone}
                    </div>
                    {res.notes && (
                      <div className="text-[11px] italic text-[var(--accent-primary)] mt-0.5">
                        Note: {res.notes}
                      </div>
                    )}
                  </div>
                  <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                    {res.status}
                  </span>
                </div>

                {res.status === "confirmed" && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateReservationStatus(res.id, "seated")}
                      className="dl-btn-primary rounded-full px-3 py-1 text-xs font-bold"
                    >
                      Seat Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReservationStatus(res.id, "no_show")}
                      className="dl-pill rounded-full px-3 py-1 text-xs font-semibold text-amber-400"
                    >
                      No-Show
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateReservationStatus(res.id, "cancelled")
                      }
                      className="dl-pill rounded-full px-3 py-1 text-xs font-semibold text-rose-400"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}


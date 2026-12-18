"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ChefHat,
  Plus,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { DishImage } from "@/components/DishImage";
import { formatINR } from "@/lib/formatting";

export function QueuePreOrderMenuScreen() {
  const params = useParams<{ id: string }>();
  const {
    queueTickets,
    queueSessions,
    menuItems,
    menuAvailability,
    preOrderCart,
    addToPreOrderCart,
  } = useDineLoop();

  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const ticket = queueTickets.find((t) => t.id === params.id);
  const session = ticket
    ? queueSessions.find((s) => s.restaurantId === ticket.restaurantId)
    : undefined;

  const dishes = useMemo(() => {
    if (!ticket) return [];
    return menuItems
      .filter((m) => m.restaurantId === ticket.restaurantId)
      .filter((m) => (!vegOnly || m.isVeg))
      .filter(
        (m) =>
          !search.trim() ||
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.category.toLowerCase().includes(search.toLowerCase())
      );
  }, [ticket, menuItems, vegOnly, search]);

  if (!ticket) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Ticket Not Found</h1>
        <Link href="/queue" className="dl-btn-primary rounded-full px-6 py-3 text-sm font-bold">
          Back to Smart Queue
        </Link>
      </div>
    );
  }

  const cartQty = preOrderCart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = preOrderCart.reduce(
    (s, i) => s + i.unitPrice * i.quantity,
    0
  );
  const kitchenLoadPct = session
    ? Math.round((session.activeKitchenOrders / Math.max(1, session.kitchenCapacityLimit)) * 100)
    : 35;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-5 pb-24 space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/queue/ticket/${ticket.id}`}
            className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              Order Ahead • Token {ticket.queueToken}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold">
              {ticket.restaurantName} Pre-Order Menu
            </h1>
          </div>
        </div>

        <span className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold">
          <ChefHat className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          Kitchen Capacity: {kitchenLoadPct}% ({session?.activeKitchenOrders}/
          {session?.kitchenCapacityLimit})
        </span>
      </div>

      {/* Filter Row */}
      <div className="flex gap-2.5">
        <div className="dl-card flex flex-1 items-center gap-3 rounded-2xl px-4 py-2.5">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes to order ahead..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setVegOnly((v) => !v)}
          className={`rounded-2xl px-4 py-2.5 text-xs font-bold border ${
            vegOnly
              ? "bg-emerald-600 text-white border-transparent"
              : "dl-card text-[var(--text-secondary)]"
          }`}
        >
          Veg Only
        </button>
      </div>

      {/* Dishes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dishes.map((item) => {
          const available = menuAvailability[item.id] ?? item.isAvailable;
          return (
            <div
              key={item.id}
              className={`dl-card rounded-3xl p-3.5 flex gap-3.5 ${
                !available ? "opacity-55" : ""
              }`}
            >
              <DishImage
                src={item.image}
                alt={item.name}
                className="h-24 w-24 rounded-2xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${
                        item.isVeg ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    />
                    <span className="text-[var(--text-muted)]">
                      {item.station} • ~{item.prepMins}m prep
                    </span>
                  </div>
                  <h2 className="text-sm font-extrabold truncate mt-1">
                    {item.name}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                    {item.description}
                  </p>
                </div>

                <div className="mt-2.5 flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold">
                    {formatINR(item.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!available}
                    onClick={() => addToPreOrderCart(item)}
                    className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {available ? "Pre-Order" : "Sold Out"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Pre-Order Checkout Bar */}
      {cartQty > 0 && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 z-30">
          <div className="mx-auto max-w-xl">
            <Link
              href={`/queue/ticket/${ticket.id}/checkout`}
              className="dl-btn-primary flex items-center justify-between rounded-full px-5 py-3.5 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5" />
                <div>
                  <div className="text-xs font-bold">
                    {cartQty} pre-order item(s) • Token {ticket.queueToken}
                  </div>
                  <div className="text-[11px] opacity-85">
                    Proceed to Pre-Order Checkout
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-extrabold">
                {formatINR(cartTotal)} →
              </span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

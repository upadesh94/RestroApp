"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  ChefHat,
  CreditCard,
  Minus,
  Plus,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { calculateGST, formatINR } from "@/lib/formatting";
import { QueuePreOrder } from "@/types/models";
import { DishImage } from "@/components/DishImage";

export function QueuePreOrderCheckoutScreen() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    queueTickets,
    preOrderCart,
    updatePreOrderCartQty,
    submitQueuePreOrder,
  } = useDineLoop();

  const [paymentMethod, setPaymentMethod] =
    useState<QueuePreOrder["paymentMethod"]>("UPI");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ticket = queueTickets.find((t) => t.id === params.id);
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

  const subtotal = preOrderCart.reduce(
    (s, i) => s + i.unitPrice * i.quantity,
    0
  );
  const gst = calculateGST(subtotal);
  const total = subtotal + gst;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitQueuePreOrder(ticket.id, paymentMethod, notes);
    if (!res.ok) {
      setError(res.error || "Unable to submit pre-order.");
      return;
    }
    router.push(`/queue/ticket/${ticket.id}`);
  };

  if (preOrderCart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Pre-Order Cart is Empty</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Choose dishes from {ticket.restaurantName} while waiting for token{" "}
          <span className="font-mono font-bold">{ticket.queueToken}</span>.
        </p>
        <Link
          href={`/queue/ticket/${ticket.id}/pre-order`}
          className="dl-btn-primary inline-block rounded-full px-6 py-3 text-sm font-bold"
        >
          Browse Pre-Order Menu
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleConfirm}
      className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up"
    >
      <div className="flex items-center gap-3">
        <Link
          href={`/queue/ticket/${ticket.id}/pre-order`}
          className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold">Pre-Order Checkout</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Linked to Queue Token {ticket.queueToken} • {ticket.restaurantName}
          </p>
        </div>
      </div>

      {/* Items */}
      <section className="dl-card rounded-3xl divide-y divide-[var(--border-subtle)]">
        {preOrderCart.map((item) => (
          <div key={item.id} className="p-4 flex items-center gap-3.5">
            <DishImage
              src={item.image}
              alt={item.name}
              className="h-16 w-16 rounded-2xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between gap-2">
                <h2 className="text-sm font-bold truncate">{item.name}</h2>
                <span className="font-mono text-sm font-extrabold">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {item.modifiersSummary} • {item.kitchenStation}
              </div>
              <div className="mt-2 inline-flex items-center gap-2 dl-pill rounded-full px-2 py-0.5">
                <button
                  type="button"
                  onClick={() => updatePreOrderCartQty(item.id, -1)}
                  className="p-1"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="font-mono text-xs font-bold">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updatePreOrderCartQty(item.id, 1)}
                  className="p-1"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Kitchen Sync Info */}
      <div className="dl-card rounded-3xl p-4 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
        <ChefHat className="h-5 w-5 text-[var(--accent-primary)] shrink-0" />
        <span>
          {ticket.estimatedWaitMin <= 12
            ? "Since your wait is under 12 mins, your pre-order fires immediately to the Kitchen KDS!"
            : "Your pre-order is held and synchronized with kitchen capacity until your turn approaches (~12 mins before seating)."}
        </span>
      </div>

      {/* Payment Method */}
      <section className="dl-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Pre-Order Payment</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { id: "UPI", label: "UPI Instant", icon: Smartphone },
            { id: "Card", label: "Card", icon: CreditCard },
            { id: "Pay at Table", label: "Pay at Table", icon: Banknote },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                setPaymentMethod(id as QueuePreOrder["paymentMethod"])
              }
              className={`rounded-2xl p-3 border flex items-center gap-2.5 text-xs font-bold ${
                paymentMethod === id
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                  : "dl-pill"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Special kitchen notes for your pre-order..."
          className="w-full dl-pill rounded-2xl px-4 py-2.5 text-xs focus:outline-none"
        />
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-4 flex items-center gap-2 text-xs font-semibold text-rose-400">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Totals & Submit */}
      <section className="dl-card rounded-3xl p-5 space-y-3">
        <div className="flex justify-between text-xs text-[var(--text-secondary)]">
          <span>Subtotal</span>
          <span className="font-mono">{formatINR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-xs text-[var(--text-secondary)]">
          <span>GST (5%)</span>
          <span className="font-mono">{formatINR(gst)}</span>
        </div>
        <div className="border-t border-[var(--border-subtle)] pt-3 flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--text-muted)]">Total</div>
            <div className="font-mono text-2xl font-extrabold">
              {formatINR(total)}
            </div>
          </div>
          <button
            type="submit"
            className="dl-btn-primary rounded-full px-7 py-3.5 text-sm font-bold"
          >
            Confirm Pre-Order
          </button>
        </div>
      </section>
    </form>
  );
}

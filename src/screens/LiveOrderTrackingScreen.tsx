"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Clock,
  Receipt,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { formatElapsedMins, formatINR } from "@/lib/formatting";
import { OrderStatus } from "@/types/models";
import { DishImage } from "@/components/DishImage";

const STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: "placed", label: "Order Placed", desc: "Received by DineLoop" },
  { key: "sent_to_kitchen", label: "Sent to Kitchen", desc: "KOT routed to stations" },
  { key: "preparing", label: "Preparing", desc: "Chefs & baristas crafting your order" },
  { key: "ready", label: "Ready to Serve", desc: "Hot & ready at pickup pass" },
  { key: "served", label: "Served", desc: "Enjoy your meal!" },
];

export function LiveOrderTrackingScreen() {
  const params = useParams<{ id: string }>();
  const { orders, updateOrderStatus } = useDineLoop();

  const order = orders.find((o) => o.id === params.id) || orders[0];

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Order Not Found</h1>
        <Link href="/" className="dl-btn-primary rounded-full px-6 py-3 text-sm font-bold">
          Back Home
        </Link>
      </div>
    );
  }

  const normalizedStatus: OrderStatus =
    order.status === "accepted"
      ? "sent_to_kitchen"
      : order.status === "completed"
      ? "served"
      : order.status;

  const currentIdx = STEPS.findIndex((s) => s.key === normalizedStatus);
  const nextStep =
    currentIdx >= 0 && currentIdx < STEPS.length - 1
      ? STEPS[currentIdx + 1]
      : null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Explore
        </Link>

        <Link
          href="/staff/kds"
          className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
        >
          <ChefHat className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          Open Live KDS View
        </Link>
      </div>

      {/* Live Status Hero Card */}
      <section className="dl-card rounded-[32px] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-bold text-[var(--accent-primary)]">
              <Clock className="h-3.5 w-3.5" />
              {order.status === "cancelled"
                ? "Cancelled"
                : order.estimatedReadyMins > 0
                ? `Est. ${order.estimatedReadyMins} mins remaining`
                : "Ready / Served"}
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Order {order.orderNumber}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {order.restaurantName} ({order.branchName}) •{" "}
              {order.tableCode ? `Table ${order.tableCode}` : order.channel} •{" "}
              {formatElapsedMins(order.createdAt)}
            </p>
          </div>

          <div className="text-right">
            <div className="font-mono text-xl font-extrabold">
              {formatINR(order.total)}
            </div>
            <span
              className={`inline-block mt-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                order.paymentStatus === "paid"
                  ? "bg-emerald-500/15 text-emerald-500"
                  : order.paymentStatus === "refunded"
                  ? "bg-rose-500/15 text-rose-500"
                  : "bg-amber-500/15 text-amber-500"
              }`}
            >
              {order.paymentStatus} • {order.paymentMethod}
            </span>
          </div>
        </div>

        {/* Step Timeline */}
        <div className="space-y-3 pt-2">
          {STEPS.map((step, idx) => {
            const done = currentIdx >= idx;
            const active = currentIdx === idx;
            return (
              <div key={step.key} className="flex items-start gap-3.5">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                      done
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`w-0.5 h-6 my-1 ${
                        currentIdx > idx
                          ? "bg-[var(--accent-primary)]"
                          : "bg-[var(--border-subtle)]"
                      }`}
                    />
                  )}
                </div>
                <div className="pt-0.5">
                  <div
                    className={`text-sm font-bold ${
                      active
                        ? "text-[var(--accent-primary)]"
                        : done
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {step.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Demo Helper */}
        {nextStep && order.status !== "cancelled" && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>
                Real-time synced with Kitchen Display System (KDS).
              </span>
            </div>
            <button
              type="button"
              onClick={() => updateOrderStatus(order.id, nextStep.key)}
              className="dl-btn-primary rounded-full px-4 py-2 text-xs font-bold"
            >
              Simulate → {nextStep.label}
            </button>
          </div>
        )}
      </section>

      {/* Order Items Snapshot (BR-009) */}
      <section className="dl-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Utensils className="h-4 w-4 text-[var(--accent-primary)]" />
            Order Snapshot ({order.items.length} items)
          </h2>
          <span className="text-xs text-[var(--text-muted)] font-mono">
            Immutable snapshot (BR-009)
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex items-center gap-3">
              <DishImage
                src={item.image}
                alt={item.name}
                className="h-14 w-14 rounded-2xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold truncate">
                    {item.quantity} × {item.name}
                  </div>
                  <div className="font-mono text-sm font-bold">
                    {formatINR(item.unitPrice * item.quantity)}
                  </div>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {item.selectedOptionsSummary.join(" • ")}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px]">
                  <span className="dl-pill rounded-full px-2 py-0.5">
                    {item.addedByName}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    Station: {item.station}
                  </span>
                  {item.isPrepared && (
                    <span className="text-emerald-500 font-semibold">
                      Prepared
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-mono">{formatINR(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-500">
              <span>Discount ({order.couponCode})</span>
              <span className="font-mono">-{formatINR(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>GST (5%)</span>
            <span className="font-mono">{formatINR(order.gst)}</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-[var(--text-primary)] pt-1">
            <span>Grand Total</span>
            <span className="font-mono">{formatINR(order.total)}</span>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2">
          <Link
            href="/rewards"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Receipt className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            View Loyalty Points
          </Link>
        </div>
      </section>
    </div>
  );
}

"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { calculateGST, formatINR } from "@/lib/formatting";
import { Order, OrderingChannel } from "@/types/models";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSplit =
    (searchParams.get("split") as Order["splitMode"]) || "combined";

  const {
    cart,
    activeTable,
    user,
    coupons,
    appliedCouponCode,
    placeOrder,
  } = useDineLoop();

  const [channel, setChannel] = useState<OrderingChannel>(
    activeTable ? "dine-in" : "takeaway"
  );
  const [paymentMethod, setPaymentMethod] =
    useState<Order["paymentMethod"]>("UPI");
  const [upiId, setUpiId] = useState("alex@okicici");
  const [deliveryAddress, setDeliveryAddress] = useState(
    user.savedAddresses[0] || ""
  );
  const [processing, setProcessing] = useState(false);

  const subtotal = useMemo(
    () => cart.reduce((acc, c) => acc + c.unitPrice * c.quantity, 0),
    [cart]
  );

  const activeCoupon = useMemo(
    () =>
      appliedCouponCode
        ? coupons.find(
            (c) => c.code === appliedCouponCode && c.status === "active"
          )
        : undefined,
    [appliedCouponCode, coupons]
  );

  const discount = useMemo(() => {
    if (!activeCoupon || subtotal < activeCoupon.minBill) return 0;
    return activeCoupon.discountType === "percentage"
      ? Math.min(
          activeCoupon.maxDiscount,
          Math.round((subtotal * activeCoupon.discountValue) / 100)
        )
      : activeCoupon.discountValue;
  }, [activeCoupon, subtotal]);

  const taxable = Math.max(0, subtotal - discount);
  const gst = calculateGST(taxable);
  const total = taxable + gst;

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setProcessing(true);
    setTimeout(() => {
      const created = placeOrder({
        channel,
        paymentMethod,
        splitMode: initialSplit,
        deliveryAddress: channel === "delivery" ? deliveryAddress : undefined,
      });
      setProcessing(false);
      if (created) {
        router.push(`/orders/${created.id}`);
      }
    }, 550);
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Nothing to Checkout</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Add items from any menu before checking out.
        </p>
        <Link
          href="/"
          className="dl-btn-primary inline-block rounded-full px-6 py-3 text-sm font-bold"
        >
          Back to Discovery
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleConfirmOrder}
      className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-6"
    >
      <div className="flex items-center gap-3">
        <Link
          href="/cart"
          className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
          aria-label="Back to cart"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Checkout</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Review ordering channel, verify contact, and complete payment
          </p>
        </div>
      </div>

      {/* Ordering Channel */}
      <section className="dl-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Ordering Channel</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            {
              id: "dine-in",
              label: "Dine-In",
              sub: activeTable ? `Table ${activeTable.tableCode}` : "Table T-04",
              icon: Utensils,
            },
            {
              id: "takeaway",
              label: "Takeaway",
              sub: "Self-pickup",
              icon: Store,
            },
            {
              id: "delivery",
              label: "Delivery",
              sub: "25–30 mins",
              icon: Truck,
            },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = channel === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChannel(opt.id as OrderingChannel)}
                className={`rounded-2xl p-3 text-left border transition ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent shadow-md"
                    : "dl-pill"
                }`}
              >
                <Icon className="h-4 w-4 mb-1.5" />
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="text-[11px] opacity-80">{opt.sub}</div>
              </button>
            );
          })}
        </div>

        {channel === "delivery" && (
          <div className="pt-2 space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Delivery Address
            </label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        )}
      </section>

      {/* Payment Method */}
      <section className="dl-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Payment Method</h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-500 font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            Server-verified (BR-011)
          </span>
        </div>

        <div className="space-y-2.5">
          {[
            {
              id: "UPI",
              title: "UPI Instant (GPay / PhonePe / Paytm)",
              sub: "Zero convenience fee • Instant points credit",
              icon: Smartphone,
            },
            {
              id: "Card",
              title: "Credit / Debit Card (Razorpay)",
              sub: "Visa, Mastercard, RuPay • Tokenized gateway",
              icon: CreditCard,
            },
            {
              id: "Cash / Pay at Counter",
              title: "Pay at Counter / Cash",
              sub: "Settle with cashier or waiter before closing table",
              icon: Banknote,
            },
          ].map((pm) => {
            const Icon = pm.icon;
            const active = paymentMethod === pm.id;
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() =>
                  setPaymentMethod(pm.id as Order["paymentMethod"])
                }
                className={`w-full flex items-center justify-between rounded-2xl p-3.5 border text-left transition ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      active
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                        : "dl-pill"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-bold">{pm.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {pm.sub}
                    </div>
                  </div>
                </div>
                {active && (
                  <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {paymentMethod === "UPI" && (
          <div className="pt-1 space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              UPI ID
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        )}
      </section>

      {/* Final Price Summary & Place Order */}
      <section className="dl-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>
            Customer: <strong className="text-[var(--text-primary)]">{user.name}</strong> ({user.phone})
          </span>
          <span className="font-mono">Split: {initialSplit}</span>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3 flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--text-muted)]">
              Final Payable (incl. ₹{gst} GST)
            </div>
            <div className="font-mono text-2xl font-extrabold">
              {formatINR(total)}
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="dl-btn-primary rounded-full px-7 py-3.5 text-sm font-bold disabled:opacity-60"
          >
            {processing
              ? "Verifying..."
              : paymentMethod === "Cash / Pay at Counter"
              ? "Submit Order to Kitchen"
              : `Pay ${formatINR(total)} & Order`}
          </button>
        </div>
      </section>
    </form>
  );
}

export function CheckoutScreen() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

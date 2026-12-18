"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { calculateGST, formatINR } from "@/lib/formatting";
import { DishImage } from "@/components/DishImage";

export function SharedTableCartScreen() {
  const router = useRouter();
  const {
    cart,
    updateCartQty,
    clearCart,
    activeTable,
    participants,
    activeParticipantId,
    setActiveParticipantId,
    addParticipant,
    coupons,
    appliedCouponCode,
    applyCoupon,
  } = useDineLoop();

  const [promoInput, setPromoInput] = useState(appliedCouponCode || "");
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [splitMode, setSplitMode] = useState<"combined" | "equal" | "individual">(
    "combined"
  );
  const [friendName, setFriendName] = useState("");
  const [showAddFriend, setShowAddFriend] = useState(false);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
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
  const grandTotal = taxable + gst;

  const participantTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of participants) map[p.name] = 0;
    for (const item of cart) {
      map[item.addedByName] =
        (map[item.addedByName] || 0) + item.unitPrice * item.quantity;
    }
    return map;
  }, [cart, participants]);

  const activeParticipant =
    participants.find((p) => p.id === activeParticipantId) || participants[0];
  const mySubtotal = participantTotals[activeParticipant.name] || 0;
  const shareToPay =
    splitMode === "equal"
      ? Math.ceil(grandTotal / Math.max(1, participants.length))
      : splitMode === "individual"
      ? Math.round(
          (mySubtotal / Math.max(1, subtotal)) * grandTotal
        )
      : grandTotal;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(promoInput || null);
    setPromoFeedback(res);
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim()) return;
    addParticipant(friendName);
    setFriendName("");
    setShowAddFriend(false);
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-5">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold">Your Shared Cart is Empty</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Browse trending cafes or scan your table QR code to start adding
          customized dishes with your table.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="dl-btn-primary rounded-full px-6 py-3 text-sm font-bold"
          >
            Explore Food
          </Link>
          <Link
            href="/menu/ember-and-bun"
            className="dl-pill rounded-full px-6 py-3 text-sm font-semibold"
          >
            Open Ember & Bun Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-5 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Your Cart
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {activeTable
                ? `${activeTable.restaurantName} • Table ${activeTable.tableCode}`
                : cart[0].restaurantName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-500 transition"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Shared Table Participants + Cart Items */}
        <div className="lg:col-span-7 space-y-4">
          {/* Shared Table Session Card */}
          <div className="dl-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Users className="h-4 w-4 text-[var(--accent-primary)]" />
                Shared Table Session ({participants.length} diners)
              </div>
              <button
                type="button"
                onClick={() => setShowAddFriend((s) => !s)}
                className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                + Add Diner
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {participants.map((p) => {
                const active = p.id === activeParticipantId;
                const amt = participantTotals[p.name] || 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveParticipantId(p.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                      active
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                        : "dl-pill"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.avatarColor }}
                    />
                    <span>{p.name}</span>
                    <span className="font-mono opacity-80">
                      {formatINR(amt)}
                    </span>
                  </button>
                );
              })}
            </div>

            {showAddFriend && (
              <form onSubmit={handleAddFriend} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder="Friend's name..."
                  className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-3.5 py-1.5 text-xs focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  className="dl-btn-primary rounded-full px-4 py-1.5 text-xs font-bold"
                >
                  Join
                </button>
              </form>
            )}
          </div>

          {/* Cart Items List (Matching Mockup 2 Clean Rows) */}
          <div className="dl-card rounded-3xl divide-y divide-[var(--border-subtle)]">
            {cart.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center gap-3.5"
              >
                <DishImage
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold truncate">
                      {item.name}
                    </h3>
                    <span className="font-mono text-sm font-extrabold shrink-0">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>

                  {item.selectedOptionsSummary.length > 0 && (
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                      {item.selectedOptionsSummary.join(" • ")}
                    </p>
                  )}

                  {item.specialInstructions && (
                    <p className="mt-0.5 text-[11px] italic text-[var(--accent-primary)]">
                      Note: &ldquo;{item.specialInstructions}&rdquo;
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="dl-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                      Added by {item.addedByName}
                    </span>

                    <div className="dl-pill inline-flex items-center gap-2 rounded-full px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center font-mono text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Promo Code, Split Billing & Price Summary */}
        <div className="lg:col-span-5 space-y-4">
          {/* Promo Code */}
          <div className="dl-card rounded-3xl p-4 space-y-3">
            <form onSubmit={handleApplyPromo} className="flex items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 px-3.5 py-2.5">
                <Tag className="h-4 w-4 text-[var(--accent-primary)]" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Add promo code (e.g. WELCOME20)"
                  className="w-full bg-transparent text-xs font-mono uppercase placeholder:normal-case placeholder:font-sans placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="dl-btn-primary rounded-2xl px-4 py-2.5 text-xs font-bold"
              >
                Apply
              </button>
            </form>

            {promoFeedback && (
              <p
                className={`text-xs font-medium ${
                  promoFeedback.ok ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {promoFeedback.message}
              </p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {coupons
                .filter((c) => c.status === "active")
                .slice(0, 3)
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setPromoInput(c.code);
                      const res = applyCoupon(c.code);
                      setPromoFeedback(res);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-mono font-semibold border transition ${
                      appliedCouponCode === c.code
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                        : "dl-pill hover:border-[var(--accent-primary)]"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {c.code}
                  </button>
                ))}
            </div>
          </div>

          {/* Split Billing Selector */}
          <div className="dl-card rounded-3xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Split Billing Option
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "combined", label: "Combined", sub: "Full bill" },
                {
                  id: "equal",
                  label: "Equal Split",
                  sub: `÷ ${participants.length} diners`,
                },
                { id: "individual", label: "My Items", sub: "By diner" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setSplitMode(opt.id as "combined" | "equal" | "individual")
                  }
                  className={`rounded-2xl p-2.5 text-center border transition ${
                    splitMode === opt.id
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent shadow-sm"
                      : "dl-pill"
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[10px] opacity-80">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Totals Card */}
          <div className="dl-card rounded-3xl p-5 space-y-3">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span className="font-mono font-semibold">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-500">
                  <span>Coupon ({appliedCouponCode})</span>
                  <span className="font-mono font-semibold">
                    -{formatINR(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GST (5%)</span>
                <span className="font-mono font-semibold">{formatINR(gst)}</span>
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-3 flex items-baseline justify-between">
              <div>
                <div className="text-base font-extrabold">Total</div>
                {splitMode !== "combined" && (
                  <div className="text-xs text-[var(--accent-primary)] font-semibold">
                    Your share ({splitMode}): {formatINR(shareToPay)}
                  </div>
                )}
              </div>
              <div className="font-mono text-2xl font-extrabold">
                {formatINR(grandTotal)}
              </div>
            </div>

            <Link
              href={`/checkout?split=${splitMode}`}
              className="dl-btn-primary w-full flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold mt-2"
            >
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

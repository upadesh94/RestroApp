"use client";

import React, { useMemo, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  ScanLine,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { calculateGST, formatElapsedMins, formatINR } from "@/lib/formatting";
import { MenuItem, Order, OrderingChannel } from "@/types/models";

export function PosBillingScreen() {
  const {
    orders,
    settleOrderBill,
    refundOrder,
    redeemCouponInPos,
    createPosOrder,
    menuItems,
    managedTables,
    activeStaffRestaurantId,
    showToast,
  } = useDineLoop();

  const [tab, setTab] = useState<"bills" | "counter">("bills");
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.id || ""
  );
  const [couponInput, setCouponInput] = useState("");
  const [couponResult, setCouponResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Counter Order Builder State
  const [posItems, setPosItems] = useState<
    { menuItem: MenuItem; quantity: number }[]
  >([]);
  const [posChannel, setPosChannel] = useState<OrderingChannel>("dine-in");
  const [posTable, setPosTable] = useState("T-01");
  const [posCustomer, setPosCustomer] = useState("Walk-in Guest");
  const [posPayMethod, setPosPayMethod] =
    useState<Order["paymentMethod"]>("UPI");

  const restaurant =
    RESTAURANTS.find((r) => r.id === activeStaffRestaurantId) || RESTAURANTS[0];
  const outletMenu = useMemo(
    () => menuItems.filter((m) => m.restaurantId === restaurant.id),
    [menuItems, restaurant.id]
  );
  const outletTables = useMemo(
    () => managedTables.filter((t) => t.restaurantId === restaurant.id),
    [managedTables, restaurant.id]
  );

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0];

  const handleValidateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = redeemCouponInPos(couponInput);
    setCouponResult({ ok: res.ok, message: res.message });
  };

  const addPosMenuItem = (item: MenuItem) => {
    setPosItems((prev) => {
      const idx = prev.findIndex((p) => p.menuItem.id === item.id);
      if (idx >= 0) {
        return prev.map((p, i) =>
          i === idx ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const posSubtotal = posItems.reduce(
    (s, p) => s + p.menuItem.price * p.quantity,
    0
  );
  const posGst = calculateGST(posSubtotal);
  const posTotal = posSubtotal + posGst;

  const handleCreatePosOrder = (payNow: boolean) => {
    const created = createPosOrder({
      restaurantId: restaurant.id,
      tableCode: posChannel === "dine-in" ? posTable : undefined,
      channel: posChannel,
      items: posItems,
      customerName: posCustomer,
      paymentMethod: posPayMethod,
      payNow,
    });
    if (created) {
      setPosItems([]);
      setSelectedOrderId(created.id);
      setTab("bills");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            Cashier & Waiter POS • {restaurant.name}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            POS Billing, Counter Orders & Coupon Scanner
          </h1>
        </div>

        <div className="flex rounded-full bg-[var(--bg-surface-elevated)] p-1 border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setTab("bills")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === "bills"
                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Active Bills ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("counter")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === "counter"
                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            + New Counter / Table Order
          </button>
        </div>
      </div>

      {tab === "counter" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Quick Menu Grid */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-secondary)]">
              Tap Items to Add ({restaurant.name})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {outletMenu.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addPosMenuItem(item)}
                  className="dl-card rounded-2xl p-3.5 text-left flex items-center justify-between gap-3 hover:border-[var(--accent-primary)] transition"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{item.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {item.category} • {item.station}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-sm font-extrabold">
                      {formatINR(item.price)}
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)]">
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Current POS Ticket */}
          <div className="lg:col-span-5 dl-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[var(--accent-primary)]" />
                New POS Ticket
              </h2>
              {posItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPosItems([])}
                  className="text-xs text-rose-400 font-semibold"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={posChannel}
                onChange={(e) => setPosChannel(e.target.value as OrderingChannel)}
                className="dl-pill rounded-2xl px-3 py-2 text-xs font-semibold"
              >
                <option value="dine-in" className="text-black">Dine-In</option>
                <option value="takeaway" className="text-black">Takeaway</option>
              </select>

              {posChannel === "dine-in" ? (
                <select
                  value={posTable}
                  onChange={(e) => setPosTable(e.target.value)}
                  className="dl-pill rounded-2xl px-3 py-2 text-xs font-semibold"
                >
                  {outletTables.map((t) => (
                    <option key={t.id} value={t.code} className="text-black">
                      Table {t.code} ({t.seats}s)
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={posCustomer}
                  onChange={(e) => setPosCustomer(e.target.value)}
                  placeholder="Guest Name"
                  className="dl-pill rounded-2xl px-3 py-2 text-xs"
                />
              )}
            </div>

            {posItems.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-6 text-center">
                Tap dishes on the left to build a counter or table order.
              </p>
            ) : (
              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                {posItems.map((entry) => (
                  <div
                    key={entry.menuItem.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold">
                      {entry.quantity} × {entry.menuItem.name}
                    </span>
                    <span className="font-mono font-bold">
                      {formatINR(entry.menuItem.price * entry.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-1 text-xs">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span className="font-mono">{formatINR(posSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GST (5%)</span>
                <span className="font-mono">{formatINR(posGst)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold pt-1">
                <span>Total</span>
                <span className="font-mono">{formatINR(posTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(["UPI", "Card", "Cash / Pay at Counter"] as Order["paymentMethod"][]).map(
                (pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPosPayMethod(pm)}
                    className={`rounded-xl py-2 text-[11px] font-bold border ${
                      posPayMethod === pm
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                        : "dl-pill"
                    }`}
                  >
                    {pm === "Cash / Pay at Counter" ? "Cash" : pm}
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={posItems.length === 0}
                onClick={() => handleCreatePosOrder(false)}
                className="dl-pill rounded-full py-3 text-xs font-bold disabled:opacity-40"
              >
                Fire KOT (Pay Later)
              </button>
              <button
                type="button"
                disabled={posItems.length === 0}
                onClick={() => handleCreatePosOrder(true)}
                className="dl-btn-primary rounded-full py-3 text-xs font-bold disabled:opacity-40"
              >
                Pay & Fire Order
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Active Bills List */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-secondary)]">
              Orders & Table Bills ({orders.length})
            </h2>
            <div className="space-y-2.5">
              {orders.map((ord) => {
                const selected = selectedOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setSelectedOrderId(ord.id)}
                    className={`w-full text-left dl-card rounded-3xl p-4 flex items-center justify-between gap-3 transition border ${
                      selected
                        ? "border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]"
                        : "hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold">
                          {ord.orderNumber}
                        </span>
                        <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[11px] font-bold">
                          {ord.tableCode ? `Table ${ord.tableCode}` : ord.channel}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            ord.paymentStatus === "paid"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : ord.paymentStatus === "refunded"
                              ? "bg-rose-500/15 text-rose-500"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {ord.paymentStatus}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">
                        {ord.restaurantName} • {ord.customerName} •{" "}
                        {formatElapsedMins(ord.createdAt)}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-base font-extrabold">
                        {formatINR(ord.total)}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Split: {ord.splitMode}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Bill Settlement + Coupon Operator Scanner */}
          <div className="lg:col-span-5 space-y-4">
            {selectedOrder && (
              <div className="dl-card rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Tax Invoice Preview
                    </div>
                    <div className="font-mono text-lg font-extrabold">
                      {selectedOrder.orderNumber} •{" "}
                      {selectedOrder.tableCode || selectedOrder.channel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        `Thermal receipt sent to printer for ${selectedOrder.orderNumber}`
                      )
                    }
                    className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Bill
                  </button>
                </div>

                <div className="space-y-1.5 text-xs max-h-40 overflow-y-auto">
                  {selectedOrder.items.map((it) => (
                    <div key={it.id} className="flex justify-between gap-2">
                      <span className="truncate">
                        {it.quantity} × {it.name}
                      </span>
                      <span className="font-mono font-semibold shrink-0">
                        {formatINR(it.unitPrice * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-1 text-xs text-[var(--text-secondary)]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono">
                      {formatINR(selectedOrder.subtotal)}
                    </span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Coupon Discount</span>
                      <span className="font-mono">
                        -{formatINR(selectedOrder.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>CGST + SGST (5%)</span>
                    <span className="font-mono">
                      {formatINR(selectedOrder.gst)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[var(--text-primary)] pt-1">
                    <span>Total Due</span>
                    <span className="font-mono">
                      {formatINR(selectedOrder.total)}
                    </span>
                  </div>
                </div>

                {selectedOrder.paymentStatus === "pending" ? (
                  <div className="space-y-2 pt-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Settle Payment
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { m: "UPI", icon: Smartphone, label: "UPI" },
                          { m: "Card", icon: CreditCard, label: "Card" },
                          {
                            m: "Cash / Pay at Counter",
                            icon: Banknote,
                            label: "Cash",
                          },
                        ] as {
                          m: Order["paymentMethod"];
                          icon: typeof Smartphone;
                          label: string;
                        }[]
                      ).map(({ m, icon: Icon, label }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => settleOrderBill(selectedOrder.id, m)}
                          className="dl-btn-primary flex flex-col items-center gap-1 rounded-2xl py-2.5 text-xs font-bold"
                        >
                          <Icon className="h-4 w-4" />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                      <CheckCircle2 className="h-4 w-4" />
                      {selectedOrder.paymentStatus === "refunded"
                        ? "Refunded"
                        : `Settled via ${selectedOrder.paymentMethod}`}
                    </span>

                    {selectedOrder.paymentStatus === "paid" && (
                      <button
                        type="button"
                        onClick={() => refundOrder(selectedOrder.id)}
                        className="dl-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-400 hover:border-rose-400"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Issue Refund
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Server-side Coupon Operator Validator */}
            <div className="dl-card rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <ScanLine className="h-4 w-4 text-[var(--accent-primary)]" />
                Coupon QR / Code Validator (BR-005)
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Validate a customer&apos;s wallet coupon code (e.g.{" "}
                <span className="font-mono font-bold">DINELOOP50</span>) to
                prevent duplicate redemptions.
              </p>
              <form onSubmit={handleValidateCoupon} className="flex gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-3 py-2">
                  <QrCode className="h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code..."
                    className="w-full bg-transparent text-xs font-mono uppercase focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="dl-btn-primary rounded-2xl px-4 py-2 text-xs font-bold"
                >
                  Redeem
                </button>
              </form>
              {couponResult && (
                <p
                  className={`text-xs font-semibold ${
                    couponResult.ok ? "text-emerald-500" : "text-rose-500"
                  }`}
                >
                  {couponResult.message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

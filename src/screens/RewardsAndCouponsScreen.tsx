"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  Copy,
  Gift,
  QrCode,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { formatElapsedMins } from "@/lib/formatting";
import { Coupon } from "@/types/models";
import { QrCodeSvg } from "@/components/QrCodeSvg";

export function RewardsAndCouponsScreen() {
  const { user, coupons, pointsLedger, showToast } = useDineLoop();
  const [qrCoupon, setQrCoupon] = useState<Coupon | null>(null);

  const nextTierTarget = 600;
  const progressPct = Math.min(
    100,
    Math.round((user.pointsBalance / nextTierTarget) * 100)
  );

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Copied coupon code ${code}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-5 space-y-6">
      {/* Loyalty Membership Card */}
      <section className="dl-card relative overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-bold text-[var(--accent-primary)]">
              <Award className="h-3.5 w-3.5" />
              DineLoop Club • {user.membershipTier} Tier
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight">
              {user.pointsBalance} <span className="text-lg font-sans font-bold text-[var(--text-secondary)]">pts</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md">
              Earn 1 point for every ₹20 spent across DineLoop partner restaurants.
              Redeem points for free coffees, upgrades & cashback coupons.
            </p>
          </div>

          <div className="w-full sm:w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-4 space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>Platinum Unlock</span>
              <span className="font-mono text-[var(--accent-primary)]">
                {user.pointsBalance} / {nextTierTarget}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-black/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {Math.max(0, nextTierTarget - user.pointsBalance)} pts to free monthly
              artisan coffee
            </div>
          </div>
        </div>
      </section>

      {/* Coupon Wallet */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Gift className="h-5 w-5 text-[var(--accent-primary)]" />
            Coupon Wallet ({coupons.filter((c) => c.status === "active").length}{" "}
            Active)
          </h2>
          <Link
            href="/staff/pos"
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Test Scan in POS →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coupons.map((cpn) => {
            const isUsed = cpn.status !== "active";
            return (
              <div
                key={cpn.id}
                className={`dl-card rounded-3xl p-5 flex flex-col justify-between gap-4 ${
                  isUsed ? "opacity-60" : ""
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-mono font-bold text-[var(--accent-primary)]">
                      <Sparkles className="h-3 w-3" />
                      {cpn.code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        isUsed
                          ? "bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]"
                          : "bg-emerald-500/15 text-emerald-500"
                      }`}
                    >
                      {cpn.status}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold">{cpn.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {cpn.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    <div>{cpn.restaurantName}</div>
                    <div>
                      Min bill ₹{cpn.minBill} • Exp {cpn.expiresAt}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(cpn.code)}
                      className="dl-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                    <button
                      type="button"
                      disabled={isUsed}
                      onClick={() => setQrCoupon(cpn)}
                      className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-40"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Show QR
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Auditable Points Ledger */}
      <section className="dl-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold">Points Transaction Ledger</h2>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Auditable Rewards (BR-006 / BR-007)
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {pointsLedger.map((tx) => {
            const isPlus = tx.points > 0;
            return (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      tx.type === "reversed"
                        ? "bg-rose-500/15 text-rose-400"
                        : isPlus
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {tx.type === "reversed" ? (
                      <RotateCcw className="h-4 w-4" />
                    ) : isPlus ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <div className="text-sm font-bold">{tx.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {tx.restaurantName} • {formatElapsedMins(tx.createdAt)}
                    </div>
                  </div>
                </div>

                <div
                  className={`font-mono text-sm font-extrabold ${
                    isPlus ? "text-emerald-500" : "text-rose-400"
                  }`}
                >
                  {isPlus ? `+${tx.points}` : tx.points} pts
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Coupon QR Display Modal */}
      {qrCoupon && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setQrCoupon(null)}
        >
          <div
            className="dl-card w-full max-w-sm rounded-[32px] p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-mono font-bold text-[var(--accent-primary)]">
                {qrCoupon.code}
              </span>
              <button
                type="button"
                onClick={() => setQrCoupon(null)}
                className="dl-pill flex h-8 w-8 items-center justify-center rounded-full"
                aria-label="Close coupon QR"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="text-lg font-extrabold">{qrCoupon.title}</h3>
            <div className="flex justify-center">
              <QrCodeSvg value={qrCoupon.qrPayload} size={170} />
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Show this QR code to the cashier or waiter. Validated server-side
              against {qrCoupon.restaurantName}.
            </p>
            <Link
              href="/staff/pos"
              onClick={() => setQrCoupon(null)}
              className="dl-btn-primary block w-full rounded-full py-3 text-xs font-bold"
            >
              Simulate Staff Scan in POS →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

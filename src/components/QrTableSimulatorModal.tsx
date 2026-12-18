"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Nfc, QrCode, ShieldCheck, Sparkles, X } from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { QrCodeSvg } from "./QrCodeSvg";
import { DishImage } from "./DishImage";

export function QrTableSimulatorModal() {
  const router = useRouter();
  const { qrModalOpen, setQrModalOpen, joinTableSession, setTheme } = useDineLoop();

  if (!qrModalOpen) return null;

  const presets = [
    {
      restaurant: RESTAURANTS[0],
      table: RESTAURANTS[0].tables[2], // T-04
      mode: "QR Scan",
    },
    {
      restaurant: RESTAURANTS[1],
      table: RESTAURANTS[1].tables[1], // T-07
      mode: "NFC Tap",
    },
    {
      restaurant: RESTAURANTS[2],
      table: RESTAURANTS[2].tables[0], // T-01
      mode: "QR Scan",
    },
  ];

  const handleSimulate = (
    rest: (typeof RESTAURANTS)[number],
    table: (typeof RESTAURANTS)[number]["tables"][number],
    matchTheme: boolean
  ) => {
    joinTableSession({
      restaurantId: rest.id,
      restaurantSlug: rest.slug,
      restaurantName: rest.name,
      branchName: rest.branches[0].name,
      tableCode: table.code,
      token: table.token,
    });
    if (matchTheme) {
      setTheme(rest.preferredTheme);
    }
    setQrModalOpen(false);
    router.push(`/r/${rest.slug}/t/${table.token}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={() => setQrModalOpen(false)}
    >
      <div
        className="dl-card w-full max-w-lg rounded-[28px] p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
              <QrCode className="h-3.5 w-3.5" />
              QR & NFC Table Simulator
            </div>
            <h2 className="mt-2 text-xl font-bold">Open Any Table Digital Menu</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Zero app install required. Table identity uses opaque, revocable tokens (BR-002).
            </p>
          </div>
          <button
            onClick={() => setQrModalOpen(false)}
            className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
            aria-label="Close scanner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          {presets.map(({ restaurant, table, mode }) => (
            <div
              key={table.token}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65 p-3.5"
            >
              <div className="flex items-center gap-3.5">
                <div className="hidden sm:block shrink-0">
                  <QrCodeSvg
                    value={`https://dineloop.in/r/${restaurant.slug}/t/${table.token}`}
                    size={54}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <DishImage
                      src={restaurant.logoImage}
                      alt={restaurant.name}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    <span className="font-bold text-sm">{restaurant.name}</span>
                    <span className="rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-[var(--accent-primary)]">
                      {table.code}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {restaurant.branches[0].name} • {table.seats} seats
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    token: {table.token}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSimulate(restaurant, table, true)}
                  className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap"
                >
                  {mode === "NFC Tap" ? (
                    <Nfc className="h-3.5 w-3.5" />
                  ) : (
                    <QrCode className="h-3.5 w-3.5" />
                  )}
                  {mode}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
          <span>
            Tip: Scanning <strong>Ember & Bun</strong> switches to{" "}
            <em>Ember Dark</em> and scanning <strong>Roast & Crumb</strong>{" "}
            switches to <em>Cream Espresso</em>—or toggle themes anytime from the top bar!
          </span>
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import {
  ChefHat,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Receipt,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { MENU_ITEMS } from "@/data/mockRestaurantData";
import { formatElapsedMins, formatINR } from "@/lib/formatting";
import { DishImage } from "@/components/DishImage";

export function CustomerProfileScreen() {
  const {
    user,
    logout,
    theme,
    toggleTheme,
    favorites,
    orders,
    openCustomizer,
  } = useDineLoop();

  const savedDishes = MENU_ITEMS.filter((m) => favorites.includes(m.id));

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-5 space-y-6">
      {/* User Identity Card */}
      <section className="dl-card rounded-[32px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xl font-extrabold shadow-md">
            {user.avatarInitials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold">{user.name}</h1>
              <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-primary)]">
                {user.isGuest ? "Guest Session" : `${user.membershipTier} Member`}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 font-mono">
              {user.phone} {user.email ? `• ${user.email}` : ""}
            </p>
            <div className="mt-1.5 text-xs font-semibold text-emerald-500 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              {user.pointsBalance} DineLoop Points available
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                Switch to Cream Espresso
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Switch to Ember Dark
              </>
            )}
          </button>

          {user.isGuest || !user.isAuthenticated ? (
            <Link
              href="/auth"
              className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <LogIn className="h-3.5 w-3.5" />
              Convert / Sign In
            </Link>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </section>

      {/* Quick Staff Switcher Banner */}
      <section className="dl-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
            <ChefHat className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold">Restaurant & Kitchen Portal</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Test P1 Restaurant Dashboard, Live KDS & POS Billing
            </div>
          </div>
        </div>
        <Link
          href="/staff/dashboard"
          className="dl-btn-primary rounded-full px-4 py-2 text-xs font-bold"
        >
          Open Staff Portal →
        </Link>
      </section>

      {/* Saved Favorites */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <Heart className="h-4 w-4 text-[#FF6B4A] fill-[#FF6B4A]" />
          Saved Dishes ({savedDishes.length})
        </h2>
        {savedDishes.length === 0 ? (
          <div className="dl-card rounded-3xl p-5 text-xs text-[var(--text-muted)]">
            Tap the heart icon on any dish to save it here for quick reordering.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedDishes.map((dish) => (
              <div
                key={dish.id}
                onClick={() => openCustomizer(dish)}
                className="dl-card rounded-3xl p-3 flex items-center gap-3 cursor-pointer hover:border-[var(--border-strong)] transition"
              >
                <DishImage
                  src={dish.image}
                  alt={dish.name}
                  className="h-14 w-14 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold truncate">{dish.name}</div>
                  <div className="text-xs font-mono text-[var(--accent-primary)]">
                    {formatINR(dish.price)}
                  </div>
                </div>
                <span className="dl-pill rounded-full px-3 py-1 text-xs font-bold">
                  Order
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Order History */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--accent-primary)]" />
          Order History ({orders.length})
        </h2>
        <div className="space-y-3">
          {orders.map((ord) => (
            <Link
              key={ord.id}
              href={`/orders/${ord.id}`}
              className="dl-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3 hover:border-[var(--border-strong)] transition"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-extrabold">
                    {ord.orderNumber}
                  </span>
                  <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-[var(--accent-primary)]">
                    {ord.status.replaceAll("_", " ")}
                  </span>
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">
                  {ord.restaurantName} • {ord.items.length} items •{" "}
                  {formatElapsedMins(ord.createdAt)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-extrabold">
                  {formatINR(ord.total)}
                </div>
                <div className="text-[11px] text-[var(--accent-primary)] font-semibold">
                  Track / View →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Saved Addresses */}
      <section className="dl-card rounded-3xl p-5 space-y-2.5">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[var(--accent-primary)]" />
          Saved Delivery Addresses
        </h2>
        {user.savedAddresses.map((addr) => (
          <div
            key={addr}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 px-3.5 py-2.5 text-xs flex items-center gap-2"
          >
            <UserCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>{addr}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

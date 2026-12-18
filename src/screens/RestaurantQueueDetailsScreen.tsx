"use client";

import React, { useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Info,
  PauseCircle,
  Sparkles,
  Users,
  Utensils,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { isActiveQueueStatus } from "@/lib/smartQueueEngine";
import { DishImage } from "@/components/DishImage";

export function RestaurantQueueDetailsScreen({ slug }: { slug: string }) {
  const restaurant = RESTAURANTS.find((r) => r.slug === slug);
  if (!restaurant) notFound();

  const {
    queueSessions,
    queueTickets,
    managedTables,
    getRestaurantQueueEstimate,
  } = useDineLoop();

  const [partySize, setPartySize] = useState(2);

  const session =
    queueSessions.find((s) => s.restaurantId === restaurant.id) ||
    queueSessions[0];
  const estimate = getRestaurantQueueEstimate(restaurant.id, partySize);
  const tables = managedTables.filter((t) => t.restaurantId === restaurant.id);
  const activeQueue = queueTickets.filter(
    (t) => t.restaurantId === restaurant.id && isActiveQueueStatus(t.status)
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <Link
          href="/queue"
          className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Queues
        </Link>

        <Link
          href={`/restaurants/${restaurant.slug}`}
          className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
        >
          View Storefront & Reviews →
        </Link>
      </div>

      {/* Hero Card */}
      <div className="dl-card overflow-hidden rounded-[32px]">
        <div className="relative h-52 sm:h-64 w-full">
          <DishImage
            src={restaurant.coverImage}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#C6FF42]">
                Live Virtual Queue
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
                <DishImage
                  src={restaurant.logoImage}
                  alt={restaurant.name}
                  className="h-8 w-8 rounded-full object-cover border border-white/30"
                />
                {restaurant.name}
              </h1>
              <p className="text-xs text-white/80">
                {restaurant.branches[0].address}
              </p>
            </div>

            <div className="rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 px-4 py-2.5 text-right">
              <div className="text-[11px] text-white/75">
                Est. Wait (Party of {partySize})
              </div>
              <div className="font-mono text-2xl font-extrabold text-[var(--accent-primary)]">
                {estimate.minWaitMinutes}–{estimate.maxWaitMinutes} min
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {session.status !== "OPEN" && (
            <div className="rounded-2xl border border-amber-500/50 bg-amber-500/10 p-4 flex items-center gap-3 text-xs font-semibold text-amber-400">
              <PauseCircle className="h-5 w-5 shrink-0" />
              <span>
                Queue is currently {session.status}.{" "}
                {session.pauseReason || "Please check back shortly."}
              </span>
            </div>
          )}

          {/* Party Size Wait Preview */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Preview Wait Time by Party Size
            </label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 4, 6, 8].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPartySize(sz)}
                  className={`rounded-full px-4 py-2 text-xs font-bold border transition ${
                    partySize === sz
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                      : "dl-pill"
                  }`}
                >
                  {sz} {sz === 1 ? "Guest" : "Guests"}
                </button>
              ))}
            </div>
          </div>

          {/* Smart Queue Factors Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Groups Ahead", val: String(estimate.groupsAhead), icon: Users },
              {
                label: "Matching Tables Free",
                val: `${estimate.matchingTablesFree}/${estimate.matchingTablesTotal}`,
                icon: Utensils,
              },
              {
                label: "Avg Turnover",
                val: `${estimate.historicalTurnoverMin}m`,
                icon: Clock,
              },
              {
                label: "Upcoming Bookings",
                val: String(estimate.upcomingReservationsCount),
                icon: Sparkles,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-3.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{stat.label}</span>
                    <Icon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  </div>
                  <div className="font-mono text-lg font-extrabold mt-1">
                    {stat.val}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Floor Capacity Mix */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold">Current Table Inventory</h2>
            <div className="flex flex-wrap gap-2">
              {tables.map((t) => (
                <span
                  key={t.id}
                  className={`rounded-2xl border px-3 py-1.5 text-xs font-mono ${
                    t.status === "available"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 text-[var(--text-secondary)]"
                  }`}
                >
                  {t.code} ({t.seats}s) • {t.status.replaceAll("_", " ")}
                </span>
              ))}
            </div>
          </div>

          {/* Business Rule Disclaimer */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="h-4 w-4 shrink-0 text-[var(--accent-primary)] mt-0.5" />
            <span>
              <strong>Smart Queue Policy:</strong> Wait times update automatically as tables are released or upcoming reservations arrive. A virtual ticket provides live priority tracking, not a guaranteed seating minute. Arrival grace window is{" "}
              <strong>{session.arrivalGraceMinutes} mins</strong> once called.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs text-[var(--text-muted)]">
              Currently {activeQueue.length} active groups in virtual queue
            </div>
            <Link
              href={`/queue/${restaurant.slug}/join?party=${partySize}`}
              className={`dl-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold ${
                session.status !== "OPEN" ? "opacity-50 pointer-events-none" : ""
              }`}
            >
              Join Virtual Queue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

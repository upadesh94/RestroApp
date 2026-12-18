"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { SeatingZone } from "@/types/models";
import { DishImage } from "@/components/DishImage";

function JoinQueueInner({ slug }: { slug: string }) {
  const restaurant = RESTAURANTS.find((r) => r.slug === slug);
  if (!restaurant) notFound();

  const router = useRouter();
  const searchParams = useSearchParams();
  const initialParty = Number(searchParams.get("party")) || 2;

  const { user, getRestaurantQueueEstimate, joinSmartQueue, queueSessions } =
    useDineLoop();

  const [partySize, setPartySize] = useState(
    Math.min(12, Math.max(1, initialParty))
  );
  const [seatingPreference, setSeatingPreference] =
    useState<SeatingZone>("ANY");
  const [customerName, setCustomerName] = useState(user.name);
  const [customerPhone, setCustomerPhone] = useState(user.phone);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const estimate = getRestaurantQueueEstimate(restaurant.id, partySize);
  const session =
    queueSessions.find((s) => s.restaurantId === restaurant.id) ||
    queueSessions[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = joinSmartQueue({
      restaurantId: restaurant.id,
      partySize,
      seatingPreference,
      customerName,
      customerPhone,
      notes,
    });
    if (!res.ok || !res.ticket) {
      setError(res.error || "Unable to join queue.");
      return;
    }
    router.push(`/queue/ticket/${res.ticket.id}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up"
    >
      <div className="flex items-center gap-3">
        <Link
          href={`/queue/${restaurant.slug}`}
          className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
          aria-label="Back to restaurant queue details"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Join Virtual Queue
          </h1>
          <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 mt-0.5">
            <DishImage
              src={restaurant.logoImage}
              alt={restaurant.name}
              className="h-4 w-4 rounded-full object-cover"
            />
            {restaurant.name} • {restaurant.branches[0].name}
          </p>
        </div>
      </div>

      {/* Party Size Picker */}
      <section className="dl-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--accent-primary)]" />
            Party Size
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-mono font-bold text-[var(--accent-primary)]">
            <Clock className="h-3.5 w-3.5" />
            Est. {estimate.minWaitMinutes}–{estimate.maxWaitMinutes} mins
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setPartySize(sz)}
              className={`rounded-2xl py-2.5 text-sm font-mono font-extrabold border transition ${
                partySize === sz
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent shadow-md"
                  : "dl-pill"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </section>

      {/* Seating Zone */}
      <section className="dl-card rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Seating Preference</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { id: "ANY", label: "Any Available" },
              { id: "INDOOR", label: "Indoor" },
              { id: "OUTDOOR", label: "Patio / Outdoor" },
              { id: "BOOTH", label: "Cozy Booth" },
            ] as { id: SeatingZone; label: string }[]
          ).map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setSeatingPreference(z.id)}
              className={`rounded-2xl py-2.5 px-3 text-xs font-bold border transition ${
                seatingPreference === z.id
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                  : "dl-pill"
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>
      </section>

      {/* Guest Verification & Notes */}
      <section className="dl-card rounded-3xl p-5 space-y-4">
        <h2 className="text-sm font-bold">Guest Details for SMS / Push Alerts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-secondary)] font-semibold">
              Full Name
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full dl-pill rounded-2xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-secondary)] font-semibold">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full dl-pill rounded-2xl px-4 py-2.5 text-sm font-mono focus:outline-none"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--text-secondary)] font-semibold">
            Special Notes (optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., High chair needed, wheelchair accessible..."
            className="w-full dl-pill rounded-2xl px-4 py-2.5 text-sm focus:outline-none"
          />
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-4 flex items-center gap-2.5 text-xs font-semibold text-rose-400">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="dl-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Grace window: {session.arrivalGraceMinutes} mins once called
          </div>
          <div className="text-sm font-extrabold">
            {estimate.groupsAhead} groups ahead • Est.{" "}
            {estimate.minWaitMinutes}–{estimate.maxWaitMinutes} mins
          </div>
        </div>

        <button
          type="submit"
          className="dl-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
        >
          Get Queue Ticket <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

export function JoinSmartQueueScreen({ slug }: { slug: string }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-center text-xs text-[var(--text-muted)]">
          Loading queue form...
        </div>
      }
    >
      <JoinQueueInner slug={slug} />
    </Suspense>
  );
}

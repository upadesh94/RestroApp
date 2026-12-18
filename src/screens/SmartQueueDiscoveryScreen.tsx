"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Clock,
  History,
  PauseCircle,
  Search,
  Sparkles,
  Star,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { isActiveQueueStatus } from "@/lib/smartQueueEngine";
import { DishImage } from "@/components/DishImage";

export function SmartQueueDiscoveryScreen() {
  const {
    queueSessions,
    queueTickets,
    managedTables,
    getRestaurantQueueEstimate,
    offlineMode,
    setOfflineMode,
    user,
  } = useDineLoop();

  const [partySize, setPartySize] = useState(2);
  const [search, setSearch] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([
    "rest-ember",
    "rest-roast",
  ]);
  const [showCompare, setShowCompare] = useState(false);

  const customerId = user.isGuest ? "usr-guest" : "usr-alex";
  const myActiveTicket = queueTickets.find(
    (t) => t.customerId === customerId && isActiveQueueStatus(t.status)
  );

  const cards = useMemo(() => {
    return RESTAURANTS.filter((r) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        r.cuisine.some((c) => c.toLowerCase().includes(q)) ||
        r.branches[0].area.toLowerCase().includes(q)
      );
    })
      .map((rest) => {
        const session =
          queueSessions.find((s) => s.restaurantId === rest.id) ||
          queueSessions[0];
        const estimate = getRestaurantQueueEstimate(rest.id, partySize);
        const activeCount = queueTickets.filter(
          (t) => t.restaurantId === rest.id && isActiveQueueStatus(t.status)
        ).length;
        const freeTables = managedTables.filter(
          (tb) => tb.restaurantId === rest.id && tb.status === "available"
        ).length;
        return {
          rest,
          session,
          estimate,
          activeCount,
          freeTables,
        };
      })
      .sort((a, b) => a.estimate.minWaitMinutes - b.estimate.minWaitMinutes);
  }, [
    search,
    queueSessions,
    getRestaurantQueueEstimate,
    partySize,
    queueTickets,
    managedTables,
  ]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 3
        ? [...prev.slice(1), id]
        : [...prev, id]
    );
  };

  const comparedCards = cards.filter((c) => compareIds.includes(c.rest.id));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-bold text-[var(--accent-primary)]">
            <Clock className="h-3.5 w-3.5" />
            DineLoop Smart Queue • Live Wait Times
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Skip the Line. Pre-Order Ahead.
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Compare live wait ranges, join remotely, and order ahead while your table prepares.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOfflineMode(!offlineMode)}
            className={`dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${
              offlineMode ? "border-rose-500 text-rose-400" : ""
            }`}
          >
            {offlineMode ? (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                Offline Mode
              </>
            ) : (
              <>
                <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                Live Sync
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowCompare((s) => !s)}
            className={`dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${
              showCompare ? "border-[var(--accent-primary)] text-[var(--accent-primary)]" : ""
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Compare ({compareIds.length})
          </button>

          <Link
            href="/queue/history"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
          >
            <History className="h-3.5 w-3.5" />
            History
          </Link>
        </div>
      </div>

      {/* Active Queue Ticket Resume Banner */}
      {myActiveTicket && (
        <Link
          href={`/queue/ticket/${myActiveTicket.id}`}
          className="dl-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 border-2 border-[var(--accent-primary)]/60 hover:border-[var(--accent-primary)] transition"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-mono text-sm font-extrabold">
              {myActiveTicket.queueToken}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Active Queue Ticket • {myActiveTicket.status.replaceAll("_", " ")}
              </div>
              <div className="text-base font-extrabold">
                {myActiveTicket.restaurantName} • Party of {myActiveTicket.partySize}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                {myActiveTicket.queuePosition > 0
                  ? `Position #${myActiveTicket.queuePosition} • Est. ${myActiveTicket.estimatedWaitMin}–${myActiveTicket.estimatedWaitMax} mins`
                  : `Table ${myActiveTicket.assignedTableCode || "Assigned"} Ready`}
              </div>
            </div>
          </div>

          <span className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold">
            Live Ticket <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}

      {/* Offline State Banner */}
      {offlineMode && (
        <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <WifiOff className="h-5 w-5 text-rose-400" />
            <div>
              <div className="text-sm font-bold text-rose-400">
                Connection Offline — Showing Last Known Wait Estimates
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Joining new queues or confirming arrival requires an active connection.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOfflineMode(false)}
            className="dl-btn-primary rounded-full px-4 py-2 text-xs font-bold"
          >
            Reconnect
          </button>
        </div>
      )}

      {/* Search & Party Size Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="dl-card flex flex-1 items-center gap-3 rounded-2xl px-4 py-2.5">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter cafes, areas or cuisines..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        <div className="dl-card flex items-center gap-1.5 rounded-2xl px-3 py-2">
          <Users className="h-4 w-4 text-[var(--accent-primary)] mr-1" />
          <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">
            Party:
          </span>
          {[2, 4, 6, 8].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setPartySize(sz)}
              className={`rounded-full px-3 py-1 text-xs font-mono font-bold transition ${
                partySize === sz
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)]"
                  : "dl-pill"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Comparison Panel */}
      {showCompare && comparedCards.length > 0 && (
        <section className="dl-card rounded-3xl p-5 space-y-4 border border-[var(--accent-primary)]/40">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-[var(--accent-primary)]" />
              Side-by-Side Wait Comparison (Party of {partySize})
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Pick up to 3 restaurants below
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {comparedCards.map(({ rest, session, estimate, activeCount }) => (
              <div
                key={rest.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm inline-flex items-center gap-2">
                    <DishImage
                      src={rest.logoImage}
                      alt={rest.name}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    {rest.name}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-[var(--accent-primary)]">
                    {estimate.minWaitMinutes}–{estimate.maxWaitMinutes}m
                  </span>
                </div>
                <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                  <div className="flex justify-between">
                    <span>Groups Ahead</span>
                    <span className="font-mono font-bold">{estimate.groupsAhead}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Active Queue</span>
                    <span className="font-mono font-bold">{activeCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Matching Free Tables</span>
                    <span className="font-mono font-bold">
                      {estimate.matchingTablesFree}/{estimate.matchingTablesTotal}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Turnover</span>
                    <span className="font-mono font-bold">
                      {session.avgTurnoverMinutes} min
                    </span>
                  </div>
                </div>
                <Link
                  href={`/queue/${rest.slug}/join?party=${partySize}`}
                  className="dl-btn-primary block text-center rounded-full py-2 text-xs font-bold"
                >
                  Join {rest.name}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Restaurant Cards */}
      {cards.length === 0 ? (
        <div className="dl-card rounded-3xl p-10 text-center space-y-2">
          <div className="text-base font-bold">No matching restaurants</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Clear your search filter to see all nearby Smart Queue partners.
          </p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="dl-btn-primary rounded-full px-5 py-2 text-xs font-bold mt-2"
          >
            Show All Spots
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.map(({ rest, session, estimate, activeCount, freeTables }) => {
            const isPaused = session.status !== "OPEN";
            const isCompared = compareIds.includes(rest.id);

            return (
              <div
                key={rest.id}
                className="dl-card overflow-hidden rounded-3xl flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 w-full overflow-hidden">
                    <DishImage
                      src={rest.coverImage}
                      alt={rest.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
                          isPaused
                            ? "bg-amber-500/85 text-black"
                            : "bg-black/65 text-white"
                        }`}
                      >
                        {isPaused ? (
                          <>
                            <PauseCircle className="h-3.5 w-3.5" />
                            Queue Paused
                          </>
                        ) : (
                          <>
                            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                            {estimate.minWaitMinutes}–{estimate.maxWaitMinutes} min wait
                          </>
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleCompare(rest.id)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-md border transition ${
                          isCompared
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent"
                            : "bg-black/55 text-white border-white/20"
                        }`}
                      >
                        {isCompared ? "Comparing" : "+ Compare"}
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between">
                      <div>
                        <div className="text-lg font-extrabold flex items-center gap-2">
                          <DishImage
                            src={rest.logoImage}
                            alt={rest.name}
                            className="h-6 w-6 rounded-full object-cover border border-white/40"
                          />
                          {rest.name}
                        </div>
                        <div className="text-[11px] text-white/80">
                          {rest.branches[0].area} • {rest.branches[0].distanceKm} km
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-xs font-bold">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {rest.rating}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="grid grid-cols-3 gap-2 text-center rounded-2xl bg-[var(--bg-surface-elevated)]/60 p-2.5">
                      <div>
                        <div className="text-[10px] text-[var(--text-muted)]">Ahead</div>
                        <div className="font-mono text-sm font-extrabold">
                          {estimate.groupsAhead}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[var(--text-muted)]">Free Tables</div>
                        <div className="font-mono text-sm font-extrabold text-emerald-500">
                          {freeTables}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[var(--text-muted)]">In Queue</div>
                        <div className="font-mono text-sm font-extrabold">
                          {activeCount}
                        </div>
                      </div>
                    </div>

                    {session.allowPreOrder && (
                      <div className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        Order-ahead synced with kitchen ({session.activeKitchenOrders}/{session.kitchenCapacityLimit} load)
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 flex gap-2">
                  <Link
                    href={`/queue/${rest.slug}?party=${partySize}`}
                    className="dl-pill flex-1 text-center rounded-full py-2.5 text-xs font-semibold"
                  >
                    Live Details
                  </Link>
                  <Link
                    href={`/queue/${rest.slug}/join?party=${partySize}`}
                    className={`dl-btn-primary flex-1 text-center rounded-full py-2.5 text-xs font-bold ${
                      isPaused ? "opacity-50 pointer-events-none" : ""
                    }`}
                  >
                    Join Queue →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

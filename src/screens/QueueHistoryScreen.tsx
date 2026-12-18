"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ChefHat, Clock, History } from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { formatElapsedMins, formatINR } from "@/lib/formatting";

export function QueueHistoryScreen() {
  const { queueTickets } = useDineLoop();

  const sorted = [...queueTickets].sort(
    (a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/queue"
            className="dl-pill flex h-9 w-9 items-center justify-center rounded-full"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <History className="h-5 w-5 text-[var(--accent-primary)]" />
              Queue History
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Past & active virtual queue passes and order-ahead receipts
            </p>
          </div>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="dl-card rounded-3xl p-10 text-center space-y-3">
          <Clock className="mx-auto h-10 w-10 text-[var(--text-muted)]" />
          <div className="text-base font-bold">No Queue History Yet</div>
          <Link
            href="/queue"
            className="dl-btn-primary inline-block rounded-full px-6 py-2.5 text-xs font-bold"
          >
            Discover Live Queues
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((tkt) => (
            <div
              key={tkt.id}
              className="dl-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-extrabold">
                    {tkt.queueToken}
                  </span>
                  <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                    {tkt.status.replaceAll("_", " ")}
                  </span>
                  {tkt.assignedTableCode && (
                    <span className="dl-pill rounded-full px-2.5 py-0.5 text-[10px] font-mono">
                      Table {tkt.assignedTableCode}
                    </span>
                  )}
                </div>

                <div className="text-sm font-bold">
                  {tkt.restaurantName} • Party of {tkt.partySize}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {tkt.customerName} • Joined {formatElapsedMins(tkt.joinedAt)}
                </div>

                {tkt.preOrder && (
                  <div className="text-xs text-emerald-500 font-semibold inline-flex items-center gap-1 pt-0.5">
                    <ChefHat className="h-3.5 w-3.5" />
                    Pre-Order {tkt.preOrder.orderNumber} •{" "}
                    {formatINR(tkt.preOrder.total)}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/queue/ticket/${tkt.id}`}
                  className="dl-pill rounded-full px-4 py-2 text-xs font-semibold"
                >
                  View Pass
                </Link>
                <Link
                  href={`/queue/${tkt.restaurantSlug}/join?party=${tkt.partySize}`}
                  className="dl-btn-primary rounded-full px-4 py-2 text-xs font-bold"
                >
                  Re-Join
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

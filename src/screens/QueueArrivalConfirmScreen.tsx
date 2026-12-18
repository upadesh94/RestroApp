"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";

export function QueueArrivalConfirmScreen() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { queueTickets, confirmQueueArrival } = useDineLoop();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const iv = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  const ticket = queueTickets.find((t) => t.id === params.id);
  if (!ticket) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Ticket Not Found</h1>
        <Link href="/queue" className="dl-btn-primary rounded-full px-6 py-3 text-sm font-bold">
          Back to Smart Queue
        </Link>
      </div>
    );
  }

  const deadlineMs = ticket.arrivalDeadlineAt
    ? new Date(ticket.arrivalDeadlineAt).getTime()
    : nowMs + 10 * 60_000;
  const remainingSec = Math.max(0, Math.floor((deadlineMs - nowMs) / 1000));
  const remMins = Math.floor(remainingSec / 60);
  const remSecs = remainingSec % 60;

  const handleConfirm = () => {
    const res = confirmQueueArrival(ticket.id);
    if (!res.ok) {
      setError(res.error || "Unable to confirm arrival.");
      return;
    }
    router.push(`/queue/ticket/${ticket.id}`);
  };

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <Link
        href={`/queue/ticket/${ticket.id}`}
        className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Ticket {ticket.queueToken}
      </Link>

      <div className="dl-card rounded-[34px] p-6 sm:p-8 text-center space-y-5 border-2 border-[var(--accent-primary)]/50">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
          <MapPin className="h-8 w-8" />
        </div>

        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {ticket.restaurantName} • {ticket.branchName}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold">
            {ticket.status === "ARRIVAL_CONFIRMED"
              ? "Arrival Confirmed!"
              : "Confirm Your Arrival"}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Token <span className="font-mono font-bold">{ticket.queueToken}</span>{" "}
            • Party of {ticket.partySize}
            {ticket.assignedTableCode && (
              <>
                {" "}
                • Assigned{" "}
                <strong className="text-[var(--text-primary)]">
                  Table {ticket.assignedTableCode}
                </strong>
              </>
            )}
          </p>
        </div>

        {ticket.status === "CALLED" && (
          <div className="rounded-3xl bg-[var(--bg-surface-elevated)]/65 border border-[var(--border-subtle)] p-4 space-y-1">
            <div className="text-xs text-[var(--text-muted)] flex items-center justify-center gap-1">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Hold Expires In
            </div>
            <div className="font-mono text-3xl font-black text-amber-400">
              {String(remMins).padStart(2, "0")}:{String(remSecs).padStart(2, "0")}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              Check in at the host stand before the hold timer finishes to avoid no-show release.
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-3 flex items-center gap-2 text-xs font-semibold text-rose-400 text-left">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {ticket.status === "ARRIVAL_CONFIRMED" ? (
          <div className="rounded-2xl bg-emerald-500/15 text-emerald-500 p-4 text-sm font-bold flex items-center justify-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Host notified! Proceed to Table {ticket.assignedTableCode}.
          </div>
        ) : ticket.status === "CALLED" ? (
          <button
            type="button"
            onClick={handleConfirm}
            className="dl-btn-primary w-full rounded-full py-4 text-sm font-extrabold flex items-center justify-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            I&apos;m Here — Confirm Arrival
          </button>
        ) : (
          <div className="rounded-2xl border border-[var(--border-subtle)] p-4 text-xs text-[var(--text-secondary)]">
            Arrival confirmation opens as soon as the host assigns a table and calls your ticket ({ticket.status.replaceAll("_", " ")}).
          </div>
        )}
      </div>
    </div>
  );
}

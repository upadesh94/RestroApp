"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ChefHat,
  Clock,
  Info,
  Sparkles,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { isActiveQueueStatus } from "@/lib/smartQueueEngine";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { formatElapsedMins, formatINR } from "@/lib/formatting";

export function VirtualQueueTicketScreen() {
  const params = useParams<{ id: string }>();
  const {
    queueTickets,
    queueNotifications,
    cancelSmartQueueTicket,
    markQueueNotificationsRead,
  } = useDineLoop();

  const ticket = queueTickets.find((t) => t.id === params.id);

  if (!ticket) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Queue Ticket Not Found</h1>
        <Link
          href="/queue"
          className="dl-btn-primary inline-block rounded-full px-6 py-3 text-sm font-bold"
        >
          Discover Live Queues
        </Link>
      </div>
    );
  }

  const active = isActiveQueueStatus(ticket.status);
  const ticketNotifs = queueNotifications.filter((n) => n.ticketId === ticket.id);
  const progressPct =
    ticket.status === "SEATED" || ticket.status === "ARRIVAL_CONFIRMED"
      ? 100
      : ticket.status === "CALLED"
      ? 92
      : ticket.status === "WAITING"
      ? Math.max(25, Math.min(88, 100 - ticket.queuePosition * 18))
      : ticket.status === "REQUESTED"
      ? 15
      : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <Link
          href="/queue"
          className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Smart Queue Discovery
        </Link>

        <Link
          href="/staff/queue"
          className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
        >
          Host Console View →
        </Link>
      </div>

      {/* Turn Approaching / Called Alert Banner */}
      {ticket.status === "CALLED" && (
        <div className="rounded-3xl border-2 border-[#C6FF42] bg-[#C6FF42]/10 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#C6FF42]">
              Your Table {ticket.assignedTableCode} Is Ready!
            </div>
            <div className="text-base font-extrabold">
              Please confirm your arrival at the host desk now.
            </div>
          </div>
          <Link
            href={`/queue/ticket/${ticket.id}/arrive`}
            className="dl-btn-primary rounded-full px-5 py-3 text-xs font-bold"
          >
            Confirm Arrival →
          </Link>
        </div>
      )}

      {/* Digital Queue Pass */}
      <section className="dl-card relative overflow-hidden rounded-[34px] p-6 sm:p-8 border-2 border-[var(--accent-primary)]/45 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-bold uppercase text-[var(--accent-primary)]">
              <span
                className={`h-2 w-2 rounded-full ${
                  active ? "bg-emerald-400 animate-pulse" : "bg-[var(--text-muted)]"
                }`}
              />
              {ticket.status.replaceAll("_", " ")}
            </span>
            <div className="text-xs text-[var(--text-secondary)]">
              {ticket.restaurantName} • {ticket.branchName}
            </div>
            <h1 className="font-mono text-4xl sm:text-5xl font-black tracking-tight">
              {ticket.queueToken}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Users className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                {ticket.partySize} guests • {ticket.seatingPreference}
              </span>
              <span>•</span>
              <span>Joined {formatElapsedMins(ticket.joinedAt)}</span>
            </div>
          </div>

          <div className="shrink-0">
            <QrCodeSvg value={`DINELOOP:QUEUE:${ticket.queueToken}:${ticket.id}`} size={104} />
          </div>
        </div>

        {/* Live Tracking Progress & Position */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-[var(--text-muted)]">
                Current Queue Position
              </div>
              <div className="font-mono text-2xl font-extrabold">
                {ticket.queuePosition > 0
                  ? `#${ticket.queuePosition} in line`
                  : ticket.assignedTableCode
                  ? `Table ${ticket.assignedTableCode}`
                  : ticket.status}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-[var(--text-muted)] flex items-center justify-end gap-1">
                <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Estimated Wait
              </div>
              <div className="font-mono text-2xl font-extrabold text-[var(--accent-primary)]">
                {active
                  ? `${ticket.estimatedWaitMin}–${ticket.estimatedWaitMax} min`
                  : "Completed"}
              </div>
            </div>
          </div>

          <div className="h-3 w-full rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F58220] to-[#C6FF42] transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)]">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              Server-calculated live wait range; position cannot be modified manually. Not a guaranteed seating minute.
            </span>
          </div>
        </div>

        {/* Attached Pre-Order Summary or CTA */}
        {ticket.preOrder ? (
          <div className="rounded-3xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                <ChefHat className="h-4 w-4" />
                Pre-Order {ticket.preOrder.orderNumber} •{" "}
                {ticket.preOrder.status.replaceAll("_", " ")}
              </div>
              <div className="text-sm font-bold mt-0.5">
                {ticket.preOrder.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Total {formatINR(ticket.preOrder.total)} ({ticket.preOrder.paymentStatus})
              </div>
            </div>
            {ticket.preOrder.linkedOrderId && (
              <Link
                href={`/orders/${ticket.preOrder.linkedOrderId}`}
                className="dl-btn-primary rounded-full px-4 py-2 text-xs font-bold"
              >
                Track Kitchen Prep →
              </Link>
            )}
          </div>
        ) : (
          active && (
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-extrabold flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                  Pre-Order Food While You Wait
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Your dishes sync with kitchen capacity so food hits your table right after you sit.
                </p>
              </div>
              <Link
                href={`/queue/ticket/${ticket.id}/pre-order`}
                className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                Pre-Order Menu
              </Link>
            </div>
          )
        )}

        {/* Ticket Actions */}
        {active && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex gap-2">
              {(ticket.status === "CALLED" || ticket.status === "ARRIVAL_CONFIRMED") && (
                <Link
                  href={`/queue/ticket/${ticket.id}/arrive`}
                  className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Arrival Pass
                </Link>
              )}
              {!ticket.preOrder && (
                <Link
                  href={`/queue/ticket/${ticket.id}/pre-order`}
                  className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  Order Ahead
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => cancelSmartQueueTicket(ticket.id)}
              className="dl-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-rose-400 hover:border-rose-400"
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel Ticket
            </button>
          </div>
        )}
      </section>

      {/* Live Push / Wait-Change Notifications Log */}
      {ticketNotifs.length > 0 && (
        <section className="dl-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Bell className="h-4 w-4 text-[var(--accent-primary)]" />
              Real-Time Queue Alerts ({ticketNotifs.length})
            </h2>
            <button
              type="button"
              onClick={markQueueNotificationsRead}
              className="text-xs font-semibold text-[var(--accent-primary)]"
            >
              Mark read
            </button>
          </div>
          <div className="space-y-2">
            {ticketNotifs.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 px-3.5 py-2.5 text-xs"
              >
                <div className="font-bold">{n.title}</div>
                <div className="text-[var(--text-secondary)]">{n.body}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

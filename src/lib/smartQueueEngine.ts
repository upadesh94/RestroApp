import type {
  ManagedTable,
  QueueSessionConfig,
  QueueTicket,
  QueueTicketStatus,
  QueueWaitEstimate,
  TableReservation,
} from "@/types/models";

const ALLOWED_TRANSITIONS: Record<QueueTicketStatus, QueueTicketStatus[]> = {
  REQUESTED: ["WAITING", "REJECTED", "CANCELLED", "EXPIRED"],
  WAITING: ["CALLED", "CANCELLED", "EXPIRED"],
  CALLED: ["ARRIVAL_CONFIRMED", "SEATED", "NO_SHOW", "CANCELLED"],
  ARRIVAL_CONFIRMED: ["SEATED", "NO_SHOW", "CANCELLED"],
  SEATED: [],
  REJECTED: [],
  CANCELLED: [],
  EXPIRED: [],
  NO_SHOW: [],
};

export function isActiveQueueStatus(status: QueueTicketStatus): boolean {
  return (
    status === "REQUESTED" ||
    status === "WAITING" ||
    status === "CALLED" ||
    status === "ARRIVAL_CONFIRMED"
  );
}

export function canTransitionQueueTicket(
  from: QueueTicketStatus,
  to: QueueTicketStatus
): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function estimateSmartQueueWait(params: {
  session: QueueSessionConfig;
  tables: ManagedTable[];
  activeTickets: QueueTicket[];
  reservations: TableReservation[];
  partySize: number;
  selfTicketId?: string;
  triggerReason?: string;
}): QueueWaitEstimate {
  const {
    session,
    tables,
    activeTickets,
    reservations,
    partySize,
    selfTicketId,
    triggerReason = "LIVE_RECALC",
  } = params;

  const restTables = tables.filter((t) => t.restaurantId === session.restaurantId);
  const matching = restTables.filter((t) => t.seats >= partySize);
  const pool = matching.length > 0 ? matching : restTables;

  const freeTables = pool.filter((t) => t.status === "available");
  const occupiedTables = pool.filter(
    (t) => t.status === "occupied" || t.status === "bill_requested"
  );

  const ordered = activeTickets
    .filter(
      (t) =>
        t.restaurantId === session.restaurantId &&
        isActiveQueueStatus(t.status) &&
        t.id !== selfTicketId
    )
    .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());

  const self = selfTicketId
    ? activeTickets.find((t) => t.id === selfTicketId)
    : undefined;

  const groupsAhead = ordered.filter((t) => {
    const before = self
      ? new Date(t.joinedAt).getTime() < new Date(self.joinedAt).getTime()
      : true;
    const compatible = t.partySize <= partySize + 2 || partySize <= t.partySize + 2;
    return before && compatible;
  }).length;

  const upcomingReservationsCount = reservations.filter(
    (r) =>
      r.restaurantId === session.restaurantId &&
      r.status === "confirmed" &&
      r.partySize <= partySize + 2
  ).length;

  const turnover = Math.max(15, session.avgTurnoverMinutes);
  const effectiveFreeSlots = Math.max(0, freeTables.length - upcomingReservationsCount);

  if (effectiveFreeSlots > groupsAhead) {
    return {
      restaurantId: session.restaurantId,
      partySize,
      groupsAhead,
      matchingTablesTotal: pool.length,
      matchingTablesFree: freeTables.length,
      upcomingReservationsCount,
      historicalTurnoverMin: turnover,
      minWaitMinutes: 0,
      maxWaitMinutes: 5,
      triggerReason,
      calculatedAt: new Date().toISOString(),
    };
  }

  const remainingList = occupiedTables
    .map((t) =>
      t.status === "bill_requested" ? 6 : Math.round(turnover * 0.45)
    )
    .sort((a, b) => a - b);

  const effectiveDepth = Math.max(0, groupsAhead - effectiveFreeSlots);
  const poolSize = Math.max(1, pool.length);
  const cycleCount = Math.floor(effectiveDepth / poolSize);
  const slotIndex = effectiveDepth % poolSize;

  const nextReleaseWait =
    remainingList[slotIndex] ?? Math.round(turnover * 0.58);
  const partyFactor = partySize >= 6 ? 5 : 0;
  const reservationPressure = upcomingReservationsCount * 4;

  const base =
    nextReleaseWait +
    cycleCount * turnover +
    partyFactor +
    reservationPressure;

  const minWait = Math.min(180, Math.max(3, Math.round(base * 0.8)));
  const maxWait = Math.min(200, Math.max(minWait + 5, Math.ceil(base * 1.2)));

  return {
    restaurantId: session.restaurantId,
    partySize,
    groupsAhead,
    matchingTablesTotal: pool.length,
    matchingTablesFree: freeTables.length,
    upcomingReservationsCount,
    historicalTurnoverMin: turnover,
    minWaitMinutes: minWait,
    maxWaitMinutes: maxWait,
    triggerReason,
    calculatedAt: new Date().toISOString(),
  };
}

import test from "node:test";
import assert from "node:assert/strict";
import {
  canTransitionQueueTicket,
  estimateSmartQueueWait,
  isActiveQueueStatus,
} from "./smartQueueEngine.ts";

const baseSession = {
  id: "qs-ember",
  restaurantId: "rest-ember",
  status: "OPEN",
  nextSequenceNumber: 112,
  avgTurnoverMinutes: 40,
  arrivalGraceMinutes: 8,
  autoExpireMinutes: 15,
  maxPartySize: 12,
  allowPreOrder: true,
  kitchenCapacityLimit: 16,
  activeKitchenOrders: 4,
};

const sampleTables = [
  { id: "t1", restaurantId: "rest-ember", code: "T1", token: "tok-1", nfcTagId: "nfc-1", seats: 4, status: "available", waiterName: "Ravi", qrUrl: "" },
  { id: "t2", restaurantId: "rest-ember", code: "T2", token: "tok-2", nfcTagId: "nfc-2", seats: 4, status: "occupied", waiterName: "Ravi", qrUrl: "" },
  { id: "t3", restaurantId: "rest-ember", code: "T3", token: "tok-3", nfcTagId: "nfc-3", seats: 2, status: "bill_requested", waiterName: "Ananya", qrUrl: "" },
];

test("queue state transitions enforce server-side lifecycle", () => {
  assert.equal(canTransitionQueueTicket("REQUESTED", "WAITING"), true);
  assert.equal(canTransitionQueueTicket("WAITING", "SEATED"), false);
  assert.equal(canTransitionQueueTicket("CALLED", "ARRIVAL_CONFIRMED"), true);
  assert.equal(isActiveQueueStatus("WAITING"), true);
  assert.equal(isActiveQueueStatus("NO_SHOW"), false);
});

test("wait range returns 0-5 when matching table is free", () => {
  const est = estimateSmartQueueWait({
    session: baseSession,
    tables: sampleTables,
    activeTickets: [],
    reservations: [],
    partySize: 4,
  });
  assert.equal(est.minWaitMinutes, 0);
  assert.equal(est.maxWaitMinutes, 5);
});

test("wait range scales with groups ahead and reservations", () => {
  const active = [
    {
      id: "qt-1",
      queueToken: "E-101",
      restaurantId: "rest-ember",
      restaurantName: "Ember",
      restaurantSlug: "ember",
      branchName: "Indiranagar",
      customerId: "cust-1",
      customerName: "Asha",
      customerPhone: "999",
      partySize: 4,
      seatingPreference: "ANY",
      status: "WAITING",
      queuePosition: 1,
      estimatedWaitMin: 5,
      estimatedWaitMax: 10,
      joinedAt: "2026-12-14T10:00:00Z",
    },
    {
      id: "qt-2",
      queueToken: "E-102",
      restaurantId: "rest-ember",
      restaurantName: "Ember",
      restaurantSlug: "ember",
      branchName: "Indiranagar",
      customerId: "cust-2",
      customerName: "Karan",
      customerPhone: "888",
      partySize: 4,
      seatingPreference: "ANY",
      status: "WAITING",
      queuePosition: 2,
      estimatedWaitMin: 15,
      estimatedWaitMax: 25,
      joinedAt: "2026-12-14T10:02:00Z",
    },
  ];

  const est = estimateSmartQueueWait({
    session: baseSession,
    tables: sampleTables,
    activeTickets: active,
    reservations: [
      {
        id: "r1",
        restaurantId: "rest-ember",
        guestName: "Neha",
        phone: "777",
        partySize: 4,
        dateLabel: "Today",
        timeSlot: "7:30 PM",
        status: "confirmed",
      },
    ],
    partySize: 4,
  });

  assert.equal(est.groupsAhead, 2);
  assert.ok(est.minWaitMinutes >= 10);
  assert.ok(est.maxWaitMinutes > est.minWaitMinutes);
});

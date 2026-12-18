package com.dineloop.backend

import com.dineloop.backend.engine.SmartQueueEstimator
import com.dineloop.backend.models.*
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class SmartQueueEstimatorTest {
    private val restaurant = QueueRestaurant(
        id = "rest-1",
        tenantId = "t-1",
        slug = "test-bistro",
        name = "Test Bistro",
        branchName = "Central",
        area = "Indiranagar",
        city = "Bengaluru",
        distanceKm = 1.0,
        rating = 4.8,
        cuisine = listOf("Cafe"),
        avgTurnoverMinutes = 40,
        kitchenCapacityLimit = 15,
    )

    @Test
    fun estimateWaitRange_returnsImmediateWindow_whenCompatibleTableFree() {
        val tables = listOf(
            RestaurantTable("t1", "t-1", "rest-1", "T-01", 4, status = TableStatus.AVAILABLE),
            RestaurantTable("t2", "t-1", "rest-1", "T-02", 4, status = TableStatus.OCCUPIED),
        )
        val est = SmartQueueEstimator.estimateWaitRange(
            restaurant = restaurant,
            tables = tables,
            activeTickets = emptyList(),
            upcomingReservations = emptyList(),
            partySize = 4,
        )
        assertEquals(0, est.minWaitMinutes)
        assertEquals(5, est.maxWaitMinutes)
    }

    @Test
    fun estimateWaitRange_increasesWithQueueDepthAndReservations() {
        val now = 1_000_000_000L
        val tables = listOf(
            RestaurantTable("t1", "t-1", "rest-1", "T-01", 4, status = TableStatus.OCCUPIED, occupiedSinceEpochMs = now - 10 * 60_000L),
            RestaurantTable("t2", "t-1", "rest-1", "T-02", 4, status = TableStatus.OCCUPIED, occupiedSinceEpochMs = now - 15 * 60_000L),
        )
        val ticketAhead = QueueTicket(
            id = "tkt-1",
            tenantId = "t-1",
            sessionId = "s-1",
            restaurantId = "rest-1",
            restaurantName = "Test Bistro",
            customerId = "c-1",
            customerName = "A",
            customerPhone = "999",
            queueToken = "TE-101",
            partySize = 4,
            status = QueueTicketStatus.WAITING,
            queuePosition = 1,
            estimatedWaitMin = 10,
            estimatedWaitMax = 15,
            joinedAtEpochMs = now - 60_000L,
            expiresAtEpochMs = now + 3_600_000L,
        )

        val estBase = SmartQueueEstimator.estimateWaitRange(
            restaurant = restaurant,
            tables = tables,
            activeTickets = listOf(ticketAhead),
            upcomingReservations = emptyList(),
            partySize = 4,
            nowEpochMs = now,
        )
        val estWithReservation = SmartQueueEstimator.estimateWaitRange(
            restaurant = restaurant,
            tables = tables,
            activeTickets = listOf(ticketAhead),
            upcomingReservations = listOf(UpcomingReservation("r-1", "rest-1", 4, 20, "T-01")),
            partySize = 4,
            nowEpochMs = now,
        )

        assertTrue(estBase.minWaitMinutes > 5)
        assertTrue(estWithReservation.maxWaitMinutes > estBase.maxWaitMinutes)
    }

    @Test
    fun stateTransitions_enforceValidQueueLifecycle() {
        assertTrue(SmartQueueEstimator.canTransition(QueueTicketStatus.REQUESTED, QueueTicketStatus.WAITING))
        assertTrue(SmartQueueEstimator.canTransition(QueueTicketStatus.WAITING, QueueTicketStatus.CALLED))
        assertTrue(SmartQueueEstimator.canTransition(QueueTicketStatus.CALLED, QueueTicketStatus.ARRIVAL_CONFIRMED))
        assertTrue(SmartQueueEstimator.canTransition(QueueTicketStatus.ARRIVAL_CONFIRMED, QueueTicketStatus.SEATED))

        // Invalid jumps
        assertFalse(SmartQueueEstimator.canTransition(QueueTicketStatus.REQUESTED, QueueTicketStatus.SEATED))
        assertFalse(SmartQueueEstimator.canTransition(QueueTicketStatus.CANCELLED, QueueTicketStatus.WAITING))
        assertFalse(SmartQueueEstimator.canTransition(QueueTicketStatus.SEATED, QueueTicketStatus.CANCELLED))
    }
}

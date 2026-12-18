package com.dineloop.shared.smartqueue

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class SmartQueueEngineTest {
    private val rest = SharedRestaurantQueueInfo(
        id = "rest-ember",
        slug = "ember-and-bun",
        name = "Ember & Bun",
        branchName = "Indiranagar 100ft Rd",
        area = "Indiranagar",
        distanceKm = 1.2,
        rating = 4.8,
        avgTurnoverMinutes = 38,
        kitchenCapacityLimit = 18,
        activeKitchenOrders = 6,
    )

    @Test
    fun estimateWaitRange_handlesImmediateAndQueuedParties() {
        val freeTables = listOf(
            SharedTableSlot("t1", "rest-ember", "T-01", 4, SmartQueueTableStatus.AVAILABLE)
        )
        val immediate = SmartQueueEngine.estimateWaitRange(rest, freeTables, emptyList(), 0, 4)
        assertEquals("0–5 mins", immediate.formattedRange)

        val busyTables = listOf(
            SharedTableSlot("t1", "rest-ember", "T-01", 4, SmartQueueTableStatus.OCCUPIED, 10)
        )
        val queued = SmartQueueEngine.estimateWaitRange(rest, busyTables, emptyList(), 1, 4)
        assertTrue(queued.minWaitMinutes >= 15)
        assertTrue(queued.maxWaitMinutes > queued.minWaitMinutes)
    }

    @Test
    fun stateMachine_validatesTransitions() {
        assertTrue(SmartQueueEngine.canTransition(SmartQueueTicketStatus.REQUESTED, SmartQueueTicketStatus.WAITING))
        assertFalse(SmartQueueEngine.canTransition(SmartQueueTicketStatus.CANCELLED, SmartQueueTicketStatus.SEATED))
    }
}

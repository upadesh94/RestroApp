package com.dineloop.shared.smartqueue

import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Shared Kotlin Multiplatform Smart Queue Engine.
 * Provides consistent wait-time estimation, transition validation, and pre-order math across Android & iOS.
 */
object SmartQueueEngine {

    private val allowedTransitions: Map<SmartQueueTicketStatus, Set<SmartQueueTicketStatus>> = mapOf(
        SmartQueueTicketStatus.REQUESTED to setOf(
            SmartQueueTicketStatus.WAITING,
            SmartQueueTicketStatus.REJECTED,
            SmartQueueTicketStatus.CANCELLED,
            SmartQueueTicketStatus.EXPIRED,
        ),
        SmartQueueTicketStatus.WAITING to setOf(
            SmartQueueTicketStatus.CALLED,
            SmartQueueTicketStatus.CANCELLED,
            SmartQueueTicketStatus.EXPIRED,
        ),
        SmartQueueTicketStatus.CALLED to setOf(
            SmartQueueTicketStatus.ARRIVAL_CONFIRMED,
            SmartQueueTicketStatus.SEATED,
            SmartQueueTicketStatus.NO_SHOW,
            SmartQueueTicketStatus.CANCELLED,
        ),
        SmartQueueTicketStatus.ARRIVAL_CONFIRMED to setOf(
            SmartQueueTicketStatus.SEATED,
            SmartQueueTicketStatus.NO_SHOW,
            SmartQueueTicketStatus.CANCELLED,
        ),
    )

    fun canTransition(from: SmartQueueTicketStatus, to: SmartQueueTicketStatus): Boolean =
        allowedTransitions[from]?.contains(to) == true

    fun estimateWaitRange(
        restaurant: SharedRestaurantQueueInfo,
        tables: List<SharedTableSlot>,
        activeTickets: List<SharedQueueTicket>,
        upcomingReservationsCount: Int,
        partySize: Int,
        selfTicketId: String? = null,
    ): SharedWaitEstimate {
        val matchingTables = tables.filter { it.seatingCapacity >= partySize }.ifEmpty { tables }
        val freeTables = matchingTables.filter { it.status == SmartQueueTableStatus.AVAILABLE }
        val occupiedTables = matchingTables.filter {
            it.status == SmartQueueTableStatus.OCCUPIED || it.status == SmartQueueTableStatus.BILL_REQUESTED
        }

        val ordered = activeTickets
            .filter { it.status.isActive() && it.id != selfTicketId }
            .sortedBy { it.joinedTimestampMs }

        val self = selfTicketId?.let { id -> activeTickets.firstOrNull { it.id == id } }
        val groupsAhead = if (self == null) {
            ordered.count { it.partySize <= partySize + 2 }
        } else {
            ordered.count {
                it.joinedTimestampMs < self.joinedTimestampMs &&
                    (it.partySize <= partySize + 2 || partySize <= it.partySize + 2)
            }
        }

        val turnover = max(15, restaurant.avgTurnoverMinutes)
        val effectiveFreeSlots = max(0, freeTables.size - upcomingReservationsCount)

        if (effectiveFreeSlots > groupsAhead) {
            return SharedWaitEstimate(
                minWaitMinutes = 0,
                maxWaitMinutes = 5,
                groupsAhead = groupsAhead,
                matchingTablesFree = freeTables.size,
                matchingTablesTotal = matchingTables.size,
                upcomingReservationsCount = upcomingReservationsCount,
            )
        }

        val remainingPerTable = occupiedTables.map { tbl ->
            if (tbl.status == SmartQueueTableStatus.BILL_REQUESTED) {
                6
            } else {
                max(5, turnover - tbl.occupiedMinutesElapsed)
            }
        }.sorted()

        val effectiveDepth = max(0, groupsAhead - effectiveFreeSlots)
        val poolSize = max(1, matchingTables.size)
        val cycleCount = effectiveDepth / poolSize
        val slotIndex = effectiveDepth % poolSize
        val nextReleaseWait = remainingPerTable.getOrElse(slotIndex) { (turnover * 0.6).toInt() }

        val partyPenalty = if (partySize >= 6) 5 else 0
        val reservationPressure = upcomingReservationsCount * 4
        val base = nextReleaseWait + (cycleCount * turnover) + partyPenalty + reservationPressure

        val minWait = max(3, (base * 0.8).toInt())
        val maxWait = max(minWait + 5, ceil(base * 1.2).toInt())

        return SharedWaitEstimate(
            minWaitMinutes = min(minWait, 180),
            maxWaitMinutes = min(maxWait, 200),
            groupsAhead = groupsAhead,
            matchingTablesFree = freeTables.size,
            matchingTablesTotal = matchingTables.size,
            upcomingReservationsCount = upcomingReservationsCount,
        )
    }

    fun calculatePreOrderTotals(subtotalInr: Int): Triple<Int, Int, Int> {
        val cleanSub = max(0, subtotalInr)
        val gst = (cleanSub * 0.05).roundToInt()
        return Triple(cleanSub, gst, cleanSub + gst)
    }
}

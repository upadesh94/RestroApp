package com.dineloop.backend.engine

import com.dineloop.backend.models.QueueRestaurant
import com.dineloop.backend.models.QueueTicket
import com.dineloop.backend.models.QueueTicketStatus
import com.dineloop.backend.models.RestaurantTable
import com.dineloop.backend.models.TableStatus
import com.dineloop.backend.models.UpcomingReservation
import com.dineloop.backend.models.WaitTimeEstimate
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min

/**
 * Core Smart Queue Wait-Time Estimator & State-Transition Guard.
 * Computes dynamic min..max wait ranges using:
 *  - active groups ahead compatible with party size
 *  - available & occupied table capacities
 *  - elapsed time vs. historical table turnover time
 *  - upcoming confirmed reservations
 *  - real-time table release events
 */
object SmartQueueEstimator {

    private val allowedTransitions: Map<QueueTicketStatus, Set<QueueTicketStatus>> = mapOf(
        QueueTicketStatus.REQUESTED to setOf(
            QueueTicketStatus.WAITING,
            QueueTicketStatus.REJECTED,
            QueueTicketStatus.CANCELLED,
            QueueTicketStatus.EXPIRED,
        ),
        QueueTicketStatus.WAITING to setOf(
            QueueTicketStatus.CALLED,
            QueueTicketStatus.CANCELLED,
            QueueTicketStatus.EXPIRED,
        ),
        QueueTicketStatus.CALLED to setOf(
            QueueTicketStatus.ARRIVAL_CONFIRMED,
            QueueTicketStatus.SEATED,
            QueueTicketStatus.NO_SHOW,
            QueueTicketStatus.CANCELLED,
        ),
        QueueTicketStatus.ARRIVAL_CONFIRMED to setOf(
            QueueTicketStatus.SEATED,
            QueueTicketStatus.NO_SHOW,
            QueueTicketStatus.CANCELLED,
        ),
        QueueTicketStatus.SEATED to emptySet(),
        QueueTicketStatus.REJECTED to emptySet(),
        QueueTicketStatus.CANCELLED to emptySet(),
        QueueTicketStatus.EXPIRED to emptySet(),
        QueueTicketStatus.NO_SHOW to emptySet(),
    )

    fun canTransition(from: QueueTicketStatus, to: QueueTicketStatus): Boolean {
        return allowedTransitions[from]?.contains(to) == true
    }

    fun estimateWaitRange(
        restaurant: QueueRestaurant,
        tables: List<RestaurantTable>,
        activeTickets: List<QueueTicket>,
        upcomingReservations: List<UpcomingReservation>,
        partySize: Int,
        ticketId: String? = null,
        nowEpochMs: Long = System.currentTimeMillis(),
        triggerReason: String = "LIVE_RECALC",
    ): WaitTimeEstimate {
        val matchingTables = tables.filter { it.seatingCapacity >= partySize }
            .ifEmpty { tables } // fallback to largest available tables if party exceeds standard size

        val freeTables = matchingTables.filter { it.status == TableStatus.AVAILABLE }
        val occupiedTables = matchingTables.filter {
            it.status == TableStatus.OCCUPIED || it.status == TableStatus.BILL_REQUESTED
        }

        // Groups ahead that compete for compatible table sizes
        val orderedActive = activeTickets
            .filter { it.status.isActive() && it.id != ticketId }
            .sortedBy { it.joinedAtEpochMs }

        val groupsAhead = if (ticketId != null) {
            val self = activeTickets.firstOrNull { it.id == ticketId }
            if (self == null) {
                orderedActive.count { it.partySize <= partySize + 2 }
            } else {
                orderedActive.count {
                    it.joinedAtEpochMs < self.joinedAtEpochMs &&
                        (it.partySize <= partySize + 2 || partySize <= it.partySize + 2)
                }
            }
        } else {
            orderedActive.count { it.partySize <= partySize + 2 }
        }

        // Reservations starting within next 45 minutes claiming compatible tables
        val imminentReservations = upcomingReservations.count {
            it.restaurantId == restaurant.id &&
                it.startsInMinutes in 0..45 &&
                it.partySize <= partySize + 2
        }

        val turnoverMin = max(15, restaurant.avgTurnoverMinutes)

        // Effective free capacity after accounting for imminent reservations
        val effectiveFreeSlots = max(0, freeTables.size - imminentReservations)

        if (effectiveFreeSlots > groupsAhead) {
            // Immediate or near-immediate seating
            return WaitTimeEstimate(
                restaurantId = restaurant.id,
                ticketId = ticketId,
                partySize = partySize,
                groupsAhead = groupsAhead,
                matchingTablesTotal = matchingTables.size,
                matchingTablesFree = freeTables.size,
                upcomingReservations = imminentReservations,
                historicalTurnoverMin = turnoverMin,
                minWaitMinutes = 0,
                maxWaitMinutes = 5,
                triggerReason = triggerReason,
                calculatedAtEpochMs = nowEpochMs,
            )
        }

        // Estimate earliest remaining occupancy durations across matching occupied tables
        val remainingMinutesPerTable = occupiedTables.map { tbl ->
            if (tbl.status == TableStatus.BILL_REQUESTED) {
                6
            } else if (tbl.estimatedFreeAtEpochMs != null) {
                max(3, ((tbl.estimatedFreeAtEpochMs - nowEpochMs) / 60_000L).toInt())
            } else if (tbl.occupiedSinceEpochMs != null) {
                val elapsed = max(0, ((nowEpochMs - tbl.occupiedSinceEpochMs) / 60_000L).toInt())
                max(5, turnoverMin - elapsed)
            } else {
                (turnoverMin * 0.55).toInt()
            }
        }.sorted()

        val effectiveQueueDepth = max(0, groupsAhead - effectiveFreeSlots)
        val tablePoolSize = max(1, matchingTables.size)
        val cycleCount = effectiveQueueDepth / tablePoolSize
        val slotIndex = effectiveQueueDepth % tablePoolSize

        val nextReleaseWait = remainingMinutesPerTable.getOrElse(slotIndex) {
            (turnoverMin * 0.6).toInt()
        }

        // Party size adjustment (+4 mins for large parties >= 6 due to fewer matching tables)
        val partySizeFactor = if (partySize >= 6) 5 else 0
        val reservationPressure = imminentReservations * 4

        val baseWait = nextReleaseWait + (cycleCount * turnoverMin) + partySizeFactor + reservationPressure
        val minWait = max(3, (baseWait * 0.8).toInt())
        val maxWait = max(minWait + 5, ceil(baseWait * 1.2).toInt())

        return WaitTimeEstimate(
            restaurantId = restaurant.id,
            ticketId = ticketId,
            partySize = partySize,
            groupsAhead = groupsAhead,
            matchingTablesTotal = matchingTables.size,
            matchingTablesFree = freeTables.size,
            upcomingReservations = imminentReservations,
            historicalTurnoverMin = turnoverMin,
            minWaitMinutes = min(minWait, 180),
            maxWaitMinutes = min(maxWait, 200),
            triggerReason = triggerReason,
            calculatedAtEpochMs = nowEpochMs,
        )
    }
}

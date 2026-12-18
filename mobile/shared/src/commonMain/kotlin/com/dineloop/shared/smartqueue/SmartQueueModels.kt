package com.dineloop.shared.smartqueue

enum class SmartQueueSessionStatus { OPEN, PAUSED, CLOSED }

enum class SmartQueueTicketStatus(val label: String) {
    REQUESTED("Requested"),
    WAITING("Waiting"),
    CALLED("Table Ready"),
    ARRIVAL_CONFIRMED("Arrived"),
    SEATED("Seated"),
    REJECTED("Declined"),
    CANCELLED("Cancelled"),
    EXPIRED("Expired"),
    NO_SHOW("No-Show");

    fun isActive(): Boolean =
        this == REQUESTED || this == WAITING || this == CALLED || this == ARRIVAL_CONFIRMED
}

enum class SmartQueueTableStatus { AVAILABLE, OCCUPIED, RESERVED, HELD_FOR_QUEUE, BILL_REQUESTED }

enum class SeatingZone(val label: String) {
    ANY("Any Available"),
    INDOOR("Indoor"),
    OUTDOOR("Patio / Outdoor"),
    BOOTH("Cozy Booth"),
}

enum class PreOrderState(val label: String) {
    QUEUED_FOR_KITCHEN("Synced • Hold until turn nears"),
    SENT_TO_KDS("Fired to Kitchen KDS"),
    PREPARING("Preparing in Kitchen"),
    READY("Ready at Pass"),
}

data class SharedRestaurantQueueInfo(
    val id: String,
    val slug: String,
    val name: String,
    val branchName: String,
    val area: String,
    val distanceKm: Double,
    val rating: Double,
    val avgTurnoverMinutes: Int,
    val kitchenCapacityLimit: Int,
    val activeKitchenOrders: Int,
    val arrivalGraceMinutes: Int = 10,
    val sessionStatus: SmartQueueSessionStatus = SmartQueueSessionStatus.OPEN,
    val pauseReason: String? = null,
)

data class SharedTableSlot(
    val id: String,
    val restaurantId: String,
    val tableCode: String,
    val seatingCapacity: Int,
    val status: SmartQueueTableStatus,
    val occupiedMinutesElapsed: Int = 0,
)

data class SharedQueueTicket(
    val id: String,
    val restaurantId: String,
    val restaurantName: String,
    val queueToken: String,
    val customerName: String,
    val customerPhone: String,
    val partySize: Int,
    val seatingPreference: SeatingZone,
    val status: SmartQueueTicketStatus,
    val queuePosition: Int,
    val estimatedWaitMin: Int,
    val estimatedWaitMax: Int,
    val assignedTableCode: String? = null,
    val arrivalMinutesLeft: Int? = null,
    val preOrderOrderNumber: String? = null,
    val preOrderTotalInr: Int = 0,
    val preOrderState: PreOrderState? = null,
    val joinedTimestampMs: Long,
    val notes: String = "",
)

data class SharedWaitEstimate(
    val minWaitMinutes: Int,
    val maxWaitMinutes: Int,
    val groupsAhead: Int,
    val matchingTablesFree: Int,
    val matchingTablesTotal: Int,
    val upcomingReservationsCount: Int,
) {
    val formattedRange: String
        get() = if (minWaitMinutes == 0 && maxWaitMinutes <= 5) {
            "0–5 mins"
        } else {
            "$minWaitMinutes–$maxWaitMinutes mins"
        }
}

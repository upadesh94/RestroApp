package com.dineloop.backend.models

import kotlinx.serialization.Serializable

@Serializable
enum class QueueSessionStatus { OPEN, PAUSED, CLOSED }

@Serializable
enum class QueueTicketStatus {
    REQUESTED,
    WAITING,
    CALLED,
    ARRIVAL_CONFIRMED,
    SEATED,
    REJECTED,
    CANCELLED,
    EXPIRED,
    NO_SHOW;

    fun isActive(): Boolean =
        this == REQUESTED || this == WAITING || this == CALLED || this == ARRIVAL_CONFIRMED
}

@Serializable
enum class TableZone { ANY, INDOOR, OUTDOOR, BOOTH }

@Serializable
enum class TableStatus { AVAILABLE, OCCUPIED, RESERVED, HELD_FOR_QUEUE, BILL_REQUESTED }

@Serializable
enum class PreOrderStatus {
    DRAFT,
    QUEUED_FOR_KITCHEN,
    SENT_TO_KDS,
    PREPARING,
    READY,
    SERVED,
    CANCELLED
}

@Serializable
enum class StaffRole {
    RESTAURANT_OWNER,
    BRANCH_MANAGER,
    KITCHEN_STAFF,
    WAITER,
    CASHIER,
    COUPON_OPERATOR;

    fun canManageQueue(): Boolean =
        this == RESTAURANT_OWNER || this == BRANCH_MANAGER || this == WAITER || this == CASHIER

    fun canManageKitchen(): Boolean =
        this == RESTAURANT_OWNER || this == BRANCH_MANAGER || this == KITCHEN_STAFF
}

@Serializable
data class QueueRestaurant(
    val id: String,
    val tenantId: String,
    val slug: String,
    val name: String,
    val branchName: String,
    val area: String,
    val city: String,
    val distanceKm: Double,
    val rating: Double,
    val cuisine: List<String>,
    val avgTurnoverMinutes: Int,
    val kitchenCapacityLimit: Int,
    val activeKitchenOrders: Int = 4,
    val arrivalGraceMinutes: Int = 10,
    val autoExpireMinutes: Int = 120,
    val allowPreOrder: Boolean = true,
)

@Serializable
data class RestaurantTable(
    val id: String,
    val tenantId: String,
    val restaurantId: String,
    val tableCode: String,
    val seatingCapacity: Int,
    val zone: TableZone = TableZone.INDOOR,
    val status: TableStatus = TableStatus.AVAILABLE,
    val occupiedSinceEpochMs: Long? = null,
    val estimatedFreeAtEpochMs: Long? = null,
    val waiterName: String = "Meera Rao",
)

@Serializable
data class UpcomingReservation(
    val id: String,
    val restaurantId: String,
    val partySize: Int,
    val startsInMinutes: Int,
    val tableCode: String,
)

@Serializable
data class QueueSession(
    val id: String,
    val tenantId: String,
    val restaurantId: String,
    val status: QueueSessionStatus = QueueSessionStatus.OPEN,
    val pauseReason: String? = null,
    val nextSequenceNumber: Int = 101,
    val updatedAtEpochMs: Long,
)

@Serializable
data class WaitTimeEstimate(
    val restaurantId: String,
    val ticketId: String? = null,
    val partySize: Int,
    val groupsAhead: Int,
    val matchingTablesTotal: Int,
    val matchingTablesFree: Int,
    val upcomingReservations: Int,
    val historicalTurnoverMin: Int,
    val minWaitMinutes: Int,
    val maxWaitMinutes: Int,
    val triggerReason: String,
    val calculatedAtEpochMs: Long,
)

@Serializable
data class PreOrderItem(
    val id: String,
    val menuItemId: String,
    val itemName: String,
    val kitchenStation: String,
    val unitPriceInr: Int,
    val quantity: Int,
    val modifiersSummary: String = "",
    val prepMinutes: Int = 10,
)

@Serializable
data class PreOrder(
    val id: String,
    val tenantId: String,
    val restaurantId: String,
    val ticketId: String,
    val orderNumber: String,
    val status: PreOrderStatus,
    val items: List<PreOrderItem>,
    val subtotalInr: Int,
    val gstInr: Int,
    val totalInr: Int,
    val paymentMethod: String,
    val paymentStatus: String,
    val specialInstructions: String? = null,
    val createdAtEpochMs: Long,
)

@Serializable
data class TableAssignment(
    val id: String,
    val restaurantId: String,
    val ticketId: String,
    val tableId: String,
    val tableCode: String,
    val assignedByStaffId: String,
    val assignedAtEpochMs: Long,
    val status: String, // HELD, SEATED, RELEASED, CANCELLED
)

@Serializable
data class QueueTicket(
    val id: String,
    val tenantId: String,
    val sessionId: String,
    val restaurantId: String,
    val restaurantName: String,
    val customerId: String,
    val customerName: String,
    val customerPhone: String,
    val fcmDeviceToken: String? = null,
    val queueToken: String,
    val partySize: Int,
    val seatingPreference: TableZone = TableZone.ANY,
    val status: QueueTicketStatus,
    val queuePosition: Int,
    val estimatedWaitMin: Int,
    val estimatedWaitMax: Int,
    val notes: String? = null,
    val disclaimer: String = "Estimated wait time is live and not a guaranteed seating time.",
    val joinedAtEpochMs: Long,
    val acceptedAtEpochMs: Long? = null,
    val calledAtEpochMs: Long? = null,
    val arrivalDeadlineEpochMs: Long? = null,
    val arrivalConfirmedAtEpochMs: Long? = null,
    val seatedAtEpochMs: Long? = null,
    val expiresAtEpochMs: Long,
    val endedAtEpochMs: Long? = null,
    val assignedTableId: String? = null,
    val assignedTableCode: String? = null,
    val preOrder: PreOrder? = null,
    val version: Int = 1,
)

@Serializable
data class QueueEvent(
    val id: String,
    val restaurantId: String,
    val ticketId: String?,
    val eventType: String,
    val actorType: String,
    val actorId: String,
    val previousStatus: QueueTicketStatus? = null,
    val newStatus: QueueTicketStatus? = null,
    val message: String,
    val createdAtEpochMs: Long,
)

@Serializable
data class QueueDiscoveryItem(
    val restaurant: QueueRestaurant,
    val sessionStatus: QueueSessionStatus,
    val pauseReason: String? = null,
    val activeGroupsCount: Int,
    val availableTablesCount: Int,
    val estimate: WaitTimeEstimate,
    val kitchenLoadLabel: String,
)

@Serializable
data class RestaurantQueueDashboard(
    val restaurant: QueueRestaurant,
    val session: QueueSession,
    val incomingRequests: List<QueueTicket>,
    val activeQueue: List<QueueTicket>,
    val completedHistory: List<QueueTicket>,
    val tables: List<RestaurantTable>,
    val recentEvents: List<QueueEvent>,
    val averageWaitMinutes: Int,
    val seatedTodayCount: Int,
    val noShowCount: Int,
)

@Serializable
data class JoinQueueRequest(
    val restaurantId: String,
    val customerId: String,
    val customerName: String,
    val customerPhone: String,
    val partySize: Int,
    val seatingPreference: TableZone = TableZone.ANY,
    val notes: String? = null,
    val fcmToken: String? = null,
)

@Serializable
data class PreOrderItemInput(
    val menuItemId: String,
    val itemName: String,
    val kitchenStation: String,
    val unitPriceInr: Int,
    val quantity: Int,
    val modifiersSummary: String = "",
    val prepMinutes: Int = 10,
)

@Serializable
data class SubmitPreOrderRequest(
    val customerId: String,
    val items: List<PreOrderItemInput>,
    val paymentMethod: String = "UPI",
    val specialInstructions: String? = null,
)

@Serializable
data class AssignTableRequest(
    val tableId: String,
)

@Serializable
data class RejectTicketRequest(
    val reason: String? = null,
)

@Serializable
data class PauseQueueRequest(
    val pause: Boolean,
    val reason: String? = null,
    val arrivalGraceMinutes: Int? = null,
)

@Serializable
data class QueueWebSocketPayload(
    val eventType: String,
    val restaurantId: String,
    val ticketId: String? = null,
    val message: String,
    val timestampEpochMs: Long,
)

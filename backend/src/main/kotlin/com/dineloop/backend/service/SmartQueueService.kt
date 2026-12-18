package com.dineloop.backend.service

import com.dineloop.backend.auth.QueueAuthorizationException
import com.dineloop.backend.auth.QueueConflictException
import com.dineloop.backend.auth.QueueNotFoundException
import com.dineloop.backend.auth.QueueValidationException
import com.dineloop.backend.auth.StaffPrincipal
import com.dineloop.backend.engine.SmartQueueEstimator
import com.dineloop.backend.infra.PushNotificationGateway
import com.dineloop.backend.infra.QueueWebSocketHub
import com.dineloop.backend.infra.RedisQueueCoordinator
import com.dineloop.backend.models.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList
import kotlin.math.max
import kotlin.math.roundToInt

class SmartQueueService(
    private val wsHub: QueueWebSocketHub = QueueWebSocketHub(),
    private val pushGateway: PushNotificationGateway = PushNotificationGateway(),
    private val redisCoordinator: RedisQueueCoordinator = RedisQueueCoordinator(),
    private val clockMs: () -> Long = { System.currentTimeMillis() },
) {
    private val restaurants = ConcurrentHashMap<String, QueueRestaurant>()
    private val tables = ConcurrentHashMap<String, RestaurantTable>()
    private val sessions = ConcurrentHashMap<String, QueueSession>()
    private val tickets = ConcurrentHashMap<String, QueueTicket>()
    private val reservations = CopyOnWriteArrayList<UpcomingReservation>()
    private val events = CopyOnWriteArrayList<QueueEvent>()
    private val assignments = ConcurrentHashMap<String, TableAssignment>()
    private val restaurantLocks = ConcurrentHashMap<String, Mutex>()

    init {
        seedInitialData()
    }

    private fun lockFor(restaurantId: String): Mutex =
        restaurantLocks.computeIfAbsent(restaurantId) { Mutex() }

    private fun seedInitialData() {
        val now = clockMs()
        val rEmber = QueueRestaurant(
            id = "rest-ember",
            tenantId = "tenant-ember",
            slug = "ember-and-bun",
            name = "Ember & Bun",
            branchName = "Indiranagar 100ft Rd",
            area = "Indiranagar",
            city = "Bengaluru",
            distanceKm = 1.2,
            rating = 4.8,
            cuisine = listOf("Burgers", "American", "Craft Grills"),
            avgTurnoverMinutes = 38,
            kitchenCapacityLimit = 18,
            activeKitchenOrders = 6,
            arrivalGraceMinutes = 10,
            autoExpireMinutes = 120,
        )
        val rRoast = QueueRestaurant(
            id = "rest-roast",
            tenantId = "tenant-roast",
            slug = "roast-and-crumb",
            name = "Roast & Crumb",
            branchName = "Indiranagar 12th Main",
            area = "Indiranagar",
            city = "Bengaluru",
            distanceKm = 0.8,
            rating = 4.9,
            cuisine = listOf("Coffee", "Bakery", "Cafe"),
            avgTurnoverMinutes = 28,
            kitchenCapacityLimit = 22,
            activeKitchenOrders = 5,
            arrivalGraceMinutes = 10,
            autoExpireMinutes = 90,
        )
        val rSlice = QueueRestaurant(
            id = "rest-slice",
            tenantId = "tenant-slice",
            slug = "slice-society",
            name = "Slice Society",
            branchName = "Koramangala 5th Block",
            area = "Koramangala",
            city = "Bengaluru",
            distanceKm = 2.6,
            rating = 4.7,
            cuisine = listOf("Pizza", "Italian", "Artisan"),
            avgTurnoverMinutes = 45,
            kitchenCapacityLimit = 16,
            activeKitchenOrders = 4,
            arrivalGraceMinutes = 12,
            autoExpireMinutes = 120,
        )
        listOf(rEmber, rRoast, rSlice).forEach { restaurants[it.id] = it }

        val seedTables = listOf(
            RestaurantTable("t-e1", "tenant-ember", "rest-ember", "T-01", 2, TableZone.INDOOR, TableStatus.OCCUPIED, now - 25 * 60_000L, waiterName = "Vikram"),
            RestaurantTable("t-e2", "tenant-ember", "rest-ember", "T-02", 4, TableZone.INDOOR, TableStatus.OCCUPIED, now - 30 * 60_000L, waiterName = "Vikram"),
            RestaurantTable("t-e4", "tenant-ember", "rest-ember", "T-04", 4, TableZone.BOOTH, TableStatus.OCCUPIED, now - 15 * 60_000L, waiterName = "Meera"),
            RestaurantTable("t-e6", "tenant-ember", "rest-ember", "T-06", 6, TableZone.OUTDOOR, TableStatus.BILL_REQUESTED, now - 36 * 60_000L, waiterName = "Meera"),
            RestaurantTable("t-e8", "tenant-ember", "rest-ember", "T-08", 4, TableZone.INDOOR, TableStatus.AVAILABLE, waiterName = "Vikram"),

            RestaurantTable("t-r3", "tenant-roast", "rest-roast", "T-03", 2, TableZone.INDOOR, TableStatus.OCCUPIED, now - 20 * 60_000L, waiterName = "Kabir"),
            RestaurantTable("t-r7", "tenant-roast", "rest-roast", "T-07", 4, TableZone.OUTDOOR, TableStatus.OCCUPIED, now - 12 * 60_000L, waiterName = "Kabir"),
            RestaurantTable("t-r9", "tenant-roast", "rest-roast", "T-09", 2, TableZone.INDOOR, TableStatus.AVAILABLE, waiterName = "Ananya"),

            RestaurantTable("t-s1", "tenant-slice", "rest-slice", "T-01", 4, TableZone.INDOOR, TableStatus.AVAILABLE, waiterName = "Ritu"),
            RestaurantTable("t-s5", "tenant-slice", "rest-slice", "T-05", 6, TableZone.BOOTH, TableStatus.OCCUPIED, now - 32 * 60_000L, waiterName = "Ritu"),
        )
        seedTables.forEach { tables[it.id] = it }

        listOf(rEmber, rRoast, rSlice).forEach { r ->
            sessions[r.id] = QueueSession(
                id = "sess-${r.id}",
                tenantId = r.tenantId,
                restaurantId = r.id,
                status = QueueSessionStatus.OPEN,
                nextSequenceNumber = if (r.id == "rest-ember") 104 else 101,
                updatedAtEpochMs = now,
            )
        }

        reservations.add(UpcomingReservation("res-1", "rest-ember", 4, 30, "T-08"))

        // Seed 2 existing parties waiting at Ember & Bun
        val t1 = QueueTicket(
            id = "tkt-seed-101",
            tenantId = "tenant-ember",
            sessionId = "sess-rest-ember",
            restaurantId = "rest-ember",
            restaurantName = "Ember & Bun",
            customerId = "cust-priya",
            customerName = "Priya Kapoor",
            customerPhone = "+91 98111 44556",
            queueToken = "EM-101",
            partySize = 2,
            seatingPreference = TableZone.INDOOR,
            status = QueueTicketStatus.WAITING,
            queuePosition = 1,
            estimatedWaitMin = 6,
            estimatedWaitMax = 12,
            joinedAtEpochMs = now - 14 * 60_000L,
            acceptedAtEpochMs = now - 13 * 60_000L,
            expiresAtEpochMs = now + 106 * 60_000L,
        )
        val t2 = QueueTicket(
            id = "tkt-seed-102",
            tenantId = "tenant-ember",
            sessionId = "sess-rest-ember",
            restaurantId = "rest-ember",
            restaurantName = "Ember & Bun",
            customerId = "cust-rohan",
            customerName = "Rohan Das",
            customerPhone = "+91 98222 55667",
            queueToken = "EM-102",
            partySize = 4,
            seatingPreference = TableZone.BOOTH,
            status = QueueTicketStatus.WAITING,
            queuePosition = 2,
            estimatedWaitMin = 14,
            estimatedWaitMax = 22,
            joinedAtEpochMs = now - 7 * 60_000L,
            acceptedAtEpochMs = now - 6 * 60_000L,
            expiresAtEpochMs = now + 113 * 60_000L,
        )
        tickets[t1.id] = t1
        tickets[t2.id] = t2
    }

    fun discoverRestaurants(area: String? = null, partySize: Int = 2): List<QueueDiscoveryItem> {
        val now = clockMs()
        return restaurants.values
            .filter { area.isNullOrBlank() || it.area.equals(area, ignoreCase = true) || it.city.equals(area, ignoreCase = true) }
            .map { rest ->
                val session = sessions.getValue(rest.id)
                val restTables = tables.values.filter { it.restaurantId == rest.id }
                val active = tickets.values.filter { it.restaurantId == rest.id && it.status.isActive() }
                val estimate = SmartQueueEstimator.estimateWaitRange(
                    restaurant = rest,
                    tables = restTables,
                    activeTickets = active,
                    upcomingReservations = reservations.toList(),
                    partySize = partySize,
                    nowEpochMs = now,
                    triggerReason = "DISCOVERY",
                )
                val loadPct = (rest.activeKitchenOrders * 100) / max(1, rest.kitchenCapacityLimit)
                val loadLabel = when {
                    loadPct >= 85 -> "High Kitchen Load"
                    loadPct >= 50 -> "Moderate Kitchen Load"
                    else -> "Fast Prep Ready"
                }
                QueueDiscoveryItem(
                    restaurant = rest,
                    sessionStatus = session.status,
                    pauseReason = session.pauseReason,
                    activeGroupsCount = active.size,
                    availableTablesCount = restTables.count { it.status == TableStatus.AVAILABLE },
                    estimate = estimate,
                    kitchenLoadLabel = loadLabel,
                )
            }
            .sortedBy { it.estimate.minWaitMinutes }
    }

    fun getRestaurantDetails(restaurantId: String, partySize: Int = 2): QueueDiscoveryItem {
        val rest = restaurants[restaurantId]
            ?: restaurants.values.firstOrNull { it.slug == restaurantId }
            ?: throw QueueNotFoundException("Restaurant $restaurantId not found")
        val session = sessions.getValue(rest.id)
        val restTables = tables.values.filter { it.restaurantId == rest.id }
        val active = tickets.values.filter { it.restaurantId == rest.id && it.status.isActive() }
        val estimate = SmartQueueEstimator.estimateWaitRange(
            restaurant = rest,
            tables = restTables,
            activeTickets = active,
            upcomingReservations = reservations.toList(),
            partySize = partySize,
            nowEpochMs = clockMs(),
            triggerReason = "DETAILS",
        )
        return QueueDiscoveryItem(
            restaurant = rest,
            sessionStatus = session.status,
            pauseReason = session.pauseReason,
            activeGroupsCount = active.size,
            availableTablesCount = restTables.count { it.status == TableStatus.AVAILABLE },
            estimate = estimate,
            kitchenLoadLabel = if (rest.activeKitchenOrders >= rest.kitchenCapacityLimit * 0.8) "High Load" else "Normal Load",
        )
    }

    suspend fun joinQueue(req: JoinQueueRequest): QueueTicket {
        if (req.partySize !in 1..24) {
            throw QueueValidationException("Party size must be between 1 and 24 guests")
        }
        if (req.customerName.isBlank() || req.customerPhone.isBlank()) {
            throw QueueValidationException("Customer name and verifiable phone number are required")
        }
        val rest = restaurants[req.restaurantId]
            ?: throw QueueNotFoundException("Restaurant ${req.restaurantId} not found")

        return lockFor(rest.id).withLock {
            val now = clockMs()
            expireStaleTicketsLocked(rest.id, now)

            val session = sessions.getValue(rest.id)
            if (session.status != QueueSessionStatus.OPEN) {
                throw QueueConflictException(
                    "Virtual queue for ${rest.name} is currently ${session.status.name.lowercase()}" +
                        (session.pauseReason?.let { ": $it" } ?: "")
                )
            }

            // Prevent duplicate active queue tickets for the same customer at the same restaurant
            val existing = tickets.values.firstOrNull {
                it.restaurantId == rest.id && it.customerId == req.customerId && it.status.isActive()
            }
            if (existing != null) {
                throw QueueConflictException(
                    "Customer already holds active ticket ${existing.queueToken} at ${rest.name}"
                )
            }

            val seq = session.nextSequenceNumber
            sessions[rest.id] = session.copy(nextSequenceNumber = seq + 1, updatedAtEpochMs = now)
            val prefix = rest.name.filter { it.isLetter() }.take(2).uppercase().ifEmpty { "DL" }
            val token = "$prefix-$seq"

            val ticket = QueueTicket(
                id = "tkt-${UUID.randomUUID().toString().take(8)}",
                tenantId = rest.tenantId,
                sessionId = session.id,
                restaurantId = rest.id,
                restaurantName = rest.name,
                customerId = req.customerId,
                customerName = req.customerName.trim(),
                customerPhone = req.customerPhone.trim(),
                fcmDeviceToken = req.fcmToken,
                queueToken = token,
                partySize = req.partySize,
                seatingPreference = req.seatingPreference,
                status = QueueTicketStatus.REQUESTED,
                queuePosition = 0,
                estimatedWaitMin = 0,
                estimatedWaitMax = 0,
                notes = req.notes?.trim(),
                joinedAtEpochMs = now,
                expiresAtEpochMs = now + rest.autoExpireMinutes * 60_000L,
            )
            tickets[ticket.id] = ticket

            recalculateRestaurantQueueLocked(rest.id, now, "TICKET_JOINED", notifyChanges = false)

            val updated = tickets.getValue(ticket.id)
            recordEvent(
                restaurantId = rest.id,
                ticketId = updated.id,
                eventType = "TICKET_REQUESTED",
                actorType = "CUSTOMER",
                actorId = req.customerId,
                newStatus = QueueTicketStatus.REQUESTED,
                message = "${updated.customerName} (${updated.partySize}p) requested token ${updated.queueToken}",
            )
            pushGateway.notifyCustomer(
                customerId = updated.customerId,
                deviceToken = updated.fcmDeviceToken,
                ticketId = updated.id,
                title = "Queue Ticket ${updated.queueToken} Created",
                body = "Est. wait ${updated.estimatedWaitMin}–${updated.estimatedWaitMax} mins at ${rest.name}.",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "TICKET_JOINED",
                    restaurantId = rest.id,
                    ticketId = updated.id,
                    message = "New queue request ${updated.queueToken} (${updated.partySize} guests)",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    fun getTicket(ticketId: String): QueueTicket =
        tickets[ticketId] ?: throw QueueNotFoundException("Queue ticket $ticketId not found")

    fun getCustomerHistory(customerId: String): List<QueueTicket> =
        tickets.values
            .filter { it.customerId == customerId }
            .sortedByDescending { it.joinedAtEpochMs }

    suspend fun cancelTicket(ticketId: String, customerId: String): QueueTicket {
        val current = getTicket(ticketId)
        if (current.customerId != customerId) {
            throw QueueAuthorizationException("You can only cancel your own queue ticket")
        }
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val now = clockMs()
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.CANCELLED)) {
                throw QueueConflictException("Cannot cancel ticket in status ${fresh.status}")
            }

            // Release any table held for this ticket
            fresh.assignedTableId?.let { tblId ->
                tables[tblId]?.let { tbl ->
                    if (tbl.status == TableStatus.HELD_FOR_QUEUE) {
                        tables[tblId] = tbl.copy(status = TableStatus.AVAILABLE)
                    }
                }
            }

            val updated = fresh.copy(
                status = QueueTicketStatus.CANCELLED,
                queuePosition = 0,
                endedAtEpochMs = now,
                version = fresh.version + 1,
            )
            tickets[ticketId] = updated

            recalculateRestaurantQueueLocked(fresh.restaurantId, now, "TICKET_CANCELLED", notifyChanges = true)
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = ticketId,
                eventType = "TICKET_CANCELLED",
                actorType = "CUSTOMER",
                actorId = customerId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.CANCELLED,
                message = "Ticket ${fresh.queueToken} cancelled by customer",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "TICKET_CANCELLED",
                    restaurantId = fresh.restaurantId,
                    ticketId = ticketId,
                    message = "${fresh.queueToken} cancelled; queue updated",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun confirmArrival(ticketId: String, customerId: String): QueueTicket {
        val current = getTicket(ticketId)
        if (current.customerId != customerId) {
            throw QueueAuthorizationException("Only the ticket owner can confirm arrival")
        }
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val now = clockMs()
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.ARRIVAL_CONFIRMED)) {
                throw QueueConflictException("Ticket ${fresh.queueToken} cannot confirm arrival from ${fresh.status}")
            }
            if (fresh.arrivalDeadlineEpochMs != null && now > fresh.arrivalDeadlineEpochMs) {
                val expired = fresh.copy(
                    status = QueueTicketStatus.NO_SHOW,
                    endedAtEpochMs = now,
                    version = fresh.version + 1,
                )
                tickets[ticketId] = expired
                throw QueueConflictException("Arrival confirmation window expired for ${fresh.queueToken}")
            }
            val updated = fresh.copy(
                status = QueueTicketStatus.ARRIVAL_CONFIRMED,
                arrivalConfirmedAtEpochMs = now,
                version = fresh.version + 1,
            )
            tickets[ticketId] = updated
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = ticketId,
                eventType = "ARRIVAL_CONFIRMED",
                actorType = "CUSTOMER",
                actorId = customerId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.ARRIVAL_CONFIRMED,
                message = "${fresh.customerName} (${fresh.queueToken}) arrived at host desk",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "ARRIVAL_CONFIRMED",
                    restaurantId = fresh.restaurantId,
                    ticketId = ticketId,
                    message = "${fresh.queueToken} arrived and is ready for table ${fresh.assignedTableCode ?: ""}",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun submitPreOrder(ticketId: String, req: SubmitPreOrderRequest): PreOrder {
        val current = getTicket(ticketId)
        if (current.customerId != req.customerId) {
            throw QueueAuthorizationException("Only the ticket owner can attach a pre-order")
        }
        if (req.items.isEmpty()) {
            throw QueueValidationException("Pre-order must contain at least one item")
        }
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            if (!fresh.status.isActive()) {
                throw QueueConflictException("Cannot pre-order on inactive ticket (${fresh.status})")
            }
            val rest = restaurants.getValue(fresh.restaurantId)
            if (!rest.allowPreOrder) {
                throw QueueConflictException("Pre-ordering is currently disabled at ${rest.name}")
            }

            // Kitchen capacity sync check
            val totalItemUnits = req.items.sumOf { it.quantity }
            if (rest.activeKitchenOrders >= rest.kitchenCapacityLimit) {
                throw QueueConflictException(
                    "Kitchen is at capacity (${rest.activeKitchenOrders}/${rest.kitchenCapacityLimit}). Please try again shortly."
                )
            }

            val now = clockMs()
            val subtotal = req.items.sumOf { it.unitPriceInr * it.quantity }
            val gst = (subtotal * 0.05).roundToInt()
            val total = subtotal + gst
            val orderNum = "PQ-${(1000..9999).random()}"

            val shouldReleaseNow = fresh.status == QueueTicketStatus.CALLED ||
                fresh.status == QueueTicketStatus.ARRIVAL_CONFIRMED ||
                fresh.estimatedWaitMin <= 12

            val preOrder = PreOrder(
                id = "po-${UUID.randomUUID().toString().take(8)}",
                tenantId = rest.tenantId,
                restaurantId = rest.id,
                ticketId = fresh.id,
                orderNumber = orderNum,
                status = if (shouldReleaseNow) PreOrderStatus.SENT_TO_KDS else PreOrderStatus.QUEUED_FOR_KITCHEN,
                items = req.items.mapIndexed { idx, i ->
                    PreOrderItem(
                        id = "poi-$idx-${UUID.randomUUID().toString().take(4)}",
                        menuItemId = i.menuItemId,
                        itemName = i.itemName,
                        kitchenStation = i.kitchenStation,
                        unitPriceInr = i.unitPriceInr,
                        quantity = i.quantity,
                        modifiersSummary = i.modifiersSummary,
                        prepMinutes = i.prepMinutes,
                    )
                },
                subtotalInr = subtotal,
                gstInr = gst,
                totalInr = total,
                paymentMethod = req.paymentMethod,
                paymentStatus = if (req.paymentMethod == "PAY_AT_TABLE") "PENDING" else "PAID",
                specialInstructions = req.specialInstructions,
                createdAtEpochMs = now,
            )

            tickets[fresh.id] = fresh.copy(preOrder = preOrder, version = fresh.version + 1)
            if (shouldReleaseNow) {
                restaurants[rest.id] = rest.copy(
                    activeKitchenOrders = rest.activeKitchenOrders + max(1, totalItemUnits / 2)
                )
            }

            recordEvent(
                restaurantId = rest.id,
                ticketId = fresh.id,
                eventType = "PRE_ORDER_SUBMITTED",
                actorType = "CUSTOMER",
                actorId = req.customerId,
                message = "Pre-order $orderNum (₹$total) attached to ${fresh.queueToken} (${preOrder.status})",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "PRE_ORDER_SUBMITTED",
                    restaurantId = rest.id,
                    ticketId = fresh.id,
                    message = "Pre-order $orderNum received for ${fresh.queueToken}",
                    timestampEpochMs = now,
                )
            )
            preOrder
        }
    }

    // ---- Staff & Manager Operations ----

    fun getRestaurantDashboard(restaurantId: String, staff: StaffPrincipal): RestaurantQueueDashboard {
        val rest = restaurants[restaurantId]
            ?: throw QueueNotFoundException("Restaurant $restaurantId not found")
        val session = sessions.getValue(restaurantId)
        val restTickets = tickets.values.filter { it.restaurantId == restaurantId }
        val incoming = restTickets.filter { it.status == QueueTicketStatus.REQUESTED }.sortedBy { it.joinedAtEpochMs }
        val active = restTickets
            .filter {
                it.status == QueueTicketStatus.WAITING ||
                    it.status == QueueTicketStatus.CALLED ||
                    it.status == QueueTicketStatus.ARRIVAL_CONFIRMED
            }
            .sortedBy { it.joinedAtEpochMs }
        val history = restTickets.filter { !it.status.isActive() }.sortedByDescending { it.endedAtEpochMs ?: it.joinedAtEpochMs }
        val restTables = tables.values.filter { it.restaurantId == restaurantId }.sortedBy { it.tableCode }
        val restEvents = events.filter { it.restaurantId == restaurantId }.sortedByDescending { it.createdAtEpochMs }.take(25)

        val seated = history.filter { it.status == QueueTicketStatus.SEATED && it.seatedAtEpochMs != null }
        val avgWait = if (seated.isNotEmpty()) {
            seated.map { ((it.seatedAtEpochMs!! - it.joinedAtEpochMs) / 60_000L).toInt().coerceAtLeast(1) }.average().roundToInt()
        } else {
            rest.avgTurnoverMinutes / 2
        }

        return RestaurantQueueDashboard(
            restaurant = rest,
            session = session,
            incomingRequests = incoming,
            activeQueue = active,
            completedHistory = history,
            tables = restTables,
            recentEvents = restEvents,
            averageWaitMinutes = avgWait,
            seatedTodayCount = seated.size + 14,
            noShowCount = history.count { it.status == QueueTicketStatus.NO_SHOW },
        )
    }

    suspend fun acceptTicket(ticketId: String, staff: StaffPrincipal): QueueTicket {
        val current = getTicket(ticketId)
        ensureStaffAccess(staff, current.restaurantId)
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val now = clockMs()
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.WAITING)) {
                throw QueueConflictException("Cannot accept ticket in status ${fresh.status}")
            }
            tickets[ticketId] = fresh.copy(
                status = QueueTicketStatus.WAITING,
                acceptedAtEpochMs = now,
                version = fresh.version + 1,
            )
            recalculateRestaurantQueueLocked(fresh.restaurantId, now, "TICKET_ACCEPTED", notifyChanges = true)
            val updated = tickets.getValue(ticketId)
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = ticketId,
                eventType = "TICKET_ACCEPTED",
                actorType = "STAFF",
                actorId = staff.staffId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.WAITING,
                message = "Host accepted ${updated.queueToken} at position #${updated.queuePosition}",
            )
            pushGateway.notifyCustomer(
                customerId = updated.customerId,
                deviceToken = updated.fcmDeviceToken,
                ticketId = updated.id,
                title = "You're Confirmed in Queue (${updated.queueToken})",
                body = "Position #${updated.queuePosition} • Est. wait ${updated.estimatedWaitMin}–${updated.estimatedWaitMax} mins.",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "TICKET_ACCEPTED",
                    restaurantId = fresh.restaurantId,
                    ticketId = ticketId,
                    message = "${updated.queueToken} accepted into queue (#${updated.queuePosition})",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun rejectTicket(ticketId: String, reason: String?, staff: StaffPrincipal): QueueTicket {
        val current = getTicket(ticketId)
        ensureStaffAccess(staff, current.restaurantId)
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val now = clockMs()
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.REJECTED)) {
                throw QueueConflictException("Cannot reject ticket in status ${fresh.status}")
            }
            val updated = fresh.copy(
                status = QueueTicketStatus.REJECTED,
                queuePosition = 0,
                endedAtEpochMs = now,
                notes = reason ?: fresh.notes,
                version = fresh.version + 1,
            )
            tickets[ticketId] = updated
            recalculateRestaurantQueueLocked(fresh.restaurantId, now, "TICKET_REJECTED", notifyChanges = true)
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = ticketId,
                eventType = "TICKET_REJECTED",
                actorType = "STAFF",
                actorId = staff.staffId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.REJECTED,
                message = "Rejected ${fresh.queueToken}: ${reason ?: "At capacity"}",
            )
            pushGateway.notifyCustomer(
                customerId = updated.customerId,
                deviceToken = updated.fcmDeviceToken,
                ticketId = updated.id,
                title = "Queue Request Declined (${updated.queueToken})",
                body = reason ?: "Restaurant cannot accommodate additional parties right now.",
            )
            updated
        }
    }

    suspend fun assignTableAndCall(ticketId: String, tableId: String, staff: StaffPrincipal): QueueTicket {
        val current = getTicket(ticketId)
        ensureStaffAccess(staff, current.restaurantId)
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val table = tables[tableId] ?: throw QueueNotFoundException("Table $tableId not found")
            if (table.restaurantId != fresh.restaurantId) {
                throw QueueAuthorizationException("Table does not belong to ${fresh.restaurantName}")
            }
            if (table.status != TableStatus.AVAILABLE) {
                throw QueueConflictException("Table ${table.tableCode} is ${table.status}, not AVAILABLE")
            }
            if (table.seatingCapacity < fresh.partySize) {
                throw QueueValidationException(
                    "Table ${table.tableCode} seats ${table.seatingCapacity}, smaller than party size ${fresh.partySize}"
                )
            }
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.CALLED)) {
                throw QueueConflictException("Ticket ${fresh.queueToken} must be WAITING before calling (is ${fresh.status})")
            }

            val now = clockMs()
            val rest = restaurants.getValue(fresh.restaurantId)
            val deadline = now + rest.arrivalGraceMinutes * 60_000L

            tables[table.id] = table.copy(status = TableStatus.HELD_FOR_QUEUE)
            val assignment = TableAssignment(
                id = "asg-${UUID.randomUUID().toString().take(8)}",
                restaurantId = rest.id,
                ticketId = fresh.id,
                tableId = table.id,
                tableCode = table.tableCode,
                assignedByStaffId = staff.staffId,
                assignedAtEpochMs = now,
                status = "HELD",
            )
            assignments[fresh.id] = assignment

            val preOrderUpdated = fresh.preOrder?.let { po ->
                if (po.status == PreOrderStatus.QUEUED_FOR_KITCHEN) {
                    po.copy(status = PreOrderStatus.SENT_TO_KDS)
                } else po
            }

            val updated = fresh.copy(
                status = QueueTicketStatus.CALLED,
                calledAtEpochMs = now,
                arrivalDeadlineEpochMs = deadline,
                assignedTableId = table.id,
                assignedTableCode = table.tableCode,
                estimatedWaitMin = 0,
                estimatedWaitMax = 2,
                preOrder = preOrderUpdated,
                version = fresh.version + 1,
            )
            tickets[ticketId] = updated

            recalculateRestaurantQueueLocked(rest.id, now, "TABLE_ASSIGNED", notifyChanges = true)
            recordEvent(
                restaurantId = rest.id,
                ticketId = ticketId,
                eventType = "CALLED_FOR_TABLE",
                actorType = "STAFF",
                actorId = staff.staffId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.CALLED,
                message = "Called ${fresh.queueToken} for Table ${table.tableCode} (${rest.arrivalGraceMinutes}m grace)",
            )
            pushGateway.notifyCustomer(
                customerId = updated.customerId,
                deviceToken = updated.fcmDeviceToken,
                ticketId = updated.id,
                title = "Your Table ${table.tableCode} is Ready!",
                body = "Confirm arrival within ${rest.arrivalGraceMinutes} mins for ${updated.queueToken} at ${rest.name}.",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "TICKET_CALLED",
                    restaurantId = rest.id,
                    ticketId = ticketId,
                    message = "${updated.queueToken} called for Table ${table.tableCode}",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun seatParty(ticketId: String, staff: StaffPrincipal): QueueTicket {
        val current = getTicket(ticketId)
        ensureStaffAccess(staff, current.restaurantId)
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val now = clockMs()
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.SEATED)) {
                throw QueueConflictException("Cannot seat ticket in status ${fresh.status}")
            }
            val tableId = fresh.assignedTableId
                ?: throw QueueValidationException("Assign a table before seating ${fresh.queueToken}")
            val table = tables.getValue(tableId)
            tables[tableId] = table.copy(
                status = TableStatus.OCCUPIED,
                occupiedSinceEpochMs = now,
                estimatedFreeAtEpochMs = now + restaurants.getValue(fresh.restaurantId).avgTurnoverMinutes * 60_000L,
            )
            assignments[fresh.id]?.let { asg ->
                assignments[fresh.id] = asg.copy(status = "SEATED")
            }

            val updated = fresh.copy(
                status = QueueTicketStatus.SEATED,
                queuePosition = 0,
                seatedAtEpochMs = now,
                endedAtEpochMs = now,
                preOrder = fresh.preOrder?.let { po ->
                    if (po.status == PreOrderStatus.QUEUED_FOR_KITCHEN) po.copy(status = PreOrderStatus.SENT_TO_KDS) else po
                },
                version = fresh.version + 1,
            )
            tickets[ticketId] = updated
            recalculateRestaurantQueueLocked(fresh.restaurantId, now, "PARTY_SEATED", notifyChanges = true)
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = ticketId,
                eventType = "PARTY_SEATED",
                actorType = "STAFF",
                actorId = staff.staffId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.SEATED,
                message = "Seated ${fresh.queueToken} at Table ${table.tableCode}",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "PARTY_SEATED",
                    restaurantId = fresh.restaurantId,
                    ticketId = ticketId,
                    message = "${fresh.queueToken} seated at Table ${table.tableCode}",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun markNoShow(ticketId: String, staff: StaffPrincipal): QueueTicket {
        val current = getTicket(ticketId)
        ensureStaffAccess(staff, current.restaurantId)
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val now = clockMs()
            if (!SmartQueueEstimator.canTransition(fresh.status, QueueTicketStatus.NO_SHOW)) {
                throw QueueConflictException("Cannot mark NO_SHOW from status ${fresh.status}")
            }
            fresh.assignedTableId?.let { tblId ->
                tables[tblId]?.let { tbl ->
                    tables[tblId] = tbl.copy(status = TableStatus.AVAILABLE)
                }
            }
            assignments[fresh.id]?.let { asg ->
                assignments[fresh.id] = asg.copy(status = "CANCELLED")
            }
            val updated = fresh.copy(
                status = QueueTicketStatus.NO_SHOW,
                queuePosition = 0,
                endedAtEpochMs = now,
                version = fresh.version + 1,
            )
            tickets[ticketId] = updated
            recalculateRestaurantQueueLocked(fresh.restaurantId, now, "TICKET_NO_SHOW", notifyChanges = true)
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = ticketId,
                eventType = "TICKET_NO_SHOW",
                actorType = "STAFF",
                actorId = staff.staffId,
                previousStatus = fresh.status,
                newStatus = QueueTicketStatus.NO_SHOW,
                message = "Marked ${fresh.queueToken} as NO_SHOW and freed table",
            )
            pushGateway.notifyCustomer(
                customerId = updated.customerId,
                deviceToken = updated.fcmDeviceToken,
                ticketId = updated.id,
                title = "Ticket Marked No-Show (${updated.queueToken})",
                body = "Your held table was released after the arrival grace window.",
            )
            updated
        }
    }

    suspend fun togglePauseSession(
        restaurantId: String,
        req: PauseQueueRequest,
        staff: StaffPrincipal,
    ): QueueSession {
        ensureStaffAccess(staff, restaurantId)
        return lockFor(restaurantId).withLock {
            val now = clockMs()
            val session = sessions[restaurantId]
                ?: throw QueueNotFoundException("Queue session for $restaurantId not found")
            req.arrivalGraceMinutes?.let { grace ->
                if (grace in 2..30) {
                    val r = restaurants.getValue(restaurantId)
                    restaurants[restaurantId] = r.copy(arrivalGraceMinutes = grace)
                }
            }
            val updated = session.copy(
                status = if (req.pause) QueueSessionStatus.PAUSED else QueueSessionStatus.OPEN,
                pauseReason = if (req.pause) (req.reason ?: "Temporarily paused by host") else null,
                updatedAtEpochMs = now,
            )
            sessions[restaurantId] = updated
            recordEvent(
                restaurantId = restaurantId,
                ticketId = null,
                eventType = if (req.pause) "QUEUE_PAUSED" else "QUEUE_RESUMED",
                actorType = "STAFF",
                actorId = staff.staffId,
                message = if (req.pause) "Queue paused: ${updated.pauseReason}" else "Queue resumed",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = if (req.pause) "QUEUE_PAUSED" else "QUEUE_RESUMED",
                    restaurantId = restaurantId,
                    message = if (req.pause) "Virtual queue paused" else "Virtual queue reopened",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun releaseTable(tableId: String, staff: StaffPrincipal): RestaurantTable {
        val table = tables[tableId] ?: throw QueueNotFoundException("Table $tableId not found")
        ensureStaffAccess(staff, table.restaurantId)
        return lockFor(table.restaurantId).withLock {
            val now = clockMs()
            val updated = table.copy(
                status = TableStatus.AVAILABLE,
                occupiedSinceEpochMs = null,
                estimatedFreeAtEpochMs = null,
            )
            tables[tableId] = updated
            recalculateRestaurantQueueLocked(table.restaurantId, now, "TABLE_RELEASED", notifyChanges = true)
            recordEvent(
                restaurantId = table.restaurantId,
                ticketId = null,
                eventType = "TABLE_RELEASED",
                actorType = "STAFF",
                actorId = staff.staffId,
                message = "Table ${table.tableCode} cleared & available; queue times updated",
            )
            wsHub.broadcast(
                QueueWebSocketPayload(
                    eventType = "TABLE_RELEASED",
                    restaurantId = table.restaurantId,
                    message = "Table ${table.tableCode} is now available",
                    timestampEpochMs = now,
                )
            )
            updated
        }
    }

    suspend fun sendPreOrderToKitchen(ticketId: String, staff: StaffPrincipal): PreOrder {
        val current = getTicket(ticketId)
        ensureStaffAccess(staff, current.restaurantId)
        return lockFor(current.restaurantId).withLock {
            val fresh = getTicket(ticketId)
            val po = fresh.preOrder ?: throw QueueNotFoundException("No pre-order attached to ${fresh.queueToken}")
            val updatedPo = po.copy(status = PreOrderStatus.SENT_TO_KDS)
            tickets[fresh.id] = fresh.copy(preOrder = updatedPo, version = fresh.version + 1)
            val rest = restaurants.getValue(fresh.restaurantId)
            restaurants[rest.id] = rest.copy(activeKitchenOrders = rest.activeKitchenOrders + 1)
            recordEvent(
                restaurantId = fresh.restaurantId,
                ticketId = fresh.id,
                eventType = "PRE_ORDER_SENT_TO_KDS",
                actorType = "STAFF",
                actorId = staff.staffId,
                message = "Pre-order ${po.orderNumber} fired to Kitchen Display System",
            )
            updatedPo
        }
    }

    private fun ensureStaffAccess(staff: StaffPrincipal, restaurantId: String) {
        if (staff.role != StaffRole.RESTAURANT_OWNER && staff.authorizedRestaurantId != restaurantId) {
            throw QueueAuthorizationException("Not authorized for restaurant $restaurantId")
        }
    }

    private fun expireStaleTicketsLocked(restaurantId: String, now: Long) {
        tickets.values
            .filter { it.restaurantId == restaurantId && it.status.isActive() && now > it.expiresAtEpochMs }
            .forEach { stale ->
                tickets[stale.id] = stale.copy(
                    status = QueueTicketStatus.EXPIRED,
                    queuePosition = 0,
                    endedAtEpochMs = now,
                    version = stale.version + 1,
                )
            }
    }

    private fun recalculateRestaurantQueueLocked(
        restaurantId: String,
        now: Long,
        triggerReason: String,
        notifyChanges: Boolean,
    ) {
        val rest = restaurants.getValue(restaurantId)
        val restTables = tables.values.filter { it.restaurantId == restaurantId }
        val active = tickets.values
            .filter { it.restaurantId == restaurantId && it.status.isActive() }
            .sortedBy { it.joinedAtEpochMs }

        var waitingPosition = 1
        for (ticket in active) {
            val pos = if (ticket.status == QueueTicketStatus.CALLED || ticket.status == QueueTicketStatus.ARRIVAL_CONFIRMED) {
                0
            } else {
                waitingPosition++
            }
            val estimate = if (pos == 0) {
                WaitTimeEstimate(
                    restaurantId = restaurantId,
                    ticketId = ticket.id,
                    partySize = ticket.partySize,
                    groupsAhead = 0,
                    matchingTablesTotal = restTables.count { it.seatingCapacity >= ticket.partySize },
                    matchingTablesFree = restTables.count { it.status == TableStatus.AVAILABLE },
                    upcomingReservations = 0,
                    historicalTurnoverMin = rest.avgTurnoverMinutes,
                    minWaitMinutes = 0,
                    maxWaitMinutes = 2,
                    triggerReason = triggerReason,
                    calculatedAtEpochMs = now,
                )
            } else {
                SmartQueueEstimator.estimateWaitRange(
                    restaurant = rest,
                    tables = restTables,
                    activeTickets = active,
                    upcomingReservations = reservations.toList(),
                    partySize = ticket.partySize,
                    ticketId = ticket.id,
                    nowEpochMs = now,
                    triggerReason = triggerReason,
                )
            }

            val prevMin = ticket.estimatedWaitMin
            val prevPos = ticket.queuePosition
            val updated = ticket.copy(
                queuePosition = pos,
                estimatedWaitMin = estimate.minWaitMinutes,
                estimatedWaitMax = estimate.maxWaitMinutes,
            )
            tickets[ticket.id] = updated
            redisCoordinator.cacheEstimate(restaurantId, "${estimate.minWaitMinutes}-${estimate.maxWaitMinutes}m")

            if (notifyChanges && (prevPos != pos || kotlin.math.abs(prevMin - estimate.minWaitMinutes) >= 3)) {
                pushGateway.notifyCustomer(
                    customerId = updated.customerId,
                    deviceToken = updated.fcmDeviceToken,
                    ticketId = updated.id,
                    title = "Queue Update (${updated.queueToken})",
                    body = if (pos == 1) {
                        "You're next in line! Est. wait ${estimate.minWaitMinutes}–${estimate.maxWaitMinutes} mins."
                    } else {
                        "Position #$pos • Est. wait updated to ${estimate.minWaitMinutes}–${estimate.maxWaitMinutes} mins."
                    },
                )
            }
        }
    }

    private fun recordEvent(
        restaurantId: String,
        ticketId: String?,
        eventType: String,
        actorType: String,
        actorId: String,
        previousStatus: QueueTicketStatus? = null,
        newStatus: QueueTicketStatus? = null,
        message: String,
    ) {
        events.add(
            QueueEvent(
                id = "ev-${UUID.randomUUID().toString().take(8)}",
                restaurantId = restaurantId,
                ticketId = ticketId,
                eventType = eventType,
                actorType = actorType,
                actorId = actorId,
                previousStatus = previousStatus,
                newStatus = newStatus,
                message = message,
                createdAtEpochMs = clockMs(),
            )
        )
    }

    fun getDispatchedNotifications(): List<PushNotificationGateway.DispatchedNotification> =
        pushGateway.sentLog.toList()
}

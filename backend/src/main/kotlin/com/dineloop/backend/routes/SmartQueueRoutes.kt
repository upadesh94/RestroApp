package com.dineloop.backend.routes

import com.dineloop.backend.auth.RestaurantAuthGuard
import com.dineloop.backend.infra.QueueWebSocketHub
import com.dineloop.backend.models.*
import com.dineloop.backend.service.SmartQueueService
import io.ktor.http.HttpStatusCode
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.Route
import io.ktor.server.routing.get
import io.ktor.server.routing.post
import io.ktor.server.routing.route
import io.ktor.server.websocket.webSocket
import io.ktor.websocket.CloseReason
import io.ktor.websocket.close
import kotlinx.coroutines.channels.consumeEach

fun Route.smartQueueRoutes(
    service: SmartQueueService,
    wsHub: QueueWebSocketHub,
) {
    route("/api/v1/smart-queue") {
        get("/restaurants") {
            val area = call.request.queryParameters["area"]
            val partySize = call.request.queryParameters["partySize"]?.toIntOrNull() ?: 2
            call.respond(HttpStatusCode.OK, service.discoverRestaurants(area, partySize))
        }

        get("/restaurants/{restaurantId}") {
            val restaurantId = call.parameters["restaurantId"]!!
            val partySize = call.request.queryParameters["partySize"]?.toIntOrNull() ?: 2
            call.respond(HttpStatusCode.OK, service.getRestaurantDetails(restaurantId, partySize))
        }

        post("/tickets") {
            val req = call.receive<JoinQueueRequest>()
            val ticket = service.joinQueue(req)
            call.respond(HttpStatusCode.Created, ticket)
        }

        get("/tickets/history") {
            val customerId = call.request.queryParameters["customerId"] ?: "cust-alex"
            call.respond(HttpStatusCode.OK, service.getCustomerHistory(customerId))
        }

        get("/tickets/{ticketId}") {
            val ticketId = call.parameters["ticketId"]!!
            call.respond(HttpStatusCode.OK, service.getTicket(ticketId))
        }

        post("/tickets/{ticketId}/cancel") {
            val ticketId = call.parameters["ticketId"]!!
            val customerId = call.request.headers["X-Customer-Id"] ?: "cust-alex"
            call.respond(HttpStatusCode.OK, service.cancelTicket(ticketId, customerId))
        }

        post("/tickets/{ticketId}/confirm-arrival") {
            val ticketId = call.parameters["ticketId"]!!
            val customerId = call.request.headers["X-Customer-Id"] ?: "cust-alex"
            call.respond(HttpStatusCode.OK, service.confirmArrival(ticketId, customerId))
        }

        post("/tickets/{ticketId}/pre-order") {
            val ticketId = call.parameters["ticketId"]!!
            val req = call.receive<SubmitPreOrderRequest>()
            call.respond(HttpStatusCode.Created, service.submitPreOrder(ticketId, req))
        }
    }

    route("/api/v1/staff/smart-queue") {
        get("/{restaurantId}") {
            val restaurantId = call.parameters["restaurantId"]!!
            val staff = RestaurantAuthGuard.requireQueueManager(call, restaurantId)
            call.respond(HttpStatusCode.OK, service.getRestaurantDashboard(restaurantId, staff))
        }

        post("/tickets/{ticketId}/accept") {
            val ticketId = call.parameters["ticketId"]!!
            val ticket = service.getTicket(ticketId)
            val staff = RestaurantAuthGuard.requireQueueManager(call, ticket.restaurantId)
            call.respond(HttpStatusCode.OK, service.acceptTicket(ticketId, staff))
        }

        post("/tickets/{ticketId}/reject") {
            val ticketId = call.parameters["ticketId"]!!
            val ticket = service.getTicket(ticketId)
            val staff = RestaurantAuthGuard.requireQueueManager(call, ticket.restaurantId)
            val body = runCatching { call.receive<RejectTicketRequest>() }.getOrNull()
            call.respond(HttpStatusCode.OK, service.rejectTicket(ticketId, body?.reason, staff))
        }

        post("/tickets/{ticketId}/assign-table") {
            val ticketId = call.parameters["ticketId"]!!
            val ticket = service.getTicket(ticketId)
            val staff = RestaurantAuthGuard.requireQueueManager(call, ticket.restaurantId)
            val body = call.receive<AssignTableRequest>()
            call.respond(HttpStatusCode.OK, service.assignTableAndCall(ticketId, body.tableId, staff))
        }

        post("/tickets/{ticketId}/seat") {
            val ticketId = call.parameters["ticketId"]!!
            val ticket = service.getTicket(ticketId)
            val staff = RestaurantAuthGuard.requireQueueManager(call, ticket.restaurantId)
            call.respond(HttpStatusCode.OK, service.seatParty(ticketId, staff))
        }

        post("/tickets/{ticketId}/no-show") {
            val ticketId = call.parameters["ticketId"]!!
            val ticket = service.getTicket(ticketId)
            val staff = RestaurantAuthGuard.requireQueueManager(call, ticket.restaurantId)
            call.respond(HttpStatusCode.OK, service.markNoShow(ticketId, staff))
        }

        post("/sessions/{restaurantId}/pause") {
            val restaurantId = call.parameters["restaurantId"]!!
            val staff = RestaurantAuthGuard.requireQueueManager(call, restaurantId)
            val body = call.receive<PauseQueueRequest>()
            call.respond(HttpStatusCode.OK, service.togglePauseSession(restaurantId, body, staff))
        }

        post("/tables/{tableId}/release") {
            val tableId = call.parameters["tableId"]!!
            val authRest = call.request.headers["X-Authorized-Restaurant-Id"] ?: "rest-ember"
            val staff = RestaurantAuthGuard.requireQueueManager(call, authRest)
            call.respond(HttpStatusCode.OK, service.releaseTable(tableId, staff))
        }

        post("/pre-orders/{ticketId}/send-to-kitchen") {
            val ticketId = call.parameters["ticketId"]!!
            val ticket = service.getTicket(ticketId)
            val staff = RestaurantAuthGuard.requireQueueManager(call, ticket.restaurantId)
            call.respond(HttpStatusCode.OK, service.sendPreOrderToKitchen(ticketId, staff))
        }
    }

    webSocket("/ws/smart-queue/{restaurantId}") {
        val restaurantId = call.parameters["restaurantId"]
        if (restaurantId.isNullOrBlank()) {
            close(CloseReason(CloseReason.Codes.CANNOT_ACCEPT, "Missing restaurantId"))
            return@webSocket
        }
        wsHub.register(restaurantId, this)
        try {
            incoming.consumeEach { /* keep connection alive until client disconnects */ }
        } finally {
            wsHub.unregister(restaurantId, this)
        }
    }
}

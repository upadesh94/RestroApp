package com.dineloop.backend

import com.dineloop.backend.auth.QueueConflictException
import com.dineloop.backend.models.*
import com.dineloop.backend.service.SmartQueueService
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import io.ktor.server.testing.*
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

class SmartQueueServiceAndApiTest {
    private val json = Json { ignoreUnknownKeys = true }

    @Test
    fun concurrentJoins_produceUniqueTokensAndBlockDuplicateCustomer() = runTest {
        val service = SmartQueueService()
        val deferred = (1..5).map { idx ->
            async {
                service.joinQueue(
                    JoinQueueRequest(
                        restaurantId = "rest-ember",
                        customerId = "cust-race-$idx",
                        customerName = "Diner $idx",
                        customerPhone = "+91 90000 0000$idx",
                        partySize = 2,
                    )
                )
            }
        }
        val joined = deferred.awaitAll()
        assertEquals(5, joined.map { it.queueToken }.toSet().size)

        // Duplicate active ticket for same customer at same restaurant must be rejected
        assertFailsWith<QueueConflictException> {
            service.joinQueue(
                JoinQueueRequest(
                    restaurantId = "rest-ember",
                    customerId = "cust-race-1",
                    customerName = "Diner 1",
                    customerPhone = "+91 90000 00001",
                    partySize = 2,
                )
            )
        }
    }

    @Test
    fun endToEndApi_joinAcceptPreOrderAssignSeatAndEnforceRbac() = testApplication {
        val service = SmartQueueService()
        application {
            configureSmartQueueModule(service = service)
        }

        // 1. Discover restaurants
        val discResp = client.get("/api/v1/smart-queue/restaurants?partySize=4")
        assertEquals(HttpStatusCode.OK, discResp.status)
        val discovery = json.decodeFromString<List<QueueDiscoveryItem>>(discResp.bodyAsText())
        assertEquals(3, discovery.size)

        // 2. Customer joins Ember & Bun queue
        val joinResp = client.post("/api/v1/smart-queue/tickets") {
            contentType(ContentType.Application.Json)
            setBody(
                """
                {
                  "restaurantId": "rest-ember",
                  "customerId": "cust-alex",
                  "customerName": "Alex Sharma",
                  "customerPhone": "+91 98765 43210",
                  "partySize": 4,
                  "seatingPreference": "BOOTH"
                }
                """.trimIndent()
            )
        }
        assertEquals(HttpStatusCode.Created, joinResp.status)
        val created = json.decodeFromString<QueueTicket>(joinResp.bodyAsText())
        assertEquals(QueueTicketStatus.REQUESTED, created.status)

        // 3. Unauthorized staff from Roast & Crumb must get 403 Forbidden for Ember & Bun
        val forbiddenResp = client.post("/api/v1/staff/smart-queue/tickets/${created.id}/accept") {
            header("X-Staff-Role", "BRANCH_MANAGER")
            header("X-Authorized-Restaurant-Id", "rest-roast")
        }
        assertEquals(HttpStatusCode.Forbidden, forbiddenResp.status)

        // 4. Authorized Ember & Bun host accepts ticket
        val acceptResp = client.post("/api/v1/staff/smart-queue/tickets/${created.id}/accept") {
            header("X-Staff-Role", "BRANCH_MANAGER")
            header("X-Authorized-Restaurant-Id", "rest-ember")
        }
        assertEquals(HttpStatusCode.OK, acceptResp.status)
        val accepted = json.decodeFromString<QueueTicket>(acceptResp.bodyAsText())
        assertEquals(QueueTicketStatus.WAITING, accepted.status)
        assertTrue(accepted.queuePosition >= 1)

        // 5. Customer pre-orders food while waiting
        val preOrderResp = client.post("/api/v1/smart-queue/tickets/${created.id}/pre-order") {
            contentType(ContentType.Application.Json)
            setBody(
                """
                {
                  "customerId": "cust-alex",
                  "paymentMethod": "UPI",
                  "items": [
                    {
                      "menuItemId": "item-spicy-chicken",
                      "itemName": "Spicy Chicken Burger",
                      "kitchenStation": "Grill & Mains",
                      "unitPriceInr": 299,
                      "quantity": 2
                    }
                  ]
                }
                """.trimIndent()
            )
        }
        assertEquals(HttpStatusCode.Created, preOrderResp.status)
        val preOrder = json.decodeFromString<PreOrder>(preOrderResp.bodyAsText())
        assertEquals(598, preOrder.subtotalInr)

        // 6. Staff assigns available table t-e8 (4 seats) & calls party
        val callResp = client.post("/api/v1/staff/smart-queue/tickets/${created.id}/assign-table") {
            header("X-Staff-Role", "BRANCH_MANAGER")
            header("X-Authorized-Restaurant-Id", "rest-ember")
            contentType(ContentType.Application.Json)
            setBody("""{"tableId":"t-e8"}""")
        }
        assertEquals(HttpStatusCode.OK, callResp.status)
        val called = json.decodeFromString<QueueTicket>(callResp.bodyAsText())
        assertEquals(QueueTicketStatus.CALLED, called.status)
        assertEquals("T-08", called.assignedTableCode)

        // 7. Customer confirms arrival -> Staff seats party
        val arriveResp = client.post("/api/v1/smart-queue/tickets/${created.id}/confirm-arrival") {
            header("X-Customer-Id", "cust-alex")
        }
        assertEquals(HttpStatusCode.OK, arriveResp.status)
        val arrived = json.decodeFromString<QueueTicket>(arriveResp.bodyAsText())
        assertEquals(QueueTicketStatus.ARRIVAL_CONFIRMED, arrived.status)

        val seatResp = client.post("/api/v1/staff/smart-queue/tickets/${created.id}/seat") {
            header("X-Staff-Role", "BRANCH_MANAGER")
            header("X-Authorized-Restaurant-Id", "rest-ember")
        }
        assertEquals(HttpStatusCode.OK, seatResp.status)
        val seated = json.decodeFromString<QueueTicket>(seatResp.bodyAsText())
        assertEquals(QueueTicketStatus.SEATED, seated.status)

        // 8. Pause queue prevents new joins with 409 Conflict
        val pauseResp = client.post("/api/v1/staff/smart-queue/sessions/rest-ember/pause") {
            header("X-Staff-Role", "BRANCH_MANAGER")
            header("X-Authorized-Restaurant-Id", "rest-ember")
            contentType(ContentType.Application.Json)
            setBody("""{"pause":true,"reason":"Kitchen deep clean"}""")
        }
        assertEquals(HttpStatusCode.OK, pauseResp.status)

        val blockedJoin = client.post("/api/v1/smart-queue/tickets") {
            contentType(ContentType.Application.Json)
            setBody(
                """
                {
                  "restaurantId": "rest-ember",
                  "customerId": "cust-new-blocked",
                  "customerName": "Late Guest",
                  "customerPhone": "+91 91111 22222",
                  "partySize": 2
                }
                """.trimIndent()
            )
        }
        assertEquals(HttpStatusCode.Conflict, blockedJoin.status)
    }
}

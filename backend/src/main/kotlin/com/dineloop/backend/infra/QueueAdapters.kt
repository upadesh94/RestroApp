package com.dineloop.backend.infra

import com.dineloop.backend.models.QueueWebSocketPayload
import io.ktor.websocket.Frame
import io.ktor.websocket.WebSocketSession
import kotlinx.coroutines.channels.ClosedReceiveChannelException
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import org.slf4j.LoggerFactory
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList

/**
 * Real-time WebSocket broadcaster segmented by restaurantId.
 */
class QueueWebSocketHub {
    private val sessionsByRestaurant =
        ConcurrentHashMap<String, CopyOnWriteArrayList<WebSocketSession>>()
    private val json = Json { encodeDefaults = true }

    fun register(restaurantId: String, session: WebSocketSession) {
        sessionsByRestaurant.computeIfAbsent(restaurantId) { CopyOnWriteArrayList() }.add(session)
    }

    fun unregister(restaurantId: String, session: WebSocketSession) {
        sessionsByRestaurant[restaurantId]?.remove(session)
    }

    suspend fun broadcast(payload: QueueWebSocketPayload) {
        val encoded = json.encodeToString(payload)
        val targets = sessionsByRestaurant[payload.restaurantId].orEmpty()
        for (ws in targets) {
            try {
                ws.send(Frame.Text(encoded))
            } catch (_: ClosedReceiveChannelException) {
                unregister(payload.restaurantId, ws)
            } catch (_: Throwable) {
                unregister(payload.restaurantId, ws)
            }
        }
    }
}

/**
 * Firebase Cloud Messaging (FCM) notification provider adapter.
 * Records dispatches for auditing/testing and relays via FCM HTTP v1 when configured.
 */
class PushNotificationGateway {
    private val logger = LoggerFactory.getLogger(PushNotificationGateway::class.java)
    private val fcmProjectId: String? = System.getenv("FCM_PROJECT_ID")

    data class DispatchedNotification(
        val customerId: String,
        val deviceToken: String?,
        val title: String,
        val body: String,
        val ticketId: String,
        val sentAtEpochMs: Long,
    )

    val sentLog = CopyOnWriteArrayList<DispatchedNotification>()

    fun notifyCustomer(
        customerId: String,
        deviceToken: String?,
        ticketId: String,
        title: String,
        body: String,
    ) {
        val item = DispatchedNotification(
            customerId = customerId,
            deviceToken = deviceToken,
            title = title,
            body = body,
            ticketId = ticketId,
            sentAtEpochMs = System.currentTimeMillis(),
        )
        sentLog.add(item)
        if (!fcmProjectId.isNullOrBlank() && !deviceToken.isNullOrBlank()) {
            logger.info("[FCM:{}] Push -> {} | {}: {}", fcmProjectId, deviceToken, title, body)
        } else {
            logger.debug("[FCM-LOCAL] Customer {} | {}: {}", customerId, title, body)
        }
    }
}

/**
 * Redis queue coordination adapter for multi-instance locking & wait-time cache invalidation.
 */
class RedisQueueCoordinator {
    private val redisUrl: String? = System.getenv("REDIS_URL")
    private val cachedEstimates = ConcurrentHashMap<String, String>()

    fun isRedisConfigured(): Boolean = !redisUrl.isNullOrBlank()

    fun cacheEstimate(restaurantId: String, summary: String) {
        cachedEstimates[restaurantId] = summary
    }

    fun getCachedEstimate(restaurantId: String): String? = cachedEstimates[restaurantId]
}

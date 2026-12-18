package com.dineloop.backend

import com.dineloop.backend.auth.QueueAuthorizationException
import com.dineloop.backend.auth.QueueConflictException
import com.dineloop.backend.auth.QueueNotFoundException
import com.dineloop.backend.auth.QueueValidationException
import com.dineloop.backend.infra.DatabaseFactory
import com.dineloop.backend.infra.PushNotificationGateway
import com.dineloop.backend.infra.QueueWebSocketHub
import com.dineloop.backend.infra.RedisQueueCoordinator
import com.dineloop.backend.routes.smartQueueRoutes
import com.dineloop.backend.service.SmartQueueService
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.serialization.kotlinx.json.json
import io.ktor.server.application.Application
import io.ktor.server.application.install
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.plugins.cors.routing.CORS
import io.ktor.server.plugins.statuspages.StatusPages
import io.ktor.server.response.respond
import io.ktor.server.routing.get
import io.ktor.server.routing.routing
import io.ktor.server.websocket.WebSockets
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class ApiErrorResponse(val error: String)

fun main() {
    DatabaseFactory.initIfConfigured()
    val port = System.getenv("PORT")?.toIntOrNull() ?: 8080
    embeddedServer(Netty, port = port, host = "0.0.0.0") {
        configureSmartQueueModule()
    }.start(wait = true)
}

fun Application.configureSmartQueueModule(
    wsHub: QueueWebSocketHub = QueueWebSocketHub(),
    pushGateway: PushNotificationGateway = PushNotificationGateway(),
    redisCoordinator: RedisQueueCoordinator = RedisQueueCoordinator(),
    service: SmartQueueService = SmartQueueService(wsHub, pushGateway, redisCoordinator),
) {
    install(ContentNegotiation) {
        json(
            Json {
                prettyPrint = false
                ignoreUnknownKeys = true
                encodeDefaults = true
            }
        )
    }

    install(WebSockets)

    install(CORS) {
        anyHost()
        allowMethod(HttpMethod.Get)
        allowMethod(HttpMethod.Post)
        allowMethod(HttpMethod.Put)
        allowMethod(HttpMethod.Delete)
        allowHeader(HttpHeaders.ContentType)
        allowHeader("X-Staff-Role")
        allowHeader("X-Authorized-Restaurant-Id")
        allowHeader("X-Staff-Id")
        allowHeader("X-Customer-Id")
    }

    install(StatusPages) {
        exception<QueueAuthorizationException> { call, cause ->
            call.respond(HttpStatusCode.Forbidden, ApiErrorResponse(cause.message ?: "Forbidden"))
        }
        exception<QueueNotFoundException> { call, cause ->
            call.respond(HttpStatusCode.NotFound, ApiErrorResponse(cause.message ?: "Not found"))
        }
        exception<QueueConflictException> { call, cause ->
            call.respond(HttpStatusCode.Conflict, ApiErrorResponse(cause.message ?: "Conflict"))
        }
        exception<QueueValidationException> { call, cause ->
            call.respond(HttpStatusCode.BadRequest, ApiErrorResponse(cause.message ?: "Invalid request"))
        }
    }

    routing {
        get("/health") {
            call.respond(HttpStatusCode.OK, mapOf("status" to "ok", "service" to "dineloop-smart-queue"))
        }
        smartQueueRoutes(service, wsHub)
    }
}

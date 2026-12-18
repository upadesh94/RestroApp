package com.dineloop.backend.auth

import com.dineloop.backend.models.StaffRole
import io.ktor.server.application.ApplicationCall

class QueueAuthorizationException(message: String) : RuntimeException(message)
class QueueConflictException(message: String) : RuntimeException(message)
class QueueNotFoundException(message: String) : RuntimeException(message)
class QueueValidationException(message: String) : RuntimeException(message)

data class StaffPrincipal(
    val staffId: String,
    val role: StaffRole,
    val authorizedRestaurantId: String,
)

object RestaurantAuthGuard {
    fun requireQueueManager(call: ApplicationCall, targetRestaurantId: String): StaffPrincipal {
        val roleHeader = call.request.headers["X-Staff-Role"]
            ?: throw QueueAuthorizationException("Missing X-Staff-Role header")
        val authorizedRest = call.request.headers["X-Authorized-Restaurant-Id"]
            ?: throw QueueAuthorizationException("Missing X-Authorized-Restaurant-Id header")
        val staffId = call.request.headers["X-Staff-Id"] ?: "staff-default"

        val role = runCatching {
            StaffRole.valueOf(roleHeader.trim().uppercase().replace(' ', '_'))
        }.getOrElse {
            throw QueueAuthorizationException("Unsupported staff role: $roleHeader")
        }

        if (!role.canManageQueue() && !role.canManageKitchen()) {
            throw QueueAuthorizationException("Role $role is not authorized for Smart Queue operations")
        }

        // Strict multi-tenant isolation: non-owners can only manage their assigned restaurant
        if (role != StaffRole.RESTAURANT_OWNER && authorizedRest != targetRestaurantId) {
            throw QueueAuthorizationException(
                "Cross-tenant access denied: staff authorized for $authorizedRest cannot manage $targetRestaurantId"
            )
        }

        return StaffPrincipal(
            staffId = staffId,
            role = role,
            authorizedRestaurantId = authorizedRest,
        )
    }
}

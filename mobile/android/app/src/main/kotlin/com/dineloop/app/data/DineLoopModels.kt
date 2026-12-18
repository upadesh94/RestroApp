package com.dineloop.app.data

import androidx.annotation.DrawableRes
import androidx.compose.ui.graphics.Color

enum class BottomTab(val label: String) {
  EXPLORE("Explore"),
  QUEUE("Queue"),
  MENU("Menu"),
  CART("Cart"),
  REWARDS("Rewards"),
  PROFILE("Profile"),
}

enum class SmartQueueSubScreen {
  DISCOVERY,
  DETAILS,
  JOIN,
  TICKET,
  PREORDER_MENU,
  PREORDER_CART,
  ARRIVAL,
  HISTORY,
}

data class QueuePreOrderCartLine(
  val menuItem: MenuItem,
  val quantity: Int,
)

enum class OrderingChannel(val label: String) {
  DINE_IN("Dine-In"),
  TAKEAWAY("Takeaway"),
  DELIVERY("Delivery"),
}

enum class SplitMode(val label: String) {
  COMBINED("Combined"),
  EQUAL("Equal Split"),
  INDIVIDUAL("My Items"),
}

enum class OrderStatus(val label: String) {
  PLACED("Order Placed"),
  SENT_TO_KITCHEN("Sent to Kitchen"),
  PREPARING("Preparing"),
  READY("Ready to Serve"),
  SERVED("Served"),
}

data class CategoryChip(
  val id: String,
  @DrawableRes val imageRes: Int,
)

data class Restaurant(
  val id: String,
  val slug: String,
  val name: String,
  val tagline: String,
  val cuisine: String,
  val area: String,
  val distanceKm: Double,
  val rating: Double,
  val priceForTwo: Int,
  val prepMins: Int,
  @DrawableRes val logoRes: Int,
  @DrawableRes val imageRes: Int,
  val promoBadge: String?,
  val promoCode: String?,
  val prefersDark: Boolean,
  val defaultTableCode: String,
  val defaultTableToken: String,
)

enum class ModifierUiType { PILLS, TOGGLES }

data class ModifierOption(
  val id: String,
  val label: String,
  val sublabel: String? = null,
  val priceDelta: Int = 0,
  val isDefault: Boolean = false,
)

data class ModifierGroup(
  val id: String,
  val title: String,
  val type: ModifierUiType,
  val options: List<ModifierOption>,
)

data class MenuItem(
  val id: String,
  val restaurantId: String,
  val category: String,
  val name: String,
  val description: String,
  val price: Int,
  val rating: Double,
  val ratingCount: Int,
  val isVeg: Boolean,
  val isSpicy: Boolean = false,
  val isBestseller: Boolean = false,
  val isAvailable: Boolean = true,
  val prepMins: Int,
  @DrawableRes val imageRes: Int,
  val accentColor: Color,
  val modifierGroups: List<ModifierGroup> = emptyList(),
)

data class TableParticipant(
  val id: String,
  val name: String,
  val initials: String,
  val dotColor: Color,
)

data class CartItem(
  val id: String,
  val menuItem: MenuItem,
  val restaurantName: String,
  val unitPrice: Int,
  val quantity: Int,
  val selectedOptions: List<String>,
  val specialNote: String,
  val addedById: String,
  val addedByName: String,
)

data class DineLoopOrder(
  val id: String,
  val orderNumber: String,
  val restaurantName: String,
  val tableCode: String?,
  val channel: OrderingChannel,
  val status: OrderStatus,
  val items: List<CartItem>,
  val subtotal: Int,
  val discount: Int,
  val gst: Int,
  val total: Int,
  val paymentMethod: String,
  val splitMode: SplitMode,
)

data class Coupon(
  val id: String,
  val code: String,
  val title: String,
  val description: String,
  val discountPct: Int?,
  val flatDiscount: Int?,
  val minBill: Int,
  val maxDiscount: Int,
  val restaurantName: String,
  val expiresAt: String,
  val isUsed: Boolean = false,
)

data class PointsTransaction(
  val id: String,
  val title: String,
  val restaurantName: String,
  val pointsDelta: Int,
  val timeAgo: String,
)

fun formatInr(amount: Int): String = "₹$amount"

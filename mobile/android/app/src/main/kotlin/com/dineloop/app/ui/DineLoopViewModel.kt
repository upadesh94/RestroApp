package com.dineloop.app.ui

import androidx.compose.ui.graphics.Color
import androidx.lifecycle.ViewModel
import com.dineloop.app.data.BottomTab
import com.dineloop.app.data.CartItem
import com.dineloop.app.data.Coupon
import com.dineloop.app.data.DineLoopOrder
import com.dineloop.app.data.DineLoopSeedData
import com.dineloop.app.data.MenuItem
import com.dineloop.app.data.OrderStatus
import com.dineloop.app.data.OrderingChannel
import com.dineloop.app.data.PointsTransaction
import com.dineloop.app.data.QueuePreOrderCartLine
import com.dineloop.app.data.Restaurant
import com.dineloop.app.data.SmartQueueSubScreen
import com.dineloop.app.data.SplitMode
import com.dineloop.app.data.TableParticipant
import com.dineloop.app.data.formatInr
import com.dineloop.shared.smartqueue.PreOrderState
import com.dineloop.shared.smartqueue.SeatingZone
import com.dineloop.shared.smartqueue.SharedQueueTicket
import com.dineloop.shared.smartqueue.SharedRestaurantQueueInfo
import com.dineloop.shared.smartqueue.SharedTableSlot
import com.dineloop.shared.smartqueue.SharedWaitEstimate
import com.dineloop.shared.smartqueue.SmartQueueEngine
import com.dineloop.shared.smartqueue.SmartQueueSessionStatus
import com.dineloop.shared.smartqueue.SmartQueueTicketStatus
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlin.math.roundToInt

data class DineLoopUiState(
  val isDarkTheme: Boolean = true,
  val isAuthenticated: Boolean = true,
  val isGuest: Boolean = false,
  val showOnboarding: Boolean = false,
  val userName: String = "Alex Sharma",
  val userPhone: String = "+91 98765 43210",
  val pointsBalance: Int = 440,
  val selectedArea: String = DineLoopSeedData.areas.first(),
  val currentTab: BottomTab = BottomTab.EXPLORE,
  val activeRestaurant: Restaurant = DineLoopSeedData.restaurants.first(),
  val activeTableCode: String = "T-04",
  val activeTableToken: String = "emb-t04-7x8q",
  val selectedCategory: String = "All",
  val searchQuery: String = "",
  val vegOnly: Boolean = false,
  val favorites: Set<String> = setOf("item-spicy-chicken", "item-iced-latte"),
  val participants: List<TableParticipant> = DineLoopSeedData.initialParticipants,
  val activeParticipantId: String = "p-alex",
  val cart: List<CartItem> = emptyList(),
  val appliedCouponCode: String? = null,
  val splitMode: SplitMode = SplitMode.COMBINED,
  val coupons: List<Coupon> = DineLoopSeedData.initialCoupons,
  val pointsLedger: List<PointsTransaction> = DineLoopSeedData.initialPointsLedger,
  val activeOrder: DineLoopOrder? = null,
  val pastOrders: List<DineLoopOrder> = emptyList(),
  val customizingItem: MenuItem? = null,
  val toastMessage: String? = null,
  val queueSubScreen: SmartQueueSubScreen = SmartQueueSubScreen.DISCOVERY,
  val selectedQueueRestaurantId: String = "rest-ember",
  val queuePartySize: Int = 2,
  val queueRestaurants: List<SharedRestaurantQueueInfo> = DineLoopSeedData.queueRestaurants,
  val queueTables: List<SharedTableSlot> = DineLoopSeedData.queueTables,
  val queueTickets: List<SharedQueueTicket> = DineLoopSeedData.initialQueueTickets,
  val selectedQueueTicketId: String? = "qt-seed-active",
  val preOrderCart: List<QueuePreOrderCartLine> = emptyList(),
  val queueOfflineMode: Boolean = false,
  val queueErrorMessage: String? = null,
)

class DineLoopViewModel : ViewModel() {
  private val _state = MutableStateFlow(seedInitialCart(DineLoopUiState()))
  val state: StateFlow<DineLoopUiState> = _state.asStateFlow()

  private fun seedInitialCart(initial: DineLoopUiState): DineLoopUiState {
    val burger = DineLoopSeedData.menuItems.first()
    val fries = DineLoopSeedData.menuItems[3]
    val seededCart = listOf(
      CartItem(
        id = "c-1",
        menuItem = burger,
        restaurantName = "Ember & Bun",
        unitPrice = 419,
        quantity = 1,
        selectedOptions = listOf("Regular", "Add Cheddar Cheese", "Add Smoked Chicken Bacon"),
        specialNote = "",
        addedById = "p-alex",
        addedByName = "Alex (You)",
      ),
      CartItem(
        id = "c-2",
        menuItem = fries,
        restaurantName = "Ember & Bun",
        unitPrice = 179,
        quantity = 1,
        selectedOptions = emptyList(),
        specialNote = "",
        addedById = "p-priya",
        addedByName = "Priya",
      ),
    )
    return initial.copy(cart = seededCart)
  }

  fun toggleTheme() {
    _state.update { it.copy(isDarkTheme = !it.isDarkTheme) }
  }

  fun selectTab(tab: BottomTab) {
    _state.update { it.copy(currentTab = tab) }
  }

  fun setShowOnboarding(show: Boolean) {
    _state.update { it.copy(showOnboarding = show) }
  }

  fun completeAuth(name: String, phone: String, guest: Boolean) {
    _state.update {
      it.copy(
        isAuthenticated = true,
        isGuest = guest,
        showOnboarding = false,
        userName = if (guest) "Guest Diner" else name.ifBlank { "Alex Sharma" },
        userPhone = phone.ifBlank { "+91 98765 43210" },
        toastMessage = if (guest) "Continuing as Guest" else "Welcome to DineLoop!",
      )
    }
  }

  fun selectArea(area: String) {
    _state.update { it.copy(selectedArea = area) }
  }

  fun selectCategory(category: String) {
    _state.update { it.copy(selectedCategory = category) }
  }

  fun updateSearch(query: String) {
    _state.update { it.copy(searchQuery = query) }
  }

  fun toggleVegOnly() {
    _state.update { it.copy(vegOnly = !it.vegOnly) }
  }

  fun toggleFavorite(itemId: String) {
    _state.update { s ->
      val next = if (itemId in s.favorites) s.favorites - itemId else s.favorites + itemId
      s.copy(favorites = next)
    }
  }

  fun openRestaurantMenu(restaurant: Restaurant, matchTheme: Boolean = false) {
    _state.update {
      it.copy(
        activeRestaurant = restaurant,
        activeTableCode = restaurant.defaultTableCode,
        activeTableToken = restaurant.defaultTableToken,
        currentTab = BottomTab.MENU,
        isDarkTheme = if (matchTheme) restaurant.prefersDark else it.isDarkTheme,
        toastMessage = "Opened ${restaurant.name} • Table ${restaurant.defaultTableCode}",
      )
    }
  }

  fun openCustomizer(item: MenuItem) {
    _state.update { it.copy(customizingItem = item) }
  }

  fun closeCustomizer() {
    _state.update { it.copy(customizingItem = null) }
  }

  fun selectParticipant(id: String) {
    _state.update { it.copy(activeParticipantId = id) }
  }

  fun addParticipant(name: String) {
    val clean = name.trim()
    if (clean.isEmpty()) return
    val initials = clean.split(" ").mapNotNull { it.firstOrNull()?.uppercaseChar() }.take(2).joinToString("")
    val participant = TableParticipant(
      id = "p-${System.currentTimeMillis()}",
      name = clean,
      initials = initials.ifEmpty { "FR" },
      dotColor = Color(0xFF38BDF8),
    )
    _state.update {
      it.copy(
        participants = it.participants + participant,
        activeParticipantId = participant.id,
        toastMessage = "$clean joined Table ${it.activeTableCode}",
      )
    }
  }

  fun addToCart(
    item: MenuItem,
    unitPrice: Int,
    quantity: Int,
    selectedOptions: List<String>,
    specialNote: String,
  ) {
    _state.update { s ->
      val who = s.participants.firstOrNull { it.id == s.activeParticipantId } ?: s.participants.first()
      val restName = DineLoopSeedData.restaurants.firstOrNull { it.id == item.restaurantId }?.name ?: "DineLoop"
      val newCartItem = CartItem(
        id = "c-${System.currentTimeMillis()}",
        menuItem = item,
        restaurantName = restName,
        unitPrice = unitPrice,
        quantity = quantity,
        selectedOptions = selectedOptions,
        specialNote = specialNote,
        addedById = who.id,
        addedByName = who.name,
      )
      s.copy(
        cart = s.cart + newCartItem,
        customizingItem = null,
        toastMessage = "Added ${item.name} (${who.name})",
      )
    }
  }

  fun updateCartQty(cartId: String, delta: Int) {
    _state.update { s ->
      val updated = s.cart.mapNotNull { c ->
        if (c.id == cartId) {
          val nextQty = c.quantity + delta
          if (nextQty <= 0) null else c.copy(quantity = nextQty)
        } else c
      }
      s.copy(cart = updated)
    }
  }

  fun setSplitMode(mode: SplitMode) {
    _state.update { it.copy(splitMode = mode) }
  }

  fun applyCoupon(code: String) {
    val upper = code.trim().uppercase()
    _state.update { s ->
      val subtotal = s.cart.sumOf { it.unitPrice * it.quantity }
      val found = s.coupons.firstOrNull { it.code == upper && !it.isUsed }
      when {
        found == null -> s.copy(toastMessage = "Coupon $upper invalid or used")
        subtotal < found.minBill -> s.copy(toastMessage = "Minimum bill ₹${found.minBill} needed for $upper")
        else -> s.copy(appliedCouponCode = found.code, toastMessage = "Applied ${found.code}!")
      }
    }
  }

  fun placeOrder(channel: OrderingChannel, paymentMethod: String) {
    _state.update { s ->
      if (s.cart.isEmpty()) return@update s
      val subtotal = s.cart.sumOf { it.unitPrice * it.quantity }
      val cpn = s.appliedCouponCode?.let { code -> s.coupons.firstOrNull { it.code == code && !it.isUsed } }
      val discount = when {
        cpn == null || subtotal < cpn.minBill -> 0
        cpn.discountPct != null -> minOf(cpn.maxDiscount, ((subtotal * cpn.discountPct) / 100.0).roundToInt())
        cpn.flatDiscount != null -> cpn.flatDiscount
        else -> 0
      }
      val taxable = (subtotal - discount).coerceAtLeast(0)
      val gst = (taxable * 0.05).roundToInt()
      val total = taxable + gst
      val num = "DL-${(1000..9999).random()}"
      val order = DineLoopOrder(
        id = "ord-${System.currentTimeMillis()}",
        orderNumber = num,
        restaurantName = s.activeRestaurant.name,
        tableCode = if (channel == OrderingChannel.DINE_IN) s.activeTableCode else null,
        channel = channel,
        status = OrderStatus.SENT_TO_KITCHEN,
        items = s.cart,
        subtotal = subtotal,
        discount = discount,
        gst = gst,
        total = total,
        paymentMethod = paymentMethod,
        splitMode = s.splitMode,
      )
      val earned = (total / 20).coerceAtLeast(10)
      val newLedgerTx = PointsTransaction(
        id = "pt-${System.currentTimeMillis()}",
        title = "Order $num (${channel.label})",
        restaurantName = s.activeRestaurant.name,
        pointsDelta = earned,
        timeAgo = "Just now",
      )
      s.copy(
        cart = emptyList(),
        appliedCouponCode = null,
        activeOrder = order,
        pastOrders = listOf(order) + s.pastOrders,
        pointsBalance = s.pointsBalance + earned,
        pointsLedger = listOf(newLedgerTx) + s.pointsLedger,
        coupons = if (cpn != null) s.coupons.map { if (it.id == cpn.id) it.copy(isUsed = true) else it } else s.coupons,
        toastMessage = "Order $num sent to kitchen!",
      )
    }
  }

  fun advanceActiveOrderStatus() {
    _state.update { s ->
      val ord = s.activeOrder ?: return@update s
      val values = OrderStatus.entries
      val nextIdx = (values.indexOf(ord.status) + 1).coerceAtMost(values.lastIndex)
      val updated = ord.copy(status = values[nextIdx])
      s.copy(activeOrder = updated, toastMessage = "Kitchen update: ${updated.status.label}")
    }
  }

  fun dismissActiveOrder() {
    _state.update { it.copy(activeOrder = null) }
  }

  fun sendWaiterRequest(label: String) {
    _state.update {
      it.copy(toastMessage = "$label sent for Table ${it.activeTableCode}")
    }
  }

  fun clearToast() {
    _state.update { it.copy(toastMessage = null) }
  }

  fun setQueueSubScreen(screen: SmartQueueSubScreen) {
    _state.update { it.copy(queueSubScreen = screen, queueErrorMessage = null) }
  }

  fun updateQueuePartySize(partySize: Int) {
    val clean = partySize.coerceIn(1, 12)
    _state.update { it.copy(queuePartySize = clean) }
  }

  fun openQueueRestaurantDetails(restaurantId: String) {
    _state.update {
      it.copy(
        selectedQueueRestaurantId = restaurantId,
        queueSubScreen = SmartQueueSubScreen.DETAILS,
        queueErrorMessage = null,
      )
    }
  }

  fun startJoinQueue(restaurantId: String) {
    _state.update {
      it.copy(
        selectedQueueRestaurantId = restaurantId,
        queueSubScreen = SmartQueueSubScreen.JOIN,
        queueErrorMessage = null,
      )
    }
  }

  fun openQueueTicket(ticketId: String) {
    _state.update {
      it.copy(
        selectedQueueTicketId = ticketId,
        queueSubScreen = SmartQueueSubScreen.TICKET,
        queueErrorMessage = null,
      )
    }
  }

  fun toggleQueueOfflineMode() {
    _state.update { s ->
      val next = !s.queueOfflineMode
      s.copy(
        queueOfflineMode = next,
        toastMessage = if (next) "Offline cached queue snapshot shown" else "Live WebSocket queue stream restored",
      )
    }
  }

  fun setQueueError(message: String?) {
    _state.update { it.copy(queueErrorMessage = message) }
  }

  fun estimateWaitFor(
    restaurantId: String,
    partySize: Int,
    selfTicketId: String? = null,
  ): SharedWaitEstimate {
    val s = _state.value
    val rest = s.queueRestaurants.firstOrNull { it.id == restaurantId } ?: s.queueRestaurants.first()
    val tables = s.queueTables.filter { it.restaurantId == rest.id }
    val active = s.queueTickets.filter { it.restaurantId == rest.id && it.status.isActive() }
    val upcoming = DineLoopSeedData.upcomingReservationsByRestaurant[rest.id] ?: 0
    return SmartQueueEngine.estimateWaitRange(
      restaurant = rest,
      tables = tables,
      activeTickets = active,
      upcomingReservationsCount = upcoming,
      partySize = partySize,
      selfTicketId = selfTicketId,
    )
  }

  fun refreshQueueEstimates() {
    _state.update { s ->
      val recalculated = recalculateActiveTickets(s.queueRestaurants, s.queueTables, s.queueTickets)
      s.copy(
        queueTickets = recalculated,
        queueErrorMessage = null,
        toastMessage = "Wait times updated with latest table turnover",
      )
    }
  }

  fun joinVirtualQueue(
    restaurantId: String,
    partySize: Int,
    seatingZone: SeatingZone,
    guestName: String,
    guestPhone: String,
    notes: String,
  ) {
    _state.update { s ->
      if (s.queueOfflineMode) {
        return@update s.copy(queueErrorMessage = "Cannot join queue while offline. Reconnect to continue.")
      }
      val rest = s.queueRestaurants.firstOrNull { it.id == restaurantId }
        ?: return@update s.copy(queueErrorMessage = "Restaurant queue not found.")
      if (rest.sessionStatus != SmartQueueSessionStatus.OPEN) {
        return@update s.copy(queueErrorMessage = "${rest.name} queue is currently paused by the host.")
      }
      val existingActive = s.queueTickets.firstOrNull {
        it.restaurantId == restaurantId &&
          it.customerPhone == guestPhone.trim() &&
          it.status.isActive()
      }
      if (existingActive != null) {
        return@update s.copy(
          selectedQueueTicketId = existingActive.id,
          queueSubScreen = SmartQueueSubScreen.TICKET,
          toastMessage = "You already hold active ticket ${existingActive.queueToken}",
        )
      }

      val cleanParty = partySize.coerceIn(1, 12)
      val est = SmartQueueEngine.estimateWaitRange(
        restaurant = rest,
        tables = s.queueTables.filter { it.restaurantId == rest.id },
        activeTickets = s.queueTickets.filter { it.restaurantId == rest.id && it.status.isActive() },
        upcomingReservationsCount = DineLoopSeedData.upcomingReservationsByRestaurant[rest.id] ?: 0,
        partySize = cleanParty,
      )
      val seq = 106 + s.queueTickets.size
      val prefix = rest.name.take(1).uppercase()
      val newTicket = SharedQueueTicket(
        id = "qt-${System.currentTimeMillis()}",
        restaurantId = rest.id,
        restaurantName = rest.name,
        queueToken = "$prefix-$seq",
        customerName = guestName.trim().ifEmpty { s.userName },
        customerPhone = guestPhone.trim().ifEmpty { s.userPhone },
        partySize = cleanParty,
        seatingPreference = seatingZone,
        status = SmartQueueTicketStatus.WAITING,
        queuePosition = est.groupsAhead + 1,
        estimatedWaitMin = est.minWaitMinutes,
        estimatedWaitMax = est.maxWaitMinutes,
        joinedTimestampMs = System.currentTimeMillis(),
        notes = notes.trim(),
      )
      val allUpdated = recalculateActiveTickets(s.queueRestaurants, s.queueTables, s.queueTickets + newTicket)
      s.copy(
        queueTickets = allUpdated,
        selectedQueueTicketId = newTicket.id,
        queuePartySize = cleanParty,
        queueSubScreen = SmartQueueSubScreen.TICKET,
        queueErrorMessage = null,
        toastMessage = "Issued ${newTicket.queueToken} • Est. ${est.formattedRange}",
      )
    }
  }

  fun cancelQueueTicket(ticketId: String) {
    _state.update { s ->
      val target = s.queueTickets.firstOrNull { it.id == ticketId } ?: return@update s
      if (!SmartQueueEngine.canTransition(target.status, SmartQueueTicketStatus.CANCELLED)) {
        return@update s.copy(queueErrorMessage = "Cannot cancel ticket in ${target.status.label} state.")
      }
      val mapped = s.queueTickets.map {
        if (it.id == ticketId) it.copy(status = SmartQueueTicketStatus.CANCELLED, queuePosition = 0) else it
      }
      val recalculated = recalculateActiveTickets(s.queueRestaurants, s.queueTables, mapped)
      s.copy(
        queueTickets = recalculated,
        queueErrorMessage = null,
        toastMessage = "Ticket ${target.queueToken} cancelled. Queue positions updated.",
      )
    }
  }

  fun confirmQueueArrival(ticketId: String) {
    _state.update { s ->
      val target = s.queueTickets.firstOrNull { it.id == ticketId } ?: return@update s
      if (!SmartQueueEngine.canTransition(target.status, SmartQueueTicketStatus.ARRIVAL_CONFIRMED)) {
        return@update s.copy(queueErrorMessage = "Arrival check-in opens once your table is called.")
      }
      val mapped = s.queueTickets.map {
        if (it.id == ticketId) {
          it.copy(status = SmartQueueTicketStatus.ARRIVAL_CONFIRMED)
        } else it
      }
      s.copy(
        queueTickets = mapped,
        queueSubScreen = SmartQueueSubScreen.TICKET,
        queueErrorMessage = null,
        toastMessage = "Arrival confirmed at host desk for ${target.assignedTableCode ?: "your table"}!",
      )
    }
  }

  /**
   * Simulates a restaurant host desk transition so the mobile user can preview real-time
   * turn-called push notifications & table assignment without customer position manipulation.
   */
  fun hostPreviewCallTicket(ticketId: String) {
    _state.update { s ->
      val target = s.queueTickets.firstOrNull { it.id == ticketId } ?: return@update s
      val rest = s.queueRestaurants.firstOrNull { it.id == target.restaurantId }
      val candidateTable = s.queueTables.firstOrNull {
        it.restaurantId == target.restaurantId && it.seatingCapacity >= target.partySize
      }?.tableCode ?: "T-04"

      val nextStatus = when (target.status) {
        SmartQueueTicketStatus.REQUESTED -> SmartQueueTicketStatus.WAITING
        SmartQueueTicketStatus.WAITING -> SmartQueueTicketStatus.CALLED
        SmartQueueTicketStatus.CALLED, SmartQueueTicketStatus.ARRIVAL_CONFIRMED -> SmartQueueTicketStatus.SEATED
        else -> target.status
      }
      if (!SmartQueueEngine.canTransition(target.status, nextStatus)) return@update s

      val updated = s.queueTickets.map { t ->
        when {
          t.id == ticketId && nextStatus == SmartQueueTicketStatus.CALLED -> t.copy(
            status = SmartQueueTicketStatus.CALLED,
            assignedTableCode = candidateTable,
            arrivalMinutesLeft = rest?.arrivalGraceMinutes ?: 10,
            estimatedWaitMin = 0,
            estimatedWaitMax = 2,
          )
          t.id == ticketId && nextStatus == SmartQueueTicketStatus.SEATED -> t.copy(
            status = SmartQueueTicketStatus.SEATED,
            queuePosition = 0,
            preOrderState = t.preOrderState?.let { PreOrderState.SENT_TO_KDS },
          )
          t.id == ticketId -> t.copy(status = nextStatus)
          else -> t
        }
      }
      val recalculated = recalculateActiveTickets(s.queueRestaurants, s.queueTables, updated)
      val toast = when (nextStatus) {
        SmartQueueTicketStatus.CALLED -> "Push Alert: Table $candidateTable ready for ${target.queueToken}!"
        SmartQueueTicketStatus.SEATED -> "${target.queueToken} seated at $candidateTable!"
        else -> "Queue updated for ${target.queueToken}"
      }
      s.copy(
        queueTickets = recalculated,
        queueSubScreen = if (nextStatus == SmartQueueTicketStatus.CALLED) SmartQueueSubScreen.ARRIVAL else s.queueSubScreen,
        toastMessage = toast,
      )
    }
  }

  fun addPreOrderItem(item: MenuItem) {
    _state.update { s ->
      val existing = s.preOrderCart.firstOrNull { it.menuItem.id == item.id }
      val nextCart = if (existing != null) {
        s.preOrderCart.map {
          if (it.menuItem.id == item.id) it.copy(quantity = it.quantity + 1) else it
        }
      } else {
        s.preOrderCart + QueuePreOrderCartLine(menuItem = item, quantity = 1)
      }
      s.copy(preOrderCart = nextCart, toastMessage = "Added ${item.name} to queue pre-order")
    }
  }

  fun updatePreOrderCartQty(menuItemId: String, delta: Int) {
    _state.update { s ->
      val nextCart = s.preOrderCart.mapNotNull { line ->
        if (line.menuItem.id == menuItemId) {
          val q = line.quantity + delta
          if (q <= 0) null else line.copy(quantity = q)
        } else line
      }
      s.copy(preOrderCart = nextCart)
    }
  }

  fun submitQueuePreOrder(ticketId: String, paymentMethod: String, instructions: String) {
    _state.update { s ->
      if (s.preOrderCart.isEmpty()) {
        return@update s.copy(queueErrorMessage = "Add at least one dish before placing pre-order.")
      }
      val target = s.queueTickets.firstOrNull { it.id == ticketId }
        ?: return@update s.copy(queueErrorMessage = "Queue ticket not found.")
      val rest = s.queueRestaurants.firstOrNull { it.id == target.restaurantId }
      if (rest != null && rest.activeKitchenOrders >= rest.kitchenCapacityLimit) {
        return@update s.copy(queueErrorMessage = "Kitchen is at capacity (${rest.activeKitchenOrders}/${rest.kitchenCapacityLimit}). Pre-orders temporarily held.")
      }

      val subtotal = s.preOrderCart.sumOf { it.menuItem.price * it.quantity }
      val (_, _, total) = SmartQueueEngine.calculatePreOrderTotals(subtotal)
      val poCode = "PO-${(1000..9999).random()}"
      val preState = if (target.status == SmartQueueTicketStatus.CALLED || target.status == SmartQueueTicketStatus.ARRIVAL_CONFIRMED) {
        PreOrderState.SENT_TO_KDS
      } else {
        PreOrderState.QUEUED_FOR_KITCHEN
      }

      val updatedTickets = s.queueTickets.map {
        if (it.id == ticketId) {
          it.copy(
            preOrderOrderNumber = poCode,
            preOrderTotalInr = total,
            preOrderState = preState,
            notes = if (instructions.isNotBlank()) "${it.notes} • Pre-order: $instructions".trim() else it.notes,
          )
        } else it
      }
      val updatedRestaurants = s.queueRestaurants.map {
        if (it.id == target.restaurantId) it.copy(activeKitchenOrders = it.activeKitchenOrders + 1) else it
      }
      s.copy(
        queueTickets = updatedTickets,
        queueRestaurants = updatedRestaurants,
        preOrderCart = emptyList(),
        queueSubScreen = SmartQueueSubScreen.TICKET,
        queueErrorMessage = null,
        toastMessage = "Pre-order $poCode (${formatInr(total)} via $paymentMethod) synced with kitchen!",
      )
    }
  }

  private fun recalculateActiveTickets(
    restaurants: List<SharedRestaurantQueueInfo>,
    tables: List<SharedTableSlot>,
    tickets: List<SharedQueueTicket>,
  ): List<SharedQueueTicket> {
    val activeByRest = tickets
      .filter { it.status.isActive() }
      .groupBy { it.restaurantId }

    return tickets.map { t ->
      if (!t.status.isActive()) return@map t
      val rest = restaurants.firstOrNull { it.id == t.restaurantId } ?: return@map t
      val restActive = activeByRest[t.restaurantId].orEmpty().sortedBy { it.joinedTimestampMs }
      val pos = (restActive.indexOfFirst { it.id == t.id } + 1).coerceAtLeast(1)
      val est = SmartQueueEngine.estimateWaitRange(
        restaurant = rest,
        tables = tables.filter { it.restaurantId == t.restaurantId },
        activeTickets = restActive,
        upcomingReservationsCount = DineLoopSeedData.upcomingReservationsByRestaurant[t.restaurantId] ?: 0,
        partySize = t.partySize,
        selfTicketId = t.id,
      )
      t.copy(
        queuePosition = pos,
        estimatedWaitMin = if (t.status == SmartQueueTicketStatus.CALLED || t.status == SmartQueueTicketStatus.ARRIVAL_CONFIRMED) 0 else est.minWaitMinutes,
        estimatedWaitMax = if (t.status == SmartQueueTicketStatus.CALLED || t.status == SmartQueueTicketStatus.ARRIVAL_CONFIRMED) 2 else est.maxWaitMinutes,
      )
    }
  }
}

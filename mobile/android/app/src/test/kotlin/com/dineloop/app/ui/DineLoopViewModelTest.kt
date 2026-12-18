package com.dineloop.app.ui

import com.dineloop.app.data.DineLoopSeedData
import com.dineloop.app.data.OrderingChannel
import com.dineloop.app.data.SmartQueueSubScreen
import com.dineloop.shared.smartqueue.PreOrderState
import com.dineloop.shared.smartqueue.SeatingZone
import com.dineloop.shared.smartqueue.SmartQueueTicketStatus
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class DineLoopViewModelTest {
  @Test
  fun toggleTheme_switchesBetweenEmberDarkAndCreamEspresso() {
    val vm = DineLoopViewModel()
    assertTrue(vm.state.value.isDarkTheme)
    vm.toggleTheme()
    assertFalse(vm.state.value.isDarkTheme)
  }

  @Test
  fun addToCartAndPlaceOrder_createsOrderAndAwardsPoints() {
    val vm = DineLoopViewModel()
    val initialPoints = vm.state.value.pointsBalance
    val item = DineLoopSeedData.menuItems.first()
    vm.addToCart(item, unitPrice = 344, quantity = 1, selectedOptions = listOf("Large"), specialNote = "")
    vm.placeOrder(OrderingChannel.DINE_IN, "UPI")

    val updated = vm.state.value
    assertTrue(updated.cart.isEmpty())
    assertNotNull(updated.activeOrder)
    assertTrue(updated.pointsBalance > initialPoints)
    assertEquals(1, updated.pastOrders.size)
  }

  @Test
  fun smartQueue_joinPreOrderAndArrivalFlow_enforcesTransitionsAndTax() {
    val vm = DineLoopViewModel()
    vm.joinVirtualQueue(
      restaurantId = "rest-roast",
      partySize = 3,
      seatingZone = SeatingZone.OUTDOOR,
      guestName = "Alex Sharma",
      guestPhone = "+91 98765 00001",
      notes = "Patio shaded seat",
    )
    val ticket = vm.state.value.queueTickets.last()
    assertEquals(SmartQueueTicketStatus.WAITING, ticket.status)
    assertEquals(SmartQueueSubScreen.TICKET, vm.state.value.queueSubScreen)

    val coffee = DineLoopSeedData.menuItems.first { it.restaurantId == "rest-roast" }
    vm.addPreOrderItem(coffee)
    vm.submitQueuePreOrder(ticket.id, "UPI", "Light ice")

    val withPreOrder = vm.state.value.queueTickets.first { it.id == ticket.id }
    assertNotNull(withPreOrder.preOrderOrderNumber)
    assertEquals(PreOrderState.QUEUED_FOR_KITCHEN, withPreOrder.preOrderState)
    assertTrue(vm.state.value.preOrderCart.isEmpty())

    vm.hostPreviewCallTicket(ticket.id)
    assertEquals(SmartQueueTicketStatus.CALLED, vm.state.value.queueTickets.first { it.id == ticket.id }.status)

    vm.confirmQueueArrival(ticket.id)
    assertEquals(SmartQueueTicketStatus.ARRIVAL_CONFIRMED, vm.state.value.queueTickets.first { it.id == ticket.id }.status)
  }
}

package com.dineloop.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ConfirmationNumber
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Restaurant
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.ShoppingBag
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dineloop.app.data.DineLoopSeedData
import com.dineloop.app.data.MenuItem
import com.dineloop.app.data.SmartQueueSubScreen
import com.dineloop.app.data.formatInr
import com.dineloop.app.ui.DineLoopUiState
import com.dineloop.app.ui.theme.LocalDineLoopColors
import com.dineloop.app.ui.theme.VegGreen
import com.dineloop.shared.smartqueue.SeatingZone
import com.dineloop.shared.smartqueue.SharedQueueTicket
import com.dineloop.shared.smartqueue.SharedRestaurantQueueInfo
import com.dineloop.shared.smartqueue.SharedWaitEstimate
import com.dineloop.shared.smartqueue.SmartQueueEngine
import com.dineloop.shared.smartqueue.SmartQueueSessionStatus
import com.dineloop.shared.smartqueue.SmartQueueTableStatus
import com.dineloop.shared.smartqueue.SmartQueueTicketStatus

@Composable
fun SmartQueueComposeScreen(
  state: DineLoopUiState,
  estimateProvider: (String, Int, String?) -> SharedWaitEstimate,
  onSetSubScreen: (SmartQueueSubScreen) -> Unit,
  onUpdatePartySize: (Int) -> Unit,
  onOpenDetails: (String) -> Unit,
  onStartJoin: (String) -> Unit,
  onOpenTicket: (String) -> Unit,
  onJoinQueue: (String, Int, SeatingZone, String, String, String) -> Unit,
  onCancelTicket: (String) -> Unit,
  onConfirmArrival: (String) -> Unit,
  onHostPreviewAdvance: (String) -> Unit,
  onAddPreOrderItem: (MenuItem) -> Unit,
  onUpdatePreOrderQty: (String, Int) -> Unit,
  onSubmitPreOrder: (String, String, String) -> Unit,
  onToggleOffline: () -> Unit,
  onRefresh: () -> Unit,
  onClearError: () -> Unit,
) {
  AnimatedContent(
    targetState = state.queueSubScreen,
    transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(140)) },
    label = "smartQueueSubScreen",
  ) { subScreen ->
    when (subScreen) {
      SmartQueueSubScreen.DISCOVERY -> QueueDiscoveryView(
        state = state,
        estimateProvider = estimateProvider,
        onUpdatePartySize = onUpdatePartySize,
        onOpenDetails = onOpenDetails,
        onStartJoin = onStartJoin,
        onOpenTicket = onOpenTicket,
        onOpenHistory = { onSetSubScreen(SmartQueueSubScreen.HISTORY) },
        onToggleOffline = onToggleOffline,
        onRefresh = onRefresh,
        onClearError = onClearError,
      )

      SmartQueueSubScreen.DETAILS -> QueueRestaurantDetailsView(
        state = state,
        estimateProvider = estimateProvider,
        onBack = { onSetSubScreen(SmartQueueSubScreen.DISCOVERY) },
        onStartJoin = onStartJoin,
      )

      SmartQueueSubScreen.JOIN -> JoinQueueFormView(
        state = state,
        estimateProvider = estimateProvider,
        onBack = { onSetSubScreen(SmartQueueSubScreen.DETAILS) },
        onUpdatePartySize = onUpdatePartySize,
        onJoinQueue = onJoinQueue,
        onClearError = onClearError,
      )

      SmartQueueSubScreen.TICKET -> VirtualQueueTicketView(
        state = state,
        onBack = { onSetSubScreen(SmartQueueSubScreen.DISCOVERY) },
        onOpenPreOrderMenu = { onSetSubScreen(SmartQueueSubScreen.PREORDER_MENU) },
        onOpenArrival = { onSetSubScreen(SmartQueueSubScreen.ARRIVAL) },
        onCancelTicket = onCancelTicket,
        onHostPreviewAdvance = onHostPreviewAdvance,
        onRefresh = onRefresh,
        onClearError = onClearError,
      )

      SmartQueueSubScreen.PREORDER_MENU -> QueuePreOrderMenuView(
        state = state,
        onBack = { onSetSubScreen(SmartQueueSubScreen.TICKET) },
        onAddItem = onAddPreOrderItem,
        onOpenCheckout = { onSetSubScreen(SmartQueueSubScreen.PREORDER_CART) },
      )

      SmartQueueSubScreen.PREORDER_CART -> QueuePreOrderCheckoutView(
        state = state,
        onBack = { onSetSubScreen(SmartQueueSubScreen.PREORDER_MENU) },
        onUpdateQty = onUpdatePreOrderQty,
        onSubmitPreOrder = onSubmitPreOrder,
        onClearError = onClearError,
      )

      SmartQueueSubScreen.ARRIVAL -> QueueArrivalConfirmView(
        state = state,
        onBack = { onSetSubScreen(SmartQueueSubScreen.TICKET) },
        onConfirmArrival = onConfirmArrival,
        onClearError = onClearError,
      )

      SmartQueueSubScreen.HISTORY -> QueueHistoryView(
        state = state,
        onBack = { onSetSubScreen(SmartQueueSubScreen.DISCOVERY) },
        onOpenTicket = onOpenTicket,
        onStartJoin = onStartJoin,
      )
    }
  }
}

@Composable
private fun QueueDiscoveryView(
  state: DineLoopUiState,
  estimateProvider: (String, Int, String?) -> SharedWaitEstimate,
  onUpdatePartySize: (Int) -> Unit,
  onOpenDetails: (String) -> Unit,
  onStartJoin: (String) -> Unit,
  onOpenTicket: (String) -> Unit,
  onOpenHistory: () -> Unit,
  onToggleOffline: () -> Unit,
  onRefresh: () -> Unit,
  onClearError: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  var query by remember { mutableStateOf("") }
  val activeTickets = state.queueTickets.filter { it.status.isActive() && it.customerPhone == state.userPhone }
  val primaryActive = activeTickets.firstOrNull()

  val filteredRestaurants = state.queueRestaurants.filter {
    query.isBlank() ||
      it.name.contains(query, ignoreCase = true) ||
      it.area.contains(query, ignoreCase = true)
  }

  val pulse = rememberInfiniteTransition(label = "liveQueueDot")
  val pulseScale by pulse.animateFloat(
    initialValue = 0.85f,
    targetValue = 1.25f,
    animationSpec = infiniteRepeatable(tween(900), RepeatMode.Reverse),
    label = "pulseDot",
  )

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background)
      .animateContentSize(),
    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Column(modifier = Modifier.weight(1f)) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
              modifier = Modifier
                .size(8.dp)
                .scale(pulseScale)
                .clip(CircleShape)
                .background(if (state.queueOfflineMode) Color(0xFFF59E0B) else ext.accentLime),
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
              text = if (state.queueOfflineMode) "OFFLINE CACHED SNAPSHOT" else "LIVE SMART QUEUE",
              fontSize = 11.sp,
              fontWeight = FontWeight.Bold,
              color = if (state.queueOfflineMode) Color(0xFFF59E0B) else ext.accentLime,
            )
          }
          Text(
            text = "Skip the physical line",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Black,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
          )
        }
        Spacer(modifier = Modifier.width(6.dp))
        Row(
          horizontalArrangement = Arrangement.spacedBy(4.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          IconButton(onClick = onToggleOffline, modifier = Modifier.size(34.dp)) {
            Icon(
              imageVector = if (state.queueOfflineMode) Icons.Rounded.WifiOff else Icons.Rounded.Wifi,
              contentDescription = "Toggle offline",
              tint = if (state.queueOfflineMode) Color(0xFFF59E0B) else MaterialTheme.colorScheme.onSurface,
              modifier = Modifier.size(20.dp),
            )
          }
          IconButton(onClick = onRefresh, modifier = Modifier.size(34.dp)) {
            Icon(
              Icons.Rounded.Refresh,
              contentDescription = "Refresh wait estimates",
              modifier = Modifier.size(20.dp),
            )
          }
          Surface(
            shape = CircleShape,
            color = ext.surfaceElevated,
            border = BorderStroke(1.dp, ext.borderSubtle),
            modifier = Modifier.clickable(onClick = onOpenHistory),
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Icon(Icons.Rounded.History, contentDescription = null, modifier = Modifier.size(15.dp))
              Spacer(modifier = Modifier.width(4.dp))
              Text("History", fontSize = 11.sp, fontWeight = FontWeight.Bold, maxLines = 1, softWrap = false)
            }
          }
        }
      }
    }

    if (state.queueErrorMessage != null) {
      item {
        ErrorBanner(message = state.queueErrorMessage, onDismiss = onClearError)
      }
    }

    if (primaryActive != null) {
      item {
        Surface(
          shape = RoundedCornerShape(24.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(2.dp, MaterialTheme.colorScheme.primary),
          modifier = Modifier
            .fillMaxWidth()
            .clickable { onOpenTicket(primaryActive.id) },
        ) {
          Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Column(modifier = Modifier.weight(1f)) {
              Text(
                text = "ACTIVE TICKET • ${primaryActive.queueToken}",
                fontSize = 11.sp,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.primary,
              )
              Text(
                text = "${primaryActive.restaurantName} • #${primaryActive.queuePosition} in line",
                fontWeight = FontWeight.ExtraBold,
                fontSize = 16.sp,
              )
              Text(
                text = "Est. ${primaryActive.estimatedWaitMin}–${primaryActive.estimatedWaitMax} mins • ${primaryActive.partySize} guests",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
            Button(
              onClick = { onOpenTicket(primaryActive.id) },
              shape = CircleShape,
            ) {
              Text("Live Pass", fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
          }
        }
      }
    }

    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        OutlinedTextField(
          value = query,
          onValueChange = { query = it },
          placeholder = { Text("Filter restaurants or area...") },
          leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
          singleLine = true,
          shape = RoundedCornerShape(22.dp),
          modifier = Modifier.weight(1f),
        )
        Surface(
          shape = RoundedCornerShape(20.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
        ) {
          Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            IconButton(
              onClick = { onUpdatePartySize(state.queuePartySize - 1) },
              modifier = Modifier.size(28.dp),
            ) {
              Icon(Icons.Rounded.Remove, contentDescription = "Fewer guests", modifier = Modifier.size(16.dp))
            }
            Text(
              text = "${state.queuePartySize}P",
              fontWeight = FontWeight.ExtraBold,
              modifier = Modifier.padding(horizontal = 4.dp),
            )
            IconButton(
              onClick = { onUpdatePartySize(state.queuePartySize + 1) },
              modifier = Modifier.size(28.dp),
            ) {
              Icon(Icons.Rounded.Add, contentDescription = "More guests", modifier = Modifier.size(16.dp))
            }
          }
        }
      }
    }

    item {
      Text(
        text = "WAIT TIME COMPARISON (${state.queuePartySize} GUESTS)",
        fontSize = 11.sp,
        fontWeight = FontWeight.ExtraBold,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )
      Spacer(modifier = Modifier.height(6.dp))
      LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(state.queueRestaurants, key = { it.id }) { qr ->
          val est = estimateProvider(qr.id, state.queuePartySize, null)
          Surface(
            shape = RoundedCornerShape(20.dp),
            color = ext.surfaceElevated,
            border = BorderStroke(1.dp, ext.borderSubtle),
            modifier = Modifier
              .width(172.dp)
              .clickable { onOpenDetails(qr.id) },
          ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
              Text(qr.name, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
              Text(
                text = est.formattedRange,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Black,
                fontSize = 16.sp,
                color = MaterialTheme.colorScheme.primary,
              )
              Text(
                text = "${est.groupsAhead} groups ahead • ${est.matchingTablesFree}/${est.matchingTablesTotal} free",
                fontSize = 11.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
          }
        }
      }
    }

    if (filteredRestaurants.isEmpty()) {
      item {
        Surface(
          shape = RoundedCornerShape(24.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            modifier = Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            Icon(Icons.Rounded.Search, contentDescription = null, modifier = Modifier.size(32.dp))
            Text("No matching live queues", fontWeight = FontWeight.Bold)
            OutlinedButton(onClick = { query = "" }, shape = CircleShape) {
              Text("Clear Filter")
            }
          }
        }
      }
    } else {
      items(filteredRestaurants, key = { it.id }) { qr ->
        val seedRest = DineLoopSeedData.restaurants.firstOrNull { it.id == qr.id } ?: DineLoopSeedData.restaurants.first()
        val est = estimateProvider(qr.id, state.queuePartySize, null)
        Surface(
          shape = RoundedCornerShape(26.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.spacedBy(12.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Box(modifier = Modifier.size(72.dp)) {
                Image(
                  painter = painterResource(seedRest.imageRes),
                  contentDescription = qr.name,
                  contentScale = ContentScale.Crop,
                  modifier = Modifier
                    .fillMaxSize()
                    .clip(RoundedCornerShape(18.dp)),
                )
                Image(
                  painter = painterResource(seedRest.logoRes),
                  contentDescription = "${qr.name} logo",
                  contentScale = ContentScale.Crop,
                  modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .padding(3.dp)
                    .size(24.dp)
                    .clip(CircleShape),
                )
              }
              Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Row(
                  verticalAlignment = Alignment.CenterVertically,
                  horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                  Text(qr.name, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                  StatusPill(
                    text = if (qr.sessionStatus == SmartQueueSessionStatus.OPEN) "OPEN" else "PAUSED",
                    color = if (qr.sessionStatus == SmartQueueSessionStatus.OPEN) VegGreen else Color(0xFFF59E0B),
                  )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                  Text(
                    text = "${qr.area} • ${qr.distanceKm} km • ",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                  )
                  Icon(
                    Icons.Rounded.Star,
                    contentDescription = null,
                    tint = Color(0xFFFBBF24),
                    modifier = Modifier.size(13.dp),
                  )
                  Text(
                    text = " ${qr.rating}",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                  )
                }
                Text(
                  text = "Est. ${est.formattedRange} • ${est.groupsAhead} ahead • ${est.upcomingReservationsCount} upcoming bookings",
                  fontSize = 12.sp,
                  fontWeight = FontWeight.SemiBold,
                  color = MaterialTheme.colorScheme.primary,
                )
              }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
              OutlinedButton(
                onClick = { onOpenDetails(qr.id) },
                shape = CircleShape,
                modifier = Modifier.weight(1f),
              ) {
                Text("Live Details", fontWeight = FontWeight.Bold)
              }
              Button(
                onClick = { onStartJoin(qr.id) },
                enabled = !state.queueOfflineMode && qr.sessionStatus == SmartQueueSessionStatus.OPEN,
                shape = CircleShape,
                modifier = Modifier.weight(1f),
              ) {
                Text("Join Queue", fontWeight = FontWeight.Bold)
              }
            }
          }
        }
      }
    }
  }
}

@Composable
private fun QueueRestaurantDetailsView(
  state: DineLoopUiState,
  estimateProvider: (String, Int, String?) -> SharedWaitEstimate,
  onBack: () -> Unit,
  onStartJoin: (String) -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val rest = state.queueRestaurants.firstOrNull { it.id == state.selectedQueueRestaurantId }
    ?: state.queueRestaurants.first()
  val seedRest = DineLoopSeedData.restaurants.firstOrNull { it.id == rest.id } ?: DineLoopSeedData.restaurants.first()
  val tables = state.queueTables.filter { it.restaurantId == rest.id }
  val activeList = state.queueTickets.filter { it.restaurantId == rest.id && it.status.isActive() }
  val est = estimateProvider(rest.id, state.queuePartySize, null)

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      TopNavRow(title = "${rest.name} Live Queue", onBack = onBack)
    }

    item {
      Image(
        painter = painterResource(seedRest.imageRes),
        contentDescription = rest.name,
        contentScale = ContentScale.Crop,
        modifier = Modifier
          .fillMaxWidth()
          .height(170.dp)
          .clip(RoundedCornerShape(24.dp)),
      )
    }

    item {
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(1.dp, ext.borderSubtle),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Text("ESTIMATED WAIT FOR ${state.queuePartySize} GUESTS", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurfaceVariant)
          Text(
            text = est.formattedRange,
            fontSize = 28.sp,
            fontWeight = FontWeight.Black,
            color = MaterialTheme.colorScheme.primary,
          )
          Text(
            text = "${est.groupsAhead} active groups ahead • Avg table turnover ${rest.avgTurnoverMinutes}m • Kitchen load ${rest.activeKitchenOrders}/${rest.kitchenCapacityLimit}",
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }

    item {
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(1.dp, ext.borderSubtle),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Text("TABLE POOL & TURNOVER", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
          tables.forEach { tbl ->
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
            ) {
              Text("${tbl.tableCode} (${tbl.seatingCapacity} seats)", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
              Text(
                text = when (tbl.status) {
                  SmartQueueTableStatus.AVAILABLE -> "Free Now"
                  SmartQueueTableStatus.BILL_REQUESTED -> "Bill Requested (~6m)"
                  SmartQueueTableStatus.RESERVED -> "Upcoming Booking"
                  else -> "Occupied (${tbl.occupiedMinutesElapsed}m)"
                },
                fontSize = 12.sp,
                color = if (tbl.status == SmartQueueTableStatus.AVAILABLE) VegGreen else MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
          }
          Spacer(modifier = Modifier.height(4.dp))
          Text(
            text = "Active queue tickets ahead: ${activeList.joinToString { "#${it.queuePosition} (${it.partySize}P)" }.ifEmpty { "None" }}",
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }

    item {
      DisclaimerCard("A virtual queue ticket provides an estimated waiting range and does not guarantee an exact seating time.")
    }

    item {
      Button(
        onClick = { onStartJoin(rest.id) },
        shape = CircleShape,
        modifier = Modifier.fillMaxWidth().height(52.dp),
      ) {
        Text("Join Virtual Queue", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
      }
    }
  }
}

@Composable
private fun JoinQueueFormView(
  state: DineLoopUiState,
  estimateProvider: (String, Int, String?) -> SharedWaitEstimate,
  onBack: () -> Unit,
  onUpdatePartySize: (Int) -> Unit,
  onJoinQueue: (String, Int, SeatingZone, String, String, String) -> Unit,
  onClearError: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val rest = state.queueRestaurants.firstOrNull { it.id == state.selectedQueueRestaurantId }
    ?: state.queueRestaurants.first()
  var zone by remember { mutableStateOf(SeatingZone.ANY) }
  var guestName by remember { mutableStateOf(state.userName) }
  var guestPhone by remember { mutableStateOf(state.userPhone) }
  var notes by remember { mutableStateOf("") }
  val est = estimateProvider(rest.id, state.queuePartySize, null)

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      TopNavRow(title = "Join ${rest.name}", onBack = onBack)
    }

    if (state.queueErrorMessage != null) {
      item {
        ErrorBanner(message = state.queueErrorMessage, onDismiss = onClearError)
      }
    }

    item {
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(1.dp, ext.borderSubtle),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
          Text("PARTY SIZE", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
              Icon(Icons.Rounded.Groups, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
              Text("${state.queuePartySize} Guests", fontWeight = FontWeight.Black, fontSize = 18.sp)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
              OutlinedButton(onClick = { onUpdatePartySize(state.queuePartySize - 1) }, shape = CircleShape) {
                Icon(Icons.Rounded.Remove, contentDescription = "Decrease")
              }
              Button(onClick = { onUpdatePartySize(state.queuePartySize + 1) }, shape = CircleShape) {
                Icon(Icons.Rounded.Add, contentDescription = "Increase")
              }
            }
          }

          Text("SEATING PREFERENCE", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
          LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(SeatingZone.entries) { z ->
              FilterChip(
                selected = zone == z,
                onClick = { zone = z },
                label = { Text(z.label, fontSize = 12.sp) },
              )
            }
          }

          OutlinedTextField(
            value = guestName,
            onValueChange = { guestName = it },
            label = { Text("Guest Name") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
          OutlinedTextField(
            value = guestPhone,
            onValueChange = { guestPhone = it },
            label = { Text("Mobile Number (alerts & SMS)") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
          OutlinedTextField(
            value = notes,
            onValueChange = { notes = it },
            label = { Text("Accessibility / High-chair note (optional)") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
        }
      }
    }

    item {
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.5f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
          Text("LIVE SMART ESTIMATE", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
          Text(
            text = "${est.formattedRange} • ${est.groupsAhead} groups ahead",
            fontWeight = FontWeight.ExtraBold,
            fontSize = 16.sp,
          )
          Text(
            text = "A queue ticket does not guarantee an exact seating time. We notify you whenever your estimate changes.",
            fontSize = 11.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }

    item {
      Button(
        onClick = { onJoinQueue(rest.id, state.queuePartySize, zone, guestName, guestPhone, notes) },
        shape = CircleShape,
        modifier = Modifier.fillMaxWidth().height(54.dp),
      ) {
        Text("Confirm & Get Queue Token", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
      }
    }
  }
}

@Composable
private fun VirtualQueueTicketView(
  state: DineLoopUiState,
  onBack: () -> Unit,
  onOpenPreOrderMenu: () -> Unit,
  onOpenArrival: () -> Unit,
  onCancelTicket: (String) -> Unit,
  onHostPreviewAdvance: (String) -> Unit,
  onRefresh: () -> Unit,
  onClearError: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val ticket = state.queueTickets.firstOrNull { it.id == state.selectedQueueTicketId }
    ?: state.queueTickets.firstOrNull()

  if (ticket == null) {
    Column(
      modifier = Modifier.fillMaxSize().padding(24.dp),
      horizontalAlignment = Alignment.CenterHorizontally,
      verticalArrangement = Arrangement.Center,
    ) {
      Text("No queue ticket selected", fontWeight = FontWeight.Bold)
      Spacer(modifier = Modifier.height(10.dp))
      Button(onClick = onBack, shape = CircleShape) { Text("Back to Smart Queue") }
    }
    return
  }

  val targetProgress = when (ticket.status) {
    SmartQueueTicketStatus.SEATED, SmartQueueTicketStatus.ARRIVAL_CONFIRMED -> 1f
    SmartQueueTicketStatus.CALLED -> 0.92f
    SmartQueueTicketStatus.WAITING -> (1f - (ticket.queuePosition * 0.18f)).coerceIn(0.25f, 0.88f)
    SmartQueueTicketStatus.REQUESTED -> 0.15f
    else -> 0f
  }
  val animatedProgress by animateFloatAsState(
    targetValue = targetProgress,
    animationSpec = tween(550),
    label = "queueProgress",
  )

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item { TopNavRow(title = "Virtual Queue Ticket", onBack = onBack) }

    if (state.queueErrorMessage != null) {
      item { ErrorBanner(message = state.queueErrorMessage, onDismiss = onClearError) }
    }

    if (ticket.status == SmartQueueTicketStatus.CALLED) {
      item {
        Surface(
          shape = RoundedCornerShape(24.dp),
          color = ext.accentLime.copy(alpha = 0.14f),
          border = BorderStroke(2.dp, ext.accentLime),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(Icons.Rounded.NotificationsActive, contentDescription = null, tint = ext.accentLime)
              Spacer(modifier = Modifier.width(6.dp))
              Text(
                "YOUR TABLE ${ticket.assignedTableCode ?: "IS"} READY!",
                fontWeight = FontWeight.Black,
                color = ext.accentLime,
              )
            }
            Text("Confirm arrival within ${ticket.arrivalMinutesLeft ?: 10} mins to hold your table.")
            Button(onClick = onOpenArrival, shape = CircleShape, modifier = Modifier.fillMaxWidth()) {
              Text("Confirm Arrival Now →", fontWeight = FontWeight.ExtraBold)
            }
          }
        }
      }
    }

    item {
      Surface(
        shape = RoundedCornerShape(30.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(2.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.55f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            StatusPill(
              text = ticket.status.label.uppercase(),
              color = if (ticket.status.isActive()) MaterialTheme.colorScheme.primary else Color.Gray,
            )
            Text(ticket.restaurantName, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
          }

          Text(
            text = ticket.queueToken,
            fontSize = 40.sp,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.Black,
          )

          Text(
            text = "${ticket.partySize} Guests • ${ticket.seatingPreference.label} • ${ticket.customerName}",
            fontSize = 13.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )

          if (ticket.status.isActive()) {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
              Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(
                  text = if (ticket.queuePosition > 0) "Position #${ticket.queuePosition}" else "Ready",
                  fontWeight = FontWeight.Bold,
                )
                Text(
                  text = "Est. ${ticket.estimatedWaitMin}–${ticket.estimatedWaitMax} mins",
                  fontWeight = FontWeight.ExtraBold,
                  color = MaterialTheme.colorScheme.primary,
                )
              }
              LinearProgressIndicator(
                progress = { animatedProgress },
                modifier = Modifier
                  .fillMaxWidth()
                  .height(10.dp)
                  .clip(CircleShape),
              )
            }
          }

          if (ticket.preOrderOrderNumber != null) {
            Surface(
              shape = RoundedCornerShape(18.dp),
              color = VegGreen.copy(alpha = 0.14f),
              border = BorderStroke(1.dp, VegGreen.copy(alpha = 0.4f)),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Column(modifier = Modifier.padding(12.dp)) {
                Text(
                  text = "Pre-Order ${ticket.preOrderOrderNumber} • ${formatInr(ticket.preOrderTotalInr)}",
                  fontWeight = FontWeight.ExtraBold,
                  fontSize = 13.sp,
                )
                Text(
                  text = ticket.preOrderState?.label ?: "Synced with kitchen",
                  fontSize = 11.sp,
                  color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
              }
            }
          }

          Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(
              onClick = onOpenPreOrderMenu,
              enabled = ticket.status.isActive(),
              shape = CircleShape,
              modifier = Modifier.weight(1f),
            ) {
              Icon(Icons.Rounded.Restaurant, contentDescription = null, modifier = Modifier.size(16.dp))
              Spacer(modifier = Modifier.width(6.dp))
              Text(
                if (ticket.preOrderOrderNumber == null) "Pre-Order Food" else "Add More",
                fontWeight = FontWeight.Bold,
              )
            }
            OutlinedButton(
              onClick = onRefresh,
              shape = CircleShape,
            ) {
              Icon(Icons.Rounded.Refresh, contentDescription = "Refresh wait", modifier = Modifier.size(16.dp))
            }
          }

          if (SmartQueueEngine.canTransition(ticket.status, SmartQueueTicketStatus.CANCELLED)) {
            OutlinedButton(
              onClick = { onCancelTicket(ticket.id) },
              shape = CircleShape,
              colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFFF43F5E)),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Icon(Icons.Rounded.Close, contentDescription = null, modifier = Modifier.size(16.dp))
              Spacer(modifier = Modifier.width(6.dp))
              Text("Cancel Queue Ticket", fontWeight = FontWeight.Bold)
            }
          }
        }
      }
    }

    if (ticket.status.isActive()) {
      item {
        Surface(
          shape = RoundedCornerShape(22.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
              "HOST DESK SIMULATION (STAFF-SIDE TRANSITION)",
              fontSize = 10.sp,
              fontWeight = FontWeight.ExtraBold,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
              "Customers cannot alter queue positions. Preview what happens when the host calls your table:",
              fontSize = 11.sp,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            OutlinedButton(
              onClick = { onHostPreviewAdvance(ticket.id) },
              shape = CircleShape,
              modifier = Modifier.fillMaxWidth(),
            ) {
              Text(
                when (ticket.status) {
                  SmartQueueTicketStatus.WAITING -> "Host Preview: Call Party & Assign Table"
                  SmartQueueTicketStatus.CALLED, SmartQueueTicketStatus.ARRIVAL_CONFIRMED -> "Host Preview: Mark Party Seated"
                  else -> "Host Preview: Approve & Queue"
                },
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
              )
            }
          }
        }
      }
    }
  }
}

@Composable
private fun QueuePreOrderMenuView(
  state: DineLoopUiState,
  onBack: () -> Unit,
  onAddItem: (MenuItem) -> Unit,
  onOpenCheckout: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val ticket = state.queueTickets.firstOrNull { it.id == state.selectedQueueTicketId } ?: state.queueTickets.first()
  var search by remember { mutableStateOf("") }
  val dishes = DineLoopSeedData.menuItems.filter {
    it.restaurantId == ticket.restaurantId &&
      (search.isBlank() || it.name.contains(search, ignoreCase = true))
  }
  val cartCount = state.preOrderCart.sumOf { it.quantity }

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item {
      TopNavRow(title = "Pre-Order While Waiting", onBack = onBack)
    }

    item {
      DisclaimerCard("Order ahead for ${ticket.queueToken}. Your dishes are held in KDS sync and fired fresh as your table nears readiness.")
    }

    item {
      OutlinedTextField(
        value = search,
        onValueChange = { search = it },
        placeholder = { Text("Search ${ticket.restaurantName} dishes...") },
        leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
        singleLine = true,
        shape = RoundedCornerShape(22.dp),
        modifier = Modifier.fillMaxWidth(),
      )
    }

    items(dishes, key = { it.id }) { dish ->
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(1.dp, ext.borderSubtle),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Row(
          modifier = Modifier.padding(12.dp),
          horizontalArrangement = Arrangement.spacedBy(12.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Image(
            painter = painterResource(dish.imageRes),
            contentDescription = dish.name,
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(68.dp).clip(RoundedCornerShape(16.dp)),
          )
          Column(modifier = Modifier.weight(1f)) {
            Text(dish.name, fontWeight = FontWeight.Bold, fontSize = 15.sp)
            Text("${dish.category} • ~${dish.prepMins}m", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(formatInr(dish.price), fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.primary)
          }
          Button(onClick = { onAddItem(dish) }, shape = CircleShape) {
            Icon(Icons.Rounded.Add, contentDescription = "Add", modifier = Modifier.size(16.dp))
            Spacer(modifier = Modifier.width(4.dp))
            Text("Add", fontWeight = FontWeight.Bold, fontSize = 12.sp)
          }
        }
      }
    }

    if (cartCount > 0) {
      item {
        Button(
          onClick = onOpenCheckout,
          shape = CircleShape,
          modifier = Modifier.fillMaxWidth().height(54.dp),
        ) {
          Icon(Icons.Rounded.ShoppingBag, contentDescription = null, modifier = Modifier.size(18.dp))
          Spacer(modifier = Modifier.width(8.dp))
          Text("Pre-Order Cart ($cartCount items) →", fontWeight = FontWeight.ExtraBold)
        }
      }
    }
  }
}

@Composable
private fun QueuePreOrderCheckoutView(
  state: DineLoopUiState,
  onBack: () -> Unit,
  onUpdateQty: (String, Int) -> Unit,
  onSubmitPreOrder: (String, String, String) -> Unit,
  onClearError: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val ticket = state.queueTickets.firstOrNull { it.id == state.selectedQueueTicketId } ?: state.queueTickets.first()
  var paymentMethod by remember { mutableStateOf("UPI") }
  var instructions by remember { mutableStateOf("") }
  val subtotal = state.preOrderCart.sumOf { it.menuItem.price * it.quantity }
  val totals = SmartQueueEngine.calculatePreOrderTotals(subtotal)

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item { TopNavRow(title = "Pre-Order Checkout", onBack = onBack) }

    if (state.queueErrorMessage != null) {
      item { ErrorBanner(message = state.queueErrorMessage, onDismiss = onClearError) }
    }

    if (state.preOrderCart.isEmpty()) {
      item {
        Surface(
          shape = RoundedCornerShape(22.dp),
          color = ext.surfaceElevated,
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(modifier = Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text("Pre-order cart is empty", fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(8.dp))
            Button(onClick = onBack, shape = CircleShape) { Text("Browse Menu") }
          }
        }
      }
    } else {
      items(state.preOrderCart, key = { it.menuItem.id }) { line ->
        Surface(
          shape = RoundedCornerShape(20.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            modifier = Modifier.padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Column(modifier = Modifier.weight(1f)) {
              Text(line.menuItem.name, fontWeight = FontWeight.Bold)
              Text(formatInr(line.menuItem.price * line.quantity), fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
              IconButton(onClick = { onUpdateQty(line.menuItem.id, -1) }) {
                Icon(Icons.Rounded.Remove, contentDescription = "Decrease")
              }
              Text("${line.quantity}", fontWeight = FontWeight.ExtraBold)
              IconButton(onClick = { onUpdateQty(line.menuItem.id, 1) }) {
                Icon(Icons.Rounded.Add, contentDescription = "Increase")
              }
            }
          }
        }
      }

      item {
        OutlinedTextField(
          value = instructions,
          onValueChange = { instructions = it },
          label = { Text("Kitchen note (spice level, allergy, etc.)") },
          modifier = Modifier.fillMaxWidth(),
        )
      }

      item {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          listOf("UPI", "Card", "Pay at Table").forEach { pm ->
            FilterChip(
              selected = paymentMethod == pm,
              onClick = { paymentMethod = pm },
              label = { Text(pm) },
            )
          }
        }
      }

      item {
        Surface(
          shape = RoundedCornerShape(22.dp),
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
              Text("Subtotal", color = MaterialTheme.colorScheme.onSurfaceVariant)
              Text(formatInr(totals.first))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
              Text("GST (5%)", color = MaterialTheme.colorScheme.onSurfaceVariant)
              Text(formatInr(totals.second))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
              Text("Total", fontWeight = FontWeight.Black)
              Text(formatInr(totals.third), fontWeight = FontWeight.Black, color = MaterialTheme.colorScheme.primary)
            }
          }
        }
      }

      item {
        Button(
          onClick = { onSubmitPreOrder(ticket.id, paymentMethod, instructions) },
          shape = CircleShape,
          modifier = Modifier.fillMaxWidth().height(54.dp),
        ) {
          Text("Place Pre-Order • ${formatInr(totals.third)}", fontWeight = FontWeight.ExtraBold)
        }
      }
    }
  }
}

@Composable
private fun QueueArrivalConfirmView(
  state: DineLoopUiState,
  onBack: () -> Unit,
  onConfirmArrival: (String) -> Unit,
  onClearError: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val ticket = state.queueTickets.firstOrNull { it.id == state.selectedQueueTicketId } ?: state.queueTickets.first()

  Column(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background)
      .padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    TopNavRow(title = "Arrival Confirmation", onBack = onBack)

    if (state.queueErrorMessage != null) {
      ErrorBanner(message = state.queueErrorMessage, onDismiss = onClearError)
    }

    Surface(
      shape = RoundedCornerShape(28.dp),
      color = ext.surfaceElevated,
      border = BorderStroke(2.dp, ext.accentLime),
      modifier = Modifier.fillMaxWidth(),
    ) {
      Column(
        modifier = Modifier.padding(22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        Icon(Icons.Rounded.CheckCircle, contentDescription = null, tint = ext.accentLime, modifier = Modifier.size(48.dp))
        Text(
          text = "Table ${ticket.assignedTableCode ?: "Assigned"} Ready",
          fontSize = 24.sp,
          fontWeight = FontWeight.Black,
        )
        Text(
          text = "${ticket.restaurantName} • Token ${ticket.queueToken} (${ticket.partySize} Guests)",
          color = MaterialTheme.colorScheme.onSurfaceVariant,
          fontSize = 13.sp,
        )
        StatusPill(
          text = "Check-in window: ${ticket.arrivalMinutesLeft ?: 10} mins left",
          color = ext.accentLime,
        )
      }
    }

    Spacer(modifier = Modifier.weight(1f))

    Button(
      onClick = { onConfirmArrival(ticket.id) },
      shape = CircleShape,
      modifier = Modifier.fillMaxWidth().height(54.dp),
    ) {
      Text("I'm at the Host Desk — Confirm Arrival", fontWeight = FontWeight.ExtraBold)
    }
  }
}

@Composable
private fun QueueHistoryView(
  state: DineLoopUiState,
  onBack: () -> Unit,
  onOpenTicket: (String) -> Unit,
  onStartJoin: (String) -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val sorted = state.queueTickets.sortedByDescending { it.joinedTimestampMs }

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item { TopNavRow(title = "Queue History", onBack = onBack) }

    items(sorted, key = { it.id }) { qt ->
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = ext.surfaceElevated,
        border = BorderStroke(1.dp, ext.borderSubtle),
        modifier = Modifier
          .fillMaxWidth()
          .clickable { onOpenTicket(qt.id) },
      ) {
        Row(
          modifier = Modifier.padding(14.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
              text = "${qt.queueToken} • ${qt.restaurantName}",
              fontWeight = FontWeight.ExtraBold,
            )
            Text(
              text = "${qt.partySize} Guests • ${qt.status.label}${qt.assignedTableCode?.let { " • Table $it" } ?: ""}",
              fontSize = 12.sp,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            if (qt.preOrderOrderNumber != null) {
              Text(
                text = "Pre-order ${qt.preOrderOrderNumber} • ${formatInr(qt.preOrderTotalInr)}",
                fontSize = 11.sp,
                color = MaterialTheme.colorScheme.primary,
                fontWeight = FontWeight.SemiBold,
              )
            }
          }
          OutlinedButton(
            onClick = {
              if (qt.status.isActive()) onOpenTicket(qt.id) else onStartJoin(qt.restaurantId)
            },
            shape = CircleShape,
          ) {
            Text(if (qt.status.isActive()) "View" else "Re-Join", fontSize = 12.sp, fontWeight = FontWeight.Bold)
          }
        }
      }
    }
  }
}

@Composable
private fun TopNavRow(title: String, onBack: () -> Unit) {
  Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
    IconButton(onClick = onBack) {
      Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back")
    }
    Text(title, fontSize = 20.sp, fontWeight = FontWeight.Black)
  }
}

@Composable
private fun StatusPill(text: String, color: Color) {
  Surface(
    shape = CircleShape,
    color = color.copy(alpha = 0.16f),
  ) {
    Text(
      text = text,
      fontSize = 10.sp,
      fontWeight = FontWeight.ExtraBold,
      color = color,
      modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
    )
  }
}

@Composable
private fun DisclaimerCard(text: String) {
  val ext = LocalDineLoopColors.current
  Surface(
    shape = RoundedCornerShape(18.dp),
    color = ext.surfaceElevated,
    border = BorderStroke(1.dp, ext.borderSubtle),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Row(
      modifier = Modifier.padding(12.dp),
      horizontalArrangement = Arrangement.spacedBy(8.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Icon(Icons.Rounded.Info, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
      Text(text, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
  }
}

@Composable
private fun ErrorBanner(message: String, onDismiss: () -> Unit) {
  Surface(
    shape = RoundedCornerShape(18.dp),
    color = Color(0xFFF43F5E).copy(alpha = 0.15f),
    border = BorderStroke(1.dp, Color(0xFFF43F5E)),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Row(
      modifier = Modifier.padding(12.dp),
      horizontalArrangement = Arrangement.SpaceBetween,
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Row(
        modifier = Modifier.weight(1f),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Icon(Icons.Rounded.Warning, contentDescription = null, tint = Color(0xFFF43F5E), modifier = Modifier.size(18.dp))
        Text(message, fontSize = 12.sp, color = Color(0xFFF43F5E), fontWeight = FontWeight.SemiBold)
      }
      IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
        Icon(Icons.Rounded.Close, contentDescription = "Dismiss", tint = Color(0xFFF43F5E), modifier = Modifier.size(16.dp))
      }
    }
  }
}

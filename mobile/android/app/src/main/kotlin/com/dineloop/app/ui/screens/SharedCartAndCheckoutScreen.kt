package com.dineloop.app.ui.screens

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.ShoppingBag
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.dineloop.app.data.OrderStatus
import com.dineloop.app.data.OrderingChannel
import com.dineloop.app.data.SplitMode
import com.dineloop.app.data.formatInr
import com.dineloop.app.ui.DineLoopUiState
import com.dineloop.app.ui.theme.LocalDineLoopColors
import com.dineloop.app.ui.theme.VegGreen
import kotlin.math.roundToInt

@Composable
fun SharedCartAndCheckoutScreen(
  state: DineLoopUiState,
  onUpdateQty: (String, Int) -> Unit,
  onApplyCoupon: (String) -> Unit,
  onSetSplitMode: (SplitMode) -> Unit,
  onPlaceOrder: (OrderingChannel, String) -> Unit,
  onAdvanceOrderStatus: () -> Unit,
  onDismissActiveOrder: () -> Unit,
  onBrowseMenu: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  var promoInput by remember { mutableStateOf(state.appliedCouponCode ?: "") }
  var selectedChannel by remember { mutableStateOf(OrderingChannel.DINE_IN) }
  var selectedPayment by remember { mutableStateOf("UPI (GPay / PhonePe)") }

  val pulse = rememberInfiniteTransition(label = "orderPulse")
  val activeScale by pulse.animateFloat(
    initialValue = 0.95f,
    targetValue = 1.18f,
    animationSpec = infiniteRepeatable(tween(750), RepeatMode.Reverse),
    label = "activeStepScale",
  )

  state.activeOrder?.let { order ->
    LazyColumn(
      modifier = Modifier
        .fillMaxSize()
        .background(MaterialTheme.colorScheme.background)
        .animateContentSize(),
      contentPadding = PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
      item {
        Surface(
          shape = RoundedCornerShape(26.dp),
          color = MaterialTheme.colorScheme.surface,
          border = BorderStroke(1.dp, ext.borderSubtle),
        ) {
          Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(
              "LIVE ORDER TRACKING",
              style = MaterialTheme.typography.labelSmall,
              color = MaterialTheme.colorScheme.primary,
              fontWeight = FontWeight.ExtraBold,
            )
            Text(
              "Order ${order.orderNumber}",
              style = MaterialTheme.typography.headlineSmall,
              fontWeight = FontWeight.ExtraBold,
            )
            Text(
              "${order.restaurantName} • ${order.tableCode?.let { "Table $it" } ?: order.channel.label} • ${order.paymentMethod}",
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            HorizontalDivider(color = ext.borderSubtle)

            val steps = OrderStatus.entries
            val currentIdx = steps.indexOf(order.status)
            steps.forEachIndexed { idx, step ->
              val done = idx <= currentIdx
              val isCurrent = idx == currentIdx
              Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                  Icons.Rounded.CheckCircle,
                  contentDescription = null,
                  tint = if (done) MaterialTheme.colorScheme.primary else ext.borderSubtle,
                  modifier = Modifier
                    .size(20.dp)
                    .scale(if (isCurrent && step != OrderStatus.SERVED) activeScale else 1f),
                )
                Spacer(Modifier.width(10.dp))
                Text(
                  step.label,
                  fontWeight = if (isCurrent) FontWeight.ExtraBold else FontWeight.Medium,
                  color = if (done) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                )
              }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
              if (order.status != OrderStatus.SERVED) {
                Button(
                  onClick = onAdvanceOrderStatus,
                  modifier = Modifier.weight(1f),
                  shape = CircleShape,
                ) {
                  Text("Simulate Kitchen Step", fontWeight = FontWeight.Bold)
                }
              }
              OutlinedButton(
                onClick = onDismissActiveOrder,
                shape = CircleShape,
              ) {
                Text("New Order")
              }
            }
          }
        }
      }
    }
    return
  }

  if (state.cart.isEmpty()) {
    Box(
      modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).padding(24.dp),
      contentAlignment = Alignment.Center,
    ) {
      Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Icon(
          Icons.Rounded.ShoppingBag,
          contentDescription = null,
          tint = MaterialTheme.colorScheme.primary,
          modifier = Modifier.size(56.dp),
        )
        Text("Your Shared Cart is Empty", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold)
        Text(
          "Browse menus or tap Table ${state.activeTableCode} to add dishes with friends.",
          style = MaterialTheme.typography.bodySmall,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Button(onClick = onBrowseMenu, shape = CircleShape) {
          Text("Open Digital Menu", fontWeight = FontWeight.Bold)
        }
      }
    }
    return
  }

  val subtotal = state.cart.sumOf { it.unitPrice * it.quantity }
  val cpn = state.appliedCouponCode?.let { code -> state.coupons.firstOrNull { it.code == code && !it.isUsed } }
  val discount = when {
    cpn == null || subtotal < cpn.minBill -> 0
    cpn.discountPct != null -> minOf(cpn.maxDiscount, ((subtotal * cpn.discountPct) / 100.0).roundToInt())
    cpn.flatDiscount != null -> cpn.flatDiscount
    else -> 0
  }
  val taxable = (subtotal - discount).coerceAtLeast(0)
  val gst = (taxable * 0.05).roundToInt()
  val grandTotal = taxable + gst

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background)
      .animateContentSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      Column {
        Text("Your Cart", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
        Text(
          "${state.activeRestaurant.name} • Table ${state.activeTableCode} (${state.participants.size} diners)",
          style = MaterialTheme.typography.bodySmall,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
      }
    }

    items(state.cart, key = { it.id }) { item ->
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth().padding(12.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Image(
            painter = painterResource(item.menuItem.imageRes),
            contentDescription = item.menuItem.name,
            contentScale = ContentScale.Crop,
            modifier = Modifier
              .size(64.dp)
              .clip(RoundedCornerShape(16.dp)),
          )
          Spacer(Modifier.width(12.dp))
          Column(modifier = Modifier.weight(1f)) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
            ) {
              Text(item.menuItem.name, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleSmall)
              Text(formatInr(item.unitPrice * item.quantity), fontWeight = FontWeight.ExtraBold)
            }
            if (item.selectedOptions.isNotEmpty()) {
              Text(
                item.selectedOptions.joinToString(" • "),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
            Spacer(Modifier.height(6.dp))
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Surface(shape = CircleShape, color = ext.surfaceElevated) {
                Text(
                  "Added by ${item.addedByName}",
                  modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                  style = MaterialTheme.typography.labelSmall,
                )
              }
              Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { onUpdateQty(item.id, -1) }, modifier = Modifier.size(28.dp)) {
                  Icon(Icons.Rounded.Remove, contentDescription = null, modifier = Modifier.size(16.dp))
                }
                Text("${item.quantity}", fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 6.dp))
                IconButton(onClick = { onUpdateQty(item.id, 1) }, modifier = Modifier.size(28.dp)) {
                  Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                }
              }
            }
          }
        }
      }
    }

    // Promo Code
    item {
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
              value = promoInput,
              onValueChange = { promoInput = it },
              modifier = Modifier.weight(1f),
              placeholder = { Text("Promo code (WELCOME20)") },
              singleLine = true,
            )
            Button(onClick = { onApplyCoupon(promoInput) }, shape = CircleShape) {
              Text("Apply")
            }
          }
          Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            state.coupons.filter { !it.isUsed }.forEach { coupon ->
              FilterChip(
                selected = state.appliedCouponCode == coupon.code,
                onClick = {
                  promoInput = coupon.code
                  onApplyCoupon(coupon.code)
                },
                label = { Text(coupon.code, fontWeight = FontWeight.Bold) },
              )
            }
          }
        }
      }
    }

    // Split Bill & Channel & Payment
    item {
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Text("Split Billing", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SplitMode.entries.forEach { mode ->
              FilterChip(
                selected = state.splitMode == mode,
                onClick = { onSetSplitMode(mode) },
                label = { Text(mode.label) },
              )
            }
          }

          Text("Channel", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OrderingChannel.entries.forEach { ch ->
              FilterChip(
                selected = selectedChannel == ch,
                onClick = { selectedChannel = ch },
                label = { Text(ch.label) },
              )
            }
          }

          Text("Payment", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
          Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            listOf("UPI (GPay / PhonePe)", "Card", "Pay at Counter").forEach { pm ->
              FilterChip(
                selected = selectedPayment == pm,
                onClick = { selectedPayment = pm },
                label = { Text(pm) },
              )
            }
          }
        }
      }
    }

    // Totals + Checkout CTA
    item {
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Subtotal", color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(formatInr(subtotal), fontWeight = FontWeight.SemiBold)
          }
          if (discount > 0) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
              Text("Coupon (${state.appliedCouponCode})", color = VegGreen)
              Text("-${formatInr(discount)}", color = VegGreen, fontWeight = FontWeight.Bold)
            }
          }
          Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("GST (5%)", color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(formatInr(gst), fontWeight = FontWeight.SemiBold)
          }
          HorizontalDivider(color = ext.borderSubtle)
          Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Total", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold)
            Text(formatInr(grandTotal), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold)
          }
          Spacer(Modifier.height(6.dp))
          Button(
            onClick = { onPlaceOrder(selectedChannel, selectedPayment) },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = CircleShape,
            colors = ButtonDefaults.buttonColors(
              containerColor = MaterialTheme.colorScheme.primary,
              contentColor = MaterialTheme.colorScheme.onPrimary,
            ),
          ) {
            Text("Pay ${formatInr(grandTotal)} & Send to Kitchen", fontWeight = FontWeight.ExtraBold)
          }
        }
      }
    }
  }
}

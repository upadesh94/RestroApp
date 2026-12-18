package com.dineloop.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CardGiftcard
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.dineloop.app.R
import com.dineloop.app.data.Coupon
import com.dineloop.app.data.formatInr
import com.dineloop.app.ui.DineLoopUiState
import com.dineloop.app.ui.theme.LocalDineLoopColors
import com.dineloop.app.ui.theme.VegGreen

@Composable
fun RewardsScreen(state: DineLoopUiState) {
  val ext = LocalDineLoopColors.current
  var selectedQrCoupon by remember { mutableStateOf<Coupon?>(null) }

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      Surface(
        shape = RoundedCornerShape(26.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Text(
            "DINELOOP CLUB • GOLD TIER",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.primary,
            fontWeight = FontWeight.ExtraBold,
          )
          Text(
            "${state.pointsBalance} pts",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.ExtraBold,
          )
          LinearProgressIndicator(
            progress = { (state.pointsBalance / 600f).coerceIn(0f, 1f) },
            modifier = Modifier.fillMaxWidth().height(8.dp).clip(CircleShape),
          )
          Text(
            "Earn 1 pt per ₹20 spent. ${(600 - state.pointsBalance).coerceAtLeast(0)} pts to Platinum.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }

    item {
      Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(Icons.Rounded.CardGiftcard, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
        Spacer(Modifier.width(8.dp))
        Text("Coupon Wallet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold)
      }
    }

    items(state.coupons, key = { it.id }) { coupon ->
      Surface(
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth().padding(16.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
              coupon.code,
              style = MaterialTheme.typography.labelMedium,
              color = MaterialTheme.colorScheme.primary,
              fontWeight = FontWeight.ExtraBold,
            )
            Text(coupon.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            Text(
              "${coupon.restaurantName} • Min ₹${coupon.minBill} • Exp ${coupon.expiresAt}",
              style = MaterialTheme.typography.labelSmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
          Spacer(Modifier.width(10.dp))
          Button(
            onClick = { selectedQrCoupon = coupon },
            enabled = !coupon.isUsed,
            shape = CircleShape,
          ) {
            Icon(Icons.Rounded.QrCode2, contentDescription = null, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(4.dp))
            Text(if (coupon.isUsed) "Used" else "QR")
          }
        }
      }
    }

    item {
      Text("Points Ledger", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold)
    }

    items(state.pointsLedger, key = { it.id }) { tx ->
      Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth().padding(14.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Column {
            Text(tx.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
            Text(
              "${tx.restaurantName} • ${tx.timeAgo}",
              style = MaterialTheme.typography.labelSmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
          Text(
            if (tx.pointsDelta > 0) "+${tx.pointsDelta} pts" else "${tx.pointsDelta} pts",
            fontWeight = FontWeight.ExtraBold,
            color = if (tx.pointsDelta > 0) VegGreen else Color(0xFFF43F5E),
          )
        }
      }
    }
  }

  selectedQrCoupon?.let { cpn ->
    AlertDialog(
      onDismissRequest = { selectedQrCoupon = null },
      title = { Text(cpn.code, fontWeight = FontWeight.ExtraBold) },
      text = {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
          Text(cpn.title, style = MaterialTheme.typography.bodyMedium)
          CouponQrCanvas(value = cpn.code, modifier = Modifier.size(150.dp))
          Text(
            "Present at cashier / POS to redeem.",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      },
      confirmButton = {
        TextButton(onClick = { selectedQrCoupon = null }) {
          Text("Done")
        }
      },
    )
  }
}

@Composable
fun ProfileScreen(
  state: DineLoopUiState,
  onToggleTheme: () -> Unit,
  onOpenOnboarding: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  LazyColumn(
    modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      Surface(
        shape = RoundedCornerShape(26.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Image(
              painter = painterResource(R.drawable.user_avatar),
              contentDescription = state.userName,
              contentScale = ContentScale.Crop,
              modifier = Modifier.size(56.dp).clip(CircleShape),
            )
            Column {
              Text(state.userName, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
              Text(
                "${state.userPhone} • ${if (state.isGuest) "Guest Session" else "Gold Member"}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
          }
          Spacer(Modifier.height(6.dp))
          Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(onClick = onToggleTheme, shape = CircleShape) {
              Icon(
                if (state.isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                contentDescription = null,
                modifier = Modifier.size(16.dp),
              )
              Spacer(Modifier.width(6.dp))
              Text(if (state.isDarkTheme) "Cream Espresso" else "Ember Dark")
            }
            OutlinedButton(onClick = onOpenOnboarding, shape = CircleShape) {
              Text("Sign In / Onboarding")
            }
          }
        }
      }
    }

    item {
      Text(
        "Recent Orders (${state.pastOrders.size})",
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.ExtraBold,
      )
    }

    items(state.pastOrders, key = { it.id }) { ord ->
      Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth().padding(14.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Column {
            Text(ord.orderNumber, fontWeight = FontWeight.ExtraBold)
            Text(
              "${ord.restaurantName} • ${ord.items.size} items • ${ord.status.label}",
              style = MaterialTheme.typography.labelSmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
          Text(formatInr(ord.total), fontWeight = FontWeight.ExtraBold)
        }
      }
    }
  }
}

@Composable
private fun CouponQrCanvas(value: String, modifier: Modifier = Modifier) {
  Box(
    modifier = modifier
      .clip(RoundedCornerShape(16.dp))
      .background(Color.White)
      .padding(12.dp),
  ) {
    Canvas(modifier = Modifier.fillMaxSize()) {
      val grid = 15
      val cell = size.width / grid
      var hash = value.hashCode()
      for (r in 0 until grid) {
        for (c in 0 until grid) {
          val isCorner = (r < 4 && c < 4) || (r < 4 && c >= grid - 4) || (r >= grid - 4 && c < 4)
          hash = hash * 31 + r * 17 + c
          val on = isCorner || (kotlin.math.abs(hash) % 10) < 5
          if (on) {
            drawRect(
              color = Color(0xFF14110F),
              topLeft = Offset(c * cell, r * cell),
              size = Size(cell, cell),
            )
          }
        }
      }
    }
  }
}

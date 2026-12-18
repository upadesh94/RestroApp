package com.dineloop.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Nfc
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dineloop.app.data.DineLoopSeedData
import com.dineloop.app.data.MenuItem
import com.dineloop.app.data.Restaurant
import com.dineloop.app.data.formatInr
import com.dineloop.app.ui.DineLoopUiState
import com.dineloop.app.ui.theme.LocalDineLoopColors
import com.dineloop.app.ui.theme.NonVegRed
import com.dineloop.app.ui.theme.VegGreen

@Composable
fun QrDigitalMenuScreen(
  state: DineLoopUiState,
  onSelectRestaurant: (Restaurant) -> Unit,
  onSelectParticipant: (String) -> Unit,
  onAddParticipant: (String) -> Unit,
  onWaiterAction: (String) -> Unit,
  onToggleVegOnly: () -> Unit,
  onCustomizeItem: (MenuItem) -> Unit,
) {
  val ext = LocalDineLoopColors.current
  var showInvite by remember { mutableStateOf(false) }
  var friendName by remember { mutableStateOf("") }

  val items = DineLoopSeedData.menuItems.filter {
    it.restaurantId == state.activeRestaurant.id && (!state.vegOnly || it.isVeg)
  }

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background)
      .animateContentSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    // Storefront Switcher Pills
    item {
      Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        DineLoopSeedData.restaurants.forEach { rest ->
          val active = rest.id == state.activeRestaurant.id
          FilterChip(
            selected = active,
            onClick = { onSelectRestaurant(rest) },
            leadingIcon = {
              Image(
                painter = painterResource(rest.logoRes),
                contentDescription = rest.name,
                contentScale = ContentScale.Crop,
                modifier = Modifier.size(20.dp).clip(CircleShape),
              )
            },
            label = { Text(rest.name, fontWeight = FontWeight.Bold) },
          )
        }
      }
    }

    // Verified Table QR / NFC Banner with Real Storefront Hero Photo
    item {
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Column {
          Box(
            modifier = Modifier
              .fillMaxWidth()
              .height(126.dp),
          ) {
            Image(
              painter = painterResource(state.activeRestaurant.imageRes),
              contentDescription = state.activeRestaurant.name,
              contentScale = ContentScale.Crop,
              modifier = Modifier.fillMaxSize(),
            )
            Box(
              modifier = Modifier
                .fillMaxSize()
                .background(
                  Brush.verticalGradient(
                    listOf(Color.Black.copy(alpha = 0.25f), Color.Black.copy(alpha = 0.8f))
                  )
                )
            )
            Row(
              modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .padding(14.dp),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Column {
                Row(verticalAlignment = Alignment.CenterVertically) {
                  Icon(
                    Icons.Rounded.Nfc,
                    contentDescription = null,
                    tint = Color(0xFFC6FF42),
                    modifier = Modifier.size(16.dp),
                  )
                  Spacer(Modifier.width(6.dp))
                  Text(
                    "Table ${state.activeTableCode} • ${state.activeRestaurant.name}",
                    style = MaterialTheme.typography.titleMedium,
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold,
                  )
                }
                Text(
                  "Opaque Token: ${state.activeTableToken} • ${state.activeRestaurant.area}",
                  style = MaterialTheme.typography.labelSmall,
                  color = Color.White.copy(alpha = 0.82f),
                )
              }
              Icon(
                Icons.Rounded.VerifiedUser,
                contentDescription = "Verified Token",
                tint = VegGreen,
                modifier = Modifier.size(20.dp),
              )
            }
          }

          Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                  Icons.Rounded.Group,
                  contentDescription = null,
                  tint = MaterialTheme.colorScheme.primary,
                  modifier = Modifier.size(16.dp),
                )
                Spacer(Modifier.width(6.dp))
                Text("Ordering as:", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
              }
              Text(
                "+ Add Diner",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.primary,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.clickable { showInvite = !showInvite },
              )
            }

            Row(
              modifier = Modifier.horizontalScroll(rememberScrollState()),
              horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
              state.participants.forEach { p ->
                val selected = p.id == state.activeParticipantId
                Surface(
                  onClick = { onSelectParticipant(p.id) },
                  shape = CircleShape,
                  color = if (selected) MaterialTheme.colorScheme.primary else ext.surfaceElevated,
                ) {
                  Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                  ) {
                    Box(
                      modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(p.dotColor)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                      p.name,
                      style = MaterialTheme.typography.labelMedium,
                      fontWeight = FontWeight.SemiBold,
                      color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
                    )
                  }
                }
              }
            }

            AnimatedVisibility(
              visible = showInvite,
              enter = fadeIn() + expandVertically(),
              exit = fadeOut() + shrinkVertically(),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
              ) {
                OutlinedTextField(
                  value = friendName,
                  onValueChange = { friendName = it },
                  modifier = Modifier.weight(1f),
                  placeholder = { Text("Friend's name") },
                  singleLine = true,
                )
                Button(onClick = {
                  onAddParticipant(friendName)
                  friendName = ""
                  showInvite = false
                }) {
                  Text("Join")
                }
              }
            }
          }
        }
      }
    }

    // Waiter Assistance Strip
    item {
      Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        listOf("Call Waiter", "Water", "Cutlery", "Request Bill").forEach { req ->
          Surface(
            onClick = { onWaiterAction(req) },
            shape = CircleShape,
            color = ext.surfaceElevated,
            border = BorderStroke(1.dp, ext.borderSubtle),
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Icon(
                Icons.Rounded.NotificationsActive,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(14.dp),
              )
              Spacer(Modifier.width(5.dp))
              Text(req, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
            }
          }
        }
      }
    }

    // Menu Header + Veg Filter
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text(
          "Digital Menu (${items.size})",
          style = MaterialTheme.typography.titleMedium,
          fontWeight = FontWeight.ExtraBold,
        )
        FilterChip(
          selected = state.vegOnly,
          onClick = onToggleVegOnly,
          label = { Text("Pure Veg") },
        )
      }
    }

    // Menu Items with Real Photography
    items(items, key = { it.id }) { item ->
      Surface(
        onClick = { onCustomizeItem(item) },
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth().padding(12.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Image(
            painter = painterResource(item.imageRes),
            contentDescription = item.name,
            contentScale = ContentScale.Crop,
            modifier = Modifier
              .size(86.dp)
              .clip(RoundedCornerShape(18.dp)),
          )
          Spacer(Modifier.width(12.dp))
          Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
              Box(
                modifier = Modifier
                  .size(14.dp)
                  .background(Color.White, RoundedCornerShape(3.dp))
                  .border(1.5.dp, if (item.isVeg) VegGreen else NonVegRed, RoundedCornerShape(3.dp)),
                contentAlignment = Alignment.Center,
              ) {
                Box(
                  modifier = Modifier
                    .size(6.dp)
                    .clip(CircleShape)
                    .background(if (item.isVeg) VegGreen else NonVegRed)
                )
              }
              if (item.isSpicy) {
                Text(
                  "SPICY",
                  style = MaterialTheme.typography.labelSmall,
                  color = Color(0xFFFF6B4A),
                  fontWeight = FontWeight.ExtraBold,
                )
              }
              if (item.isBestseller) {
                Text(
                  "BESTSELLER",
                  style = MaterialTheme.typography.labelSmall,
                  color = MaterialTheme.colorScheme.primary,
                  fontWeight = FontWeight.ExtraBold,
                )
              }
            }
            Spacer(Modifier.height(2.dp))
            Text(item.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(
              item.description,
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              maxLines = 2,
            )
            Spacer(Modifier.height(6.dp))
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Text(
                "${formatInr(item.price)} • ${item.prepMins}m",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
              )
              Surface(
                shape = CircleShape,
                color = MaterialTheme.colorScheme.primary,
              ) {
                Row(
                  modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                  verticalAlignment = Alignment.CenterVertically,
                ) {
                  Icon(
                    Icons.Rounded.Add,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.size(14.dp),
                  )
                  Spacer(Modifier.width(3.dp))
                  Text(
                    if (item.modifierGroups.isNotEmpty()) "Customize" else "Add",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onPrimary,
                  )
                }
              }
            }
          }
        }
      }
    }
  }
}

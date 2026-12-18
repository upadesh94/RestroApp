package com.dineloop.app.ui.screens

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.QrCodeScanner
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dineloop.app.R
import com.dineloop.app.data.DineLoopSeedData
import com.dineloop.app.data.MenuItem
import com.dineloop.app.data.Restaurant
import com.dineloop.app.data.formatInr
import com.dineloop.app.ui.DineLoopUiState
import com.dineloop.app.ui.theme.LocalDineLoopColors
import com.dineloop.app.ui.theme.NonVegRed
import com.dineloop.app.ui.theme.VegGreen

@Composable
fun DiscoveryHomeScreen(
  state: DineLoopUiState,
  onToggleTheme: () -> Unit,
  onCategorySelect: (String) -> Unit,
  onSearchChange: (String) -> Unit,
  onToggleVegOnly: () -> Unit,
  onToggleFavorite: (String) -> Unit,
  onCustomizeItem: (MenuItem) -> Unit,
  onOpenRestaurant: (Restaurant, Boolean) -> Unit,
  onOpenOnboarding: () -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val pulseTransition = rememberInfiniteTransition(label = "liveTablePulse")
  val pulseScale by pulseTransition.animateFloat(
    initialValue = 0.85f,
    targetValue = 1.25f,
    animationSpec = infiniteRepeatable(tween(900), RepeatMode.Reverse),
    label = "pulseScale",
  )

  val filteredDishes = DineLoopSeedData.menuItems.filter { item ->
    val matchesCat = state.selectedCategory == "All" || item.category == state.selectedCategory
    val matchesVeg = !state.vegOnly || item.isVeg
    val matchesQuery = state.searchQuery.isBlank() ||
      item.name.contains(state.searchQuery, ignoreCase = true) ||
      item.category.contains(state.searchQuery, ignoreCase = true)
    matchesCat && matchesVeg && matchesQuery
  }

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background)
      .animateContentSize(),
    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
    verticalArrangement = Arrangement.spacedBy(18.dp),
  ) {
    // Top Header
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Image(
            painter = painterResource(R.drawable.dineloop_logo),
            contentDescription = "DineLoop Logo",
            contentScale = ContentScale.Crop,
            modifier = Modifier
              .size(40.dp)
              .clip(RoundedCornerShape(12.dp))
              .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.5f), RoundedCornerShape(12.dp)),
          )
          Spacer(Modifier.width(10.dp))
          Column {
            Text(
              "DineLoop",
              style = MaterialTheme.typography.titleMedium,
              fontWeight = FontWeight.ExtraBold,
            )
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                Icons.Rounded.LocationOn,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(13.dp),
              )
              Spacer(Modifier.width(3.dp))
              Text(
                state.selectedArea,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
          }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          Surface(
            onClick = { onOpenRestaurant(state.activeRestaurant, false) },
            shape = CircleShape,
            color = ext.surfaceElevated,
            border = BorderStroke(1.dp, ext.borderSubtle),
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Box(
                modifier = Modifier
                  .size(7.dp)
                  .scale(pulseScale)
                  .clip(CircleShape)
                  .background(VegGreen),
              )
              Spacer(Modifier.width(6.dp))
              Icon(
                Icons.Rounded.QrCodeScanner,
                contentDescription = "Scan QR",
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(15.dp),
              )
              Spacer(Modifier.width(4.dp))
              Text(
                state.activeTableCode,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
              )
            }
          }

          Surface(
            onClick = onToggleTheme,
            shape = CircleShape,
            color = ext.surfaceElevated,
            border = BorderStroke(1.dp, ext.borderSubtle),
          ) {
            Icon(
              imageVector = if (state.isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
              contentDescription = "Toggle Theme",
              tint = MaterialTheme.colorScheme.primary,
              modifier = Modifier.padding(8.dp).size(18.dp),
            )
          }

          Image(
            painter = painterResource(R.drawable.user_avatar),
            contentDescription = "Profile",
            contentScale = ContentScale.Crop,
            modifier = Modifier
              .size(36.dp)
              .clip(CircleShape)
              .border(1.5.dp, MaterialTheme.colorScheme.primary, CircleShape)
              .clickable(onClick = onOpenOnboarding),
          )
        }
      }
    }

    // Hero Greeting
    item {
      Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(
          text = if (state.isDarkTheme) "Hi, ${state.userName.substringBefore(" ")}" else "Good morning, ${state.userName.substringBefore(" ")}",
          style = MaterialTheme.typography.bodySmall,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
          text = buildAnnotatedString {
            append(if (state.isDarkTheme) "Good Food\nGood " else "What would you\nlike ")
            withStyle(SpanStyle(color = MaterialTheme.colorScheme.primary)) {
              append(if (state.isDarkTheme) "Mood!" else "today?")
            }
          },
          style = MaterialTheme.typography.headlineMedium,
          fontWeight = FontWeight.ExtraBold,
          lineHeight = 34.sp,
        )
      }
    }

    // Search + Veg Filter
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        OutlinedTextField(
          value = state.searchQuery,
          onValueChange = onSearchChange,
          modifier = Modifier.weight(1f),
          placeholder = { Text("Search burgers, coffee, cafes...", fontSize = 13.sp) },
          leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
          singleLine = true,
          shape = RoundedCornerShape(18.dp),
          colors = OutlinedTextFieldDefaults.colors(
            focusedContainerColor = MaterialTheme.colorScheme.surface,
            unfocusedContainerColor = MaterialTheme.colorScheme.surface,
            unfocusedBorderColor = ext.borderSubtle,
          ),
        )
        FilterChip(
          selected = state.vegOnly,
          onClick = onToggleVegOnly,
          label = { Text("Veg", fontWeight = FontWeight.Bold) },
        )
      }
    }

    // Categories Row with Real Studio Photography & spring scale
    item {
      Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        DineLoopSeedData.categories.forEach { cat ->
          val active = state.selectedCategory == cat.id
          val chipScale by animateFloatAsState(
            targetValue = if (active) 1.05f else 1f,
            animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
            label = "catScale",
          )
          Surface(
            onClick = { onCategorySelect(cat.id) },
            modifier = Modifier.scale(chipScale),
            shape = RoundedCornerShape(18.dp),
            color = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
            border = if (active) null else BorderStroke(1.dp, ext.borderSubtle),
          ) {
            Column(
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
              horizontalAlignment = Alignment.CenterHorizontally,
            ) {
              Image(
                painter = painterResource(cat.imageRes),
                contentDescription = cat.id,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                  .size(40.dp)
                  .clip(CircleShape)
                  .border(1.dp, if (active) MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.4f) else ext.borderSubtle, CircleShape),
              )
              Spacer(Modifier.height(6.dp))
              Text(
                cat.id,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = if (active) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
              )
            }
          }
        }
      }
    }

    // Limited Time Offer Hero Banner with Real Combo Photo
    item {
      val featured = DineLoopSeedData.menuItems.first()
      Surface(
        shape = RoundedCornerShape(26.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Box(
          modifier = Modifier
            .fillMaxWidth()
            .height(176.dp),
        ) {
          Image(
            painter = painterResource(R.drawable.food_spicy_combo),
            contentDescription = "Spicy Burger Combo",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
          )
          Box(
            modifier = Modifier
              .fillMaxSize()
              .background(
                Brush.horizontalGradient(
                  listOf(
                    Color(0xE60E0C0B),
                    Color(0xB30E0C0B),
                    Color(0x330E0C0B),
                  )
                )
              )
          )
          Column(
            modifier = Modifier
              .fillMaxSize()
              .padding(18.dp),
            verticalArrangement = Arrangement.SpaceBetween,
          ) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
              Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(
                  Icons.Rounded.LocalFireDepartment,
                  contentDescription = null,
                  tint = Color(0xFFF58220),
                  modifier = Modifier.size(14.dp),
                )
                Text(
                  "LIMITED TIME OFFER • BURGER20",
                  style = MaterialTheme.typography.labelSmall,
                  color = Color(0xFFF58220),
                  fontWeight = FontWeight.ExtraBold,
                )
              }
              Text(
                "Spicy Burger Combo",
                style = MaterialTheme.typography.titleLarge,
                color = Color.White,
                fontWeight = FontWeight.ExtraBold,
              )
              Text(
                "20% OFF • Ember & Bun",
                style = MaterialTheme.typography.bodySmall,
                color = Color.White.copy(alpha = 0.85f),
              )
            }

            Button(
              onClick = { onCustomizeItem(featured) },
              shape = CircleShape,
              colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
              ),
            ) {
              Text("Order Now • ${formatInr(featured.price)}", fontWeight = FontWeight.Bold)
            }
          }
        }
      }
    }

    // Popular Now Horizontal Cards
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text(
          "Popular Now",
          style = MaterialTheme.typography.titleMedium,
          fontWeight = FontWeight.ExtraBold,
        )
        Text(
          "Onboarding →",
          style = MaterialTheme.typography.labelMedium,
          color = MaterialTheme.colorScheme.primary,
          fontWeight = FontWeight.Bold,
          modifier = Modifier.clickable(onClick = onOpenOnboarding),
        )
      }
    }

    item {
      LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        items(filteredDishes, key = { it.id }) { dish ->
          val isFav = dish.id in state.favorites
          val heartScale by animateFloatAsState(
            targetValue = if (isFav) 1.18f else 1f,
            animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
            label = "heartScale",
          )

          Surface(
            onClick = { onCustomizeItem(dish) },
            modifier = Modifier.width(182.dp),
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, ext.borderSubtle),
          ) {
            Column(modifier = Modifier.padding(10.dp)) {
              Box(
                modifier = Modifier
                  .fillMaxWidth()
                  .height(124.dp)
                  .clip(RoundedCornerShape(18.dp)),
              ) {
                Image(
                  painter = painterResource(dish.imageRes),
                  contentDescription = dish.name,
                  contentScale = ContentScale.Crop,
                  modifier = Modifier.fillMaxSize(),
                )
                Box(
                  modifier = Modifier
                    .fillMaxSize()
                    .background(
                      Brush.verticalGradient(
                        listOf(Color.Black.copy(alpha = 0.25f), Color.Transparent, Color.Black.copy(alpha = 0.35f))
                      )
                    )
                )
                Box(
                  modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(8.dp)
                    .size(16.dp)
                    .background(Color.White, RoundedCornerShape(4.dp))
                    .border(1.5.dp, if (dish.isVeg) VegGreen else NonVegRed, RoundedCornerShape(4.dp)),
                  contentAlignment = Alignment.Center,
                ) {
                  Box(
                    modifier = Modifier
                      .size(7.dp)
                      .clip(CircleShape)
                      .background(if (dish.isVeg) VegGreen else NonVegRed)
                  )
                }
                IconButton(
                  onClick = { onToggleFavorite(dish.id) },
                  modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(4.dp)
                    .size(30.dp)
                    .clip(CircleShape)
                    .background(Color.Black.copy(alpha = 0.45f))
                    .scale(heartScale),
                ) {
                  Icon(
                    if (isFav) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                    contentDescription = "Favorite",
                    tint = if (isFav) ext.accentCoral else Color.White,
                    modifier = Modifier.size(16.dp),
                  )
                }
              }

              Spacer(Modifier.height(10.dp))
              Text(
                dish.name,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
              Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                  "${dish.prepMins} mins • ",
                  style = MaterialTheme.typography.labelSmall,
                  color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Icon(
                  Icons.Rounded.Star,
                  contentDescription = null,
                  tint = Color(0xFFFBBF24),
                  modifier = Modifier.size(12.dp),
                )
                Text(
                  " ${dish.rating}",
                  style = MaterialTheme.typography.labelSmall,
                  color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
              }
              Spacer(Modifier.height(10.dp))
              Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
              ) {
                Text(
                  formatInr(dish.price),
                  style = MaterialTheme.typography.titleMedium,
                  fontWeight = FontWeight.ExtraBold,
                )
                Box(
                  modifier = Modifier
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primary)
                    .clickable { onCustomizeItem(dish) },
                  contentAlignment = Alignment.Center,
                ) {
                  Icon(
                    Icons.Rounded.Add,
                    contentDescription = "Add",
                    tint = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.size(18.dp),
                  )
                }
              }
            }
          }
        }
      }
    }

    // Trending Restaurants with Real Cover Photos
    item {
      Text(
        "Trending Cafes & Grills",
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.ExtraBold,
      )
    }

    items(DineLoopSeedData.restaurants, key = { it.id }) { rest ->
      Surface(
        onClick = { onOpenRestaurant(rest, true) },
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, ext.borderSubtle),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth().padding(12.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Box(modifier = Modifier.size(72.dp)) {
            Image(
              painter = painterResource(rest.imageRes),
              contentDescription = rest.name,
              contentScale = ContentScale.Crop,
              modifier = Modifier
                .fillMaxSize()
                .clip(RoundedCornerShape(18.dp)),
            )
            Image(
              painter = painterResource(rest.logoRes),
              contentDescription = "${rest.name} logo",
              contentScale = ContentScale.Crop,
              modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(4.dp)
                .size(26.dp)
                .clip(CircleShape)
                .border(1.5.dp, Color.White, CircleShape),
            )
          }
          Spacer(Modifier.width(12.dp))
          Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Text(
                rest.name,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.ExtraBold,
              )
              Spacer(Modifier.width(8.dp))
              rest.promoBadge?.let { badge ->
                Surface(
                  shape = CircleShape,
                  color = MaterialTheme.colorScheme.primary.copy(alpha = 0.16f),
                ) {
                  Text(
                    badge,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Bold,
                  )
                }
              }
            }
            Text(
              rest.tagline,
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              maxLines = 1,
              overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                Icons.Rounded.Star,
                contentDescription = null,
                tint = Color(0xFFFBBF24),
                modifier = Modifier.size(14.dp),
              )
              Text(
                " ${rest.rating} • ${rest.area} • ${rest.distanceKm} km",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
          }
        }
      }
    }
  }
}

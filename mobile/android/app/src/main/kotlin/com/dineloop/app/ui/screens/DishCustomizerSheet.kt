package com.dineloop.app.ui.screens

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateIntAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.dineloop.app.data.MenuItem
import com.dineloop.app.data.ModifierUiType
import com.dineloop.app.data.formatInr
import com.dineloop.app.ui.theme.LocalDineLoopColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DishCustomizerSheet(
  item: MenuItem,
  onDismiss: () -> Unit,
  onAddToCart: (unitPrice: Int, quantity: Int, options: List<String>, note: String) -> Unit,
) {
  val ext = LocalDineLoopColors.current
  val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

  val selectedPills = remember(item.id) {
    mutableStateMapOf<String, String>().apply {
      item.modifierGroups.filter { it.type == ModifierUiType.PILLS }.forEach { grp ->
        val def = grp.options.firstOrNull { it.isDefault } ?: grp.options.firstOrNull()
        if (def != null) put(grp.id, def.id)
      }
    }
  }

  val selectedToggles = remember(item.id) {
    mutableStateMapOf<String, Set<String>>().apply {
      item.modifierGroups.filter { it.type == ModifierUiType.TOGGLES }.forEach { grp ->
        put(grp.id, grp.options.filter { it.isDefault }.map { it.id }.toSet())
      }
    }
  }

  var quantity by remember(item.id) { mutableIntStateOf(1) }
  var specialNote by remember(item.id) { mutableStateOf("") }

  var delta = 0
  val summary = mutableListOf<String>()
  item.modifierGroups.forEach { grp ->
    if (grp.type == ModifierUiType.PILLS) {
      val chosen = grp.options.firstOrNull { it.id == selectedPills[grp.id] }
      if (chosen != null) {
        delta += chosen.priceDelta
        summary += if (chosen.sublabel != null) "${chosen.label} (${chosen.sublabel})" else chosen.label
      }
    } else {
      val chosenSet = selectedToggles[grp.id].orEmpty()
      grp.options.filter { it.id in chosenSet }.forEach { opt ->
        delta += opt.priceDelta
        summary += opt.label
      }
    }
  }

  val unitPrice = (item.price + delta).coerceAtLeast(0)
  val totalPrice = unitPrice * quantity
  val animatedTotal by animateIntAsState(targetValue = totalPrice, label = "totalPrice")

  ModalBottomSheet(
    onDismissRequest = onDismiss,
    sheetState = sheetState,
    containerColor = MaterialTheme.colorScheme.surface,
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .verticalScroll(rememberScrollState())
        .padding(horizontal = 20.dp)
        .padding(bottom = 24.dp),
      verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
      // Full-Width Food Hero Photo
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .height(190.dp)
          .clip(RoundedCornerShape(24.dp)),
      ) {
        Image(
          painter = painterResource(item.imageRes),
          contentDescription = item.name,
          contentScale = ContentScale.Crop,
          modifier = Modifier.fillMaxSize(),
        )
        Box(
          modifier = Modifier
            .fillMaxSize()
            .background(
              Brush.verticalGradient(
                listOf(Color.Transparent, Color.Black.copy(alpha = 0.72f))
              )
            )
        )
        Row(
          modifier = Modifier
            .align(Alignment.BottomStart)
            .fillMaxWidth()
            .padding(14.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.Bottom,
        ) {
          Column(modifier = Modifier.weight(1f)) {
            if (item.isSpicy) {
              Text(
                "SPICY",
                style = MaterialTheme.typography.labelSmall,
                color = Color(0xFFFF6B4A),
                fontWeight = FontWeight.ExtraBold,
              )
            }
            Text(
              item.name,
              style = MaterialTheme.typography.titleLarge,
              color = Color.White,
              fontWeight = FontWeight.ExtraBold,
            )
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
              Icon(
                Icons.Rounded.Star,
                contentDescription = null,
                tint = Color(0xFFFBBF24),
                modifier = Modifier.size(13.dp),
              )
              Text(
                "${item.rating} (${item.ratingCount}) • ~${item.prepMins} mins",
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.85f),
              )
            }
          }
          Text(
            formatInr(unitPrice),
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.ExtraBold,
            color = Color(0xFFF58220),
          )
        }
      }

      Text(
        item.description,
        style = MaterialTheme.typography.bodyMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )

      // Modifier Groups
      item.modifierGroups.forEach { grp ->
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Text(grp.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
          if (grp.type == ModifierUiType.PILLS) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
              grp.options.forEach { opt ->
                val selected = selectedPills[grp.id] == opt.id
                val scale by animateFloatAsState(
                  targetValue = if (selected) 1.03f else 1f,
                  animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
                  label = "pillScale",
                )
                Surface(
                  onClick = { selectedPills[grp.id] = opt.id },
                  modifier = Modifier.weight(1f).scale(scale),
                  shape = RoundedCornerShape(16.dp),
                  color = if (selected) MaterialTheme.colorScheme.primary else ext.surfaceElevated,
                  border = if (selected) null else BorderStroke(1.dp, ext.borderSubtle),
                ) {
                  Column(
                    modifier = Modifier.padding(vertical = 10.dp, horizontal = 6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                  ) {
                    Text(
                      opt.label,
                      style = MaterialTheme.typography.labelMedium,
                      fontWeight = FontWeight.Bold,
                      color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
                    )
                    opt.sublabel?.let { sub ->
                      Text(
                        sub,
                        style = MaterialTheme.typography.labelSmall,
                        color = if (selected) MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.85f) else MaterialTheme.colorScheme.onSurfaceVariant,
                      )
                    }
                    if (opt.priceDelta != 0) {
                      Text(
                        if (opt.priceDelta > 0) "+₹${opt.priceDelta}" else "-₹${-opt.priceDelta}",
                        style = MaterialTheme.typography.labelSmall,
                        color = if (selected) MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.85f) else MaterialTheme.colorScheme.onSurfaceVariant,
                      )
                    }
                  }
                }
              }
            }
          } else {
            grp.options.forEach { opt ->
              val currentSet = selectedToggles[grp.id].orEmpty()
              val checked = opt.id in currentSet
              Surface(
                onClick = {
                  selectedToggles[grp.id] = if (checked) currentSet - opt.id else currentSet + opt.id
                },
                shape = RoundedCornerShape(16.dp),
                color = ext.surfaceElevated,
                border = BorderStroke(1.dp, ext.borderSubtle),
              ) {
                Row(
                  modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                  horizontalArrangement = Arrangement.SpaceBetween,
                  verticalAlignment = Alignment.CenterVertically,
                ) {
                  Column {
                    Text(opt.label, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
                    Text(
                      if (opt.priceDelta > 0) "+${formatInr(opt.priceDelta)}" else "Included",
                      style = MaterialTheme.typography.labelSmall,
                      color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                  }
                  Switch(
                    checked = checked,
                    onCheckedChange = {
                      selectedToggles[grp.id] = if (it) currentSet + opt.id else currentSet - opt.id
                    },
                  )
                }
              }
            }
          }
        }
      }

      OutlinedTextField(
        value = specialNote,
        onValueChange = { specialNote = it },
        modifier = Modifier.fillMaxWidth(),
        placeholder = { Text("Special prep instructions (e.g., less ice)") },
        singleLine = true,
        shape = RoundedCornerShape(16.dp),
      )

      // Bottom Qty + Animated Total CTA
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
      ) {
        Surface(
          shape = CircleShape,
          color = ext.surfaceElevated,
          border = BorderStroke(1.dp, ext.borderSubtle),
        ) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = { if (quantity > 1) quantity-- }) {
              Icon(Icons.Rounded.Remove, contentDescription = "Decrease")
            }
            Text("$quantity", fontWeight = FontWeight.ExtraBold)
            IconButton(onClick = { quantity++ }) {
              Icon(Icons.Rounded.Add, contentDescription = "Increase")
            }
          }
        }

        Button(
          onClick = { onAddToCart(unitPrice, quantity, summary, specialNote.trim()) },
          modifier = Modifier.weight(1f).height(52.dp),
          shape = CircleShape,
          colors = ButtonDefaults.buttonColors(
            containerColor = MaterialTheme.colorScheme.primary,
            contentColor = MaterialTheme.colorScheme.onPrimary,
          ),
        ) {
          Text(
            "Add to Cart • ${formatInr(animatedTotal)}",
            fontWeight = FontWeight.ExtraBold,
          )
        }
      }
    }
  }
}

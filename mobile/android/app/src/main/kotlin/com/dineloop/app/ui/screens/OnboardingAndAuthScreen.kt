package com.dineloop.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.dineloop.app.R
import com.dineloop.app.ui.theme.LocalDineLoopColors

@Composable
fun OnboardingAndAuthScreen(
  isDarkTheme: Boolean,
  onToggleTheme: () -> Unit,
  onCompleteAuth: (name: String, phone: String, guest: Boolean) -> Unit,
) {
  val ext = LocalDineLoopColors.current
  var name by remember { mutableStateOf("Alex Sharma") }
  var phone by remember { mutableStateOf("+91 98765 43210") }
  var otpStep by remember { mutableStateOf(false) }
  var otp by remember { mutableStateOf("1234") }

  Column(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background)
      .safeDrawingPadding()
      .padding(24.dp),
    verticalArrangement = Arrangement.SpaceBetween,
  ) {
    Row(
      modifier = Modifier.fillMaxWidth(),
      horizontalArrangement = Arrangement.SpaceBetween,
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Image(
          painter = painterResource(R.drawable.dineloop_logo),
          contentDescription = "DineLoop",
          contentScale = ContentScale.Crop,
          modifier = Modifier.size(28.dp).clip(RoundedCornerShape(8.dp)),
        )
        Text(
          "DINELOOP • YOUR TABLE. YOUR WAY.",
          style = MaterialTheme.typography.labelSmall,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
          fontWeight = FontWeight.Bold,
        )
      }
      Surface(
        onClick = onToggleTheme,
        shape = CircleShape,
        color = ext.surfaceElevated,
      ) {
        Icon(
          if (isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
          contentDescription = "Theme",
          tint = MaterialTheme.colorScheme.primary,
          modifier = Modifier.padding(8.dp).size(18.dp),
        )
      }
    }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .height(210.dp)
          .clip(RoundedCornerShape(30.dp)),
      ) {
        Image(
          painter = painterResource(if (isDarkTheme) R.drawable.rest_ember else R.drawable.food_iced_latte),
          contentDescription = "DineLoop Showcase",
          contentScale = ContentScale.Crop,
          modifier = Modifier.fillMaxSize(),
        )
        Box(
          modifier = Modifier
            .fillMaxSize()
            .background(
              Brush.verticalGradient(
                listOf(Color.Transparent, Color.Black.copy(alpha = 0.55f))
              )
            )
        )
      }

      Text(
        "Great food brings people together.",
        style = MaterialTheme.typography.headlineMedium,
        fontWeight = FontWeight.ExtraBold,
      )
      Text(
        "Scan table QR codes, share live carts with friends, and earn rewards across every DineLoop cafe.",
        style = MaterialTheme.typography.bodyMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )

      AnimatedContent(
        targetState = otpStep,
        transitionSpec = {
          (fadeIn() + slideInHorizontally { it / 4 }) togetherWith (fadeOut() + slideOutHorizontally { -it / 4 })
        },
        label = "otpTransition",
      ) { isOtp ->
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
          if (!isOtp) {
            OutlinedTextField(
              value = name,
              onValueChange = { name = it },
              modifier = Modifier.fillMaxWidth(),
              label = { Text("Your Name") },
              singleLine = true,
              shape = RoundedCornerShape(16.dp),
            )
            OutlinedTextField(
              value = phone,
              onValueChange = { phone = it },
              modifier = Modifier.fillMaxWidth(),
              label = { Text("Mobile Number") },
              singleLine = true,
              shape = RoundedCornerShape(16.dp),
            )
            Button(
              onClick = { otpStep = true },
              modifier = Modifier.fillMaxWidth().height(52.dp),
              shape = CircleShape,
            ) {
              Text("Send OTP", fontWeight = FontWeight.ExtraBold)
            }
          } else {
            OutlinedTextField(
              value = otp,
              onValueChange = { otp = it },
              modifier = Modifier.fillMaxWidth(),
              label = { Text("4-Digit OTP (Demo: 1234)") },
              singleLine = true,
              shape = RoundedCornerShape(16.dp),
            )
            Button(
              onClick = { onCompleteAuth(name, phone, false) },
              modifier = Modifier.fillMaxWidth().height(52.dp),
              shape = CircleShape,
            ) {
              Text("Verify & Get Started", fontWeight = FontWeight.ExtraBold)
            }
            TextButton(onClick = { otpStep = false }, modifier = Modifier.align(Alignment.CenterHorizontally)) {
              Text("Change Mobile Number")
            }
          }
        }
      }
    }

    OutlinedButton(
      onClick = { onCompleteAuth(name, phone, true) },
      modifier = Modifier.fillMaxWidth().height(48.dp),
      shape = CircleShape,
    ) {
      Text("Continue as Guest", fontWeight = FontWeight.Bold)
    }
  }
}

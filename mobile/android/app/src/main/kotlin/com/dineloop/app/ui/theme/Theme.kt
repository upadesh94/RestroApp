package com.dineloop.app.ui.theme

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

data class DineLoopExtendedColors(
  val surfaceElevated: Color,
  val borderSubtle: Color,
  val textMuted: Color,
  val accentLime: Color,
  val accentCoral: Color,
  val isDark: Boolean,
)

val LocalDineLoopColors = staticCompositionLocalOf {
  DineLoopExtendedColors(
    surfaceElevated = EmberSurfaceElevated,
    borderSubtle = EmberBorder,
    textMuted = EmberTextSecondary,
    accentLime = EmberLime,
    accentCoral = EmberCoral,
    isDark = true,
  )
}

@Composable
fun DineLoopTheme(
  darkTheme: Boolean = true,
  content: @Composable () -> Unit,
) {
  val animSpec = tween<Color>(durationMillis = 320)
  val bg by animateColorAsState(if (darkTheme) EmberBackground else CreamBackground, animSpec, label = "bg")
  val surf by animateColorAsState(if (darkTheme) EmberSurface else CreamSurface, animSpec, label = "surf")
  val surfElev by animateColorAsState(if (darkTheme) EmberSurfaceElevated else CreamSurfaceElevated, animSpec, label = "surfElev")
  val prim by animateColorAsState(if (darkTheme) EmberPrimary else CreamPrimary, animSpec, label = "prim")
  val onPrim by animateColorAsState(if (darkTheme) EmberOnPrimary else CreamOnPrimary, animSpec, label = "onPrim")
  val txtPrim by animateColorAsState(if (darkTheme) EmberTextPrimary else CreamTextPrimary, animSpec, label = "txtPrim")
  val txtSec by animateColorAsState(if (darkTheme) EmberTextSecondary else CreamTextSecondary, animSpec, label = "txtSec")
  val border by animateColorAsState(if (darkTheme) EmberBorder else CreamBorder, animSpec, label = "border")

  val colorScheme = if (darkTheme) {
    darkColorScheme(
      primary = prim,
      onPrimary = onPrim,
      primaryContainer = surfElev,
      onPrimaryContainer = txtPrim,
      secondary = EmberLime,
      onSecondary = EmberBackground,
      tertiary = EmberCoral,
      background = bg,
      onBackground = txtPrim,
      surface = surf,
      onSurface = txtPrim,
      surfaceVariant = surfElev,
      onSurfaceVariant = txtSec,
      outline = border,
    )
  } else {
    lightColorScheme(
      primary = prim,
      onPrimary = onPrim,
      primaryContainer = surfElev,
      onPrimaryContainer = txtPrim,
      secondary = CreamCaramel,
      onSecondary = Color.White,
      tertiary = CreamCaramel,
      background = bg,
      onBackground = txtPrim,
      surface = surf,
      onSurface = txtPrim,
      surfaceVariant = surfElev,
      onSurfaceVariant = txtSec,
      outline = border,
    )
  }

  val extended = DineLoopExtendedColors(
    surfaceElevated = surfElev,
    borderSubtle = border,
    textMuted = txtSec,
    accentLime = if (darkTheme) EmberLime else CreamPrimary,
    accentCoral = if (darkTheme) EmberCoral else CreamCaramel,
    isDark = darkTheme,
  )

  CompositionLocalProvider(LocalDineLoopColors provides extended) {
    MaterialTheme(
      colorScheme = colorScheme,
      typography = Typography,
      content = content,
    )
  }
}

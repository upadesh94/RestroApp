package com.dineloop.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CardGiftcard
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.RestaurantMenu
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.ShoppingBag
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.dineloop.app.data.BottomTab
import com.dineloop.app.ui.DineLoopViewModel
import com.dineloop.app.ui.screens.DiscoveryHomeScreen
import com.dineloop.app.ui.screens.DishCustomizerSheet
import com.dineloop.app.ui.screens.OnboardingAndAuthScreen
import com.dineloop.app.ui.screens.ProfileScreen
import com.dineloop.app.ui.screens.QrDigitalMenuScreen
import com.dineloop.app.ui.screens.RewardsScreen
import com.dineloop.app.ui.screens.SharedCartAndCheckoutScreen
import com.dineloop.app.ui.screens.SmartQueueComposeScreen
import com.dineloop.app.ui.theme.DineLoopTheme

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    setContent {
      DineLoopAppRoot()
    }
  }
}

@Composable
fun DineLoopAppRoot(viewModel: DineLoopViewModel = viewModel()) {
  val state by viewModel.state.collectAsStateWithLifecycle()
  val snackbarHostState = remember { SnackbarHostState() }

  LaunchedEffect(state.toastMessage) {
    val msg = state.toastMessage
    if (msg != null) {
      snackbarHostState.showSnackbar(msg)
      viewModel.clearToast()
    }
  }

  DineLoopTheme(darkTheme = state.isDarkTheme) {
    AnimatedContent(
      targetState = state.showOnboarding,
      transitionSpec = {
        (fadeIn(tween(260)) + slideInVertically { it / 16 }) togetherWith fadeOut(tween(180))
      },
      label = "onboardingTransition",
    ) { showOnboarding ->
      if (showOnboarding) {
        OnboardingAndAuthScreen(
          isDarkTheme = state.isDarkTheme,
          onToggleTheme = viewModel::toggleTheme,
          onCompleteAuth = viewModel::completeAuth,
        )
      } else {
        val cartCount = state.cart.sumOf { it.quantity }
        val badgeScale by animateFloatAsState(
          targetValue = if (cartCount > 0) 1f else 0.8f,
          animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
          label = "badgeScale",
        )

        Scaffold(
          modifier = Modifier.fillMaxSize(),
          containerColor = MaterialTheme.colorScheme.background,
          snackbarHost = { SnackbarHost(snackbarHostState) },
          bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
              BottomTab.entries.forEach { tab ->
                val icon = when (tab) {
                  BottomTab.EXPLORE -> Icons.Rounded.Explore
                  BottomTab.QUEUE -> Icons.Rounded.Schedule
                  BottomTab.MENU -> Icons.Rounded.RestaurantMenu
                  BottomTab.CART -> Icons.Rounded.ShoppingBag
                  BottomTab.REWARDS -> Icons.Rounded.CardGiftcard
                  BottomTab.PROFILE -> Icons.Rounded.Person
                }
                NavigationBarItem(
                  selected = state.currentTab == tab,
                  onClick = { viewModel.selectTab(tab) },
                  icon = {
                    if (tab == BottomTab.CART && cartCount > 0) {
                      BadgedBox(
                        badge = {
                          Badge(modifier = Modifier.scale(badgeScale)) {
                            Text("$cartCount")
                          }
                        },
                      ) {
                        Icon(icon, contentDescription = tab.label)
                      }
                    } else {
                      Icon(icon, contentDescription = tab.label)
                    }
                  },
                  label = { Text(tab.label, maxLines = 1, softWrap = false) },
                )
              }
            }
          },
        ) { innerPadding ->
          Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
            AnimatedContent(
              targetState = state.currentTab,
              transitionSpec = {
                (fadeIn(tween(220)) + slideInVertically { it / 24 }) togetherWith fadeOut(tween(150))
              },
              label = "tabTransition",
            ) { tab ->
              when (tab) {
                BottomTab.EXPLORE -> DiscoveryHomeScreen(
                  state = state,
                  onToggleTheme = viewModel::toggleTheme,
                  onCategorySelect = viewModel::selectCategory,
                  onSearchChange = viewModel::updateSearch,
                  onToggleVegOnly = viewModel::toggleVegOnly,
                  onToggleFavorite = viewModel::toggleFavorite,
                  onCustomizeItem = viewModel::openCustomizer,
                  onOpenRestaurant = viewModel::openRestaurantMenu,
                  onOpenOnboarding = { viewModel.setShowOnboarding(true) },
                )
                BottomTab.QUEUE -> SmartQueueComposeScreen(
                  state = state,
                  estimateProvider = viewModel::estimateWaitFor,
                  onSetSubScreen = viewModel::setQueueSubScreen,
                  onUpdatePartySize = viewModel::updateQueuePartySize,
                  onOpenDetails = viewModel::openQueueRestaurantDetails,
                  onStartJoin = viewModel::startJoinQueue,
                  onOpenTicket = viewModel::openQueueTicket,
                  onJoinQueue = viewModel::joinVirtualQueue,
                  onCancelTicket = viewModel::cancelQueueTicket,
                  onConfirmArrival = viewModel::confirmQueueArrival,
                  onHostPreviewAdvance = viewModel::hostPreviewCallTicket,
                  onAddPreOrderItem = viewModel::addPreOrderItem,
                  onUpdatePreOrderQty = viewModel::updatePreOrderCartQty,
                  onSubmitPreOrder = viewModel::submitQueuePreOrder,
                  onToggleOffline = viewModel::toggleQueueOfflineMode,
                  onRefresh = viewModel::refreshQueueEstimates,
                  onClearError = { viewModel.setQueueError(null) },
                )
                BottomTab.MENU -> QrDigitalMenuScreen(
                  state = state,
                  onSelectRestaurant = { viewModel.openRestaurantMenu(it, matchTheme = true) },
                  onSelectParticipant = viewModel::selectParticipant,
                  onAddParticipant = viewModel::addParticipant,
                  onWaiterAction = viewModel::sendWaiterRequest,
                  onToggleVegOnly = viewModel::toggleVegOnly,
                  onCustomizeItem = viewModel::openCustomizer,
                )
                BottomTab.CART -> SharedCartAndCheckoutScreen(
                  state = state,
                  onUpdateQty = viewModel::updateCartQty,
                  onApplyCoupon = viewModel::applyCoupon,
                  onSetSplitMode = viewModel::setSplitMode,
                  onPlaceOrder = viewModel::placeOrder,
                  onAdvanceOrderStatus = viewModel::advanceActiveOrderStatus,
                  onDismissActiveOrder = viewModel::dismissActiveOrder,
                  onBrowseMenu = { viewModel.selectTab(BottomTab.MENU) },
                )
                BottomTab.REWARDS -> RewardsScreen(state = state)
                BottomTab.PROFILE -> ProfileScreen(
                  state = state,
                  onToggleTheme = viewModel::toggleTheme,
                  onOpenOnboarding = { viewModel.setShowOnboarding(true) },
                )
              }
            }
          }
        }

        state.customizingItem?.let { dish ->
          DishCustomizerSheet(
            item = dish,
            onDismiss = viewModel::closeCustomizer,
            onAddToCart = { unitPrice, qty, options, note ->
              viewModel.addToCart(dish, unitPrice, qty, options, note)
            },
          )
        }
      }
    }
  }
}

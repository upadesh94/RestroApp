import SwiftUI

struct MainTabView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        let p = store.palette

        ZStack(alignment: .top) {
            if store.showOnboarding {
                OnboardingAndAuthView()
            } else {
                TabView(selection: $store.currentTab) {
                    DiscoveryHomeView()
                        .tabItem { Label("Explore", systemImage: "safari.fill") }
                        .tag(DineLoopTab.explore)

                    SmartQueueRootView()
                        .tabItem { Label("Queue", systemImage: "clock.badge.checkmark") }
                        .tag(DineLoopTab.queue)

                    QrDigitalMenuView()
                        .tabItem { Label("Menu", systemImage: "fork.knife") }
                        .tag(DineLoopTab.menu)

                    SharedCartAndCheckoutView()
                        .tabItem { Label("Cart", systemImage: "bag.fill") }
                        .badge(store.cart.reduce(0) { $0 + $1.quantity })
                        .tag(DineLoopTab.cart)

                    RewardsView()
                        .tabItem { Label("Rewards", systemImage: "gift.fill") }
                        .tag(DineLoopTab.rewards)

                    ProfileView()
                        .tabItem { Label("Profile", systemImage: "person.fill") }
                        .tag(DineLoopTab.profile)
                }
                .tint(p.primary)
            }

            if let toast = store.toastMessage {
                Text(toast)
                    .font(.caption.bold())
                    .foregroundColor(p.onPrimary)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .background(p.primary)
                    .clipShape(Capsule())
                    .shadow(radius: 10)
                    .padding(.top, 8)
                    .onAppear {
                        DispatchQueue.main.asyncAfter(deadline: .now() + 2.4) {
                            if store.toastMessage == toast {
                                store.toastMessage = nil
                            }
                        }
                    }
            }
        }
        .sheet(item: $store.customizingItem) { item in
            DishCustomizerSheet(item: item)
                .environmentObject(store)
        }
    }
}

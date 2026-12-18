import SwiftUI

@main
struct DineLoopApp: App {
    @StateObject private var store = DineLoopStore()

    var body: some Scene {
        WindowGroup {
            MainTabView()
                .environmentObject(store)
                .preferredColorScheme(store.isDarkTheme ? .dark : .light)
        }
    }
}

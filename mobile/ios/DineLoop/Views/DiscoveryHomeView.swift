import SwiftUI

struct DiscoveryHomeView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var pulseActive = false

    var filteredDishes: [MenuItem] {
        DineLoopSeedData.menuItems.filter { item in
            let catOk = store.selectedCategory == "All" || item.category == store.selectedCategory
            let vegOk = !store.vegOnly || item.isVeg
            let queryOk = store.searchQuery.isEmpty ||
                item.name.localizedCaseInsensitiveContains(store.searchQuery)
            return catOk && vegOk && queryOk
        }
    }

    var body: some View {
        let p = store.palette

        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                // Header
                HStack {
                    HStack(spacing: 10) {
                        Image("dineloop_logo")
                            .resizable()
                            .scaledToFill()
                            .frame(width: 38, height: 38)
                            .clipShape(RoundedRectangle(cornerRadius: 11))

                        VStack(alignment: .leading, spacing: 2) {
                            Text("DineLoop")
                                .font(.headline.weight(.heavy))
                                .foregroundColor(p.textPrimary)
                            Text("Indiranagar, Bengaluru")
                                .font(.caption)
                                .foregroundColor(p.textSecondary)
                        }
                    }

                    Spacer()

                    Button {
                        withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                            store.openRestaurantMenu(store.activeRestaurant, matchTheme: false)
                        }
                    } label: {
                        HStack(spacing: 6) {
                            Circle()
                                .fill(p.vegGreen)
                                .frame(width: 7, height: 7)
                                .scaleEffect(pulseActive ? 1.3 : 0.85)
                                .animation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true), value: pulseActive)
                            Label(store.activeTableCode, systemImage: "qrcode.viewfinder")
                                .font(.caption.bold())
                        }
                        .foregroundColor(p.textPrimary)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                        .background(p.surfaceElevated)
                        .clipShape(Capsule())
                    }

                    Button {
                        withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                            store.toggleTheme()
                        }
                    } label: {
                        Image(systemName: store.isDarkTheme ? "sun.max.fill" : "moon.fill")
                            .foregroundColor(p.primary)
                            .padding(9)
                            .background(p.surfaceElevated)
                            .clipShape(Circle())
                    }

                    Image("user_avatar")
                        .resizable()
                        .scaledToFill()
                        .frame(width: 34, height: 34)
                        .clipShape(Circle())
                        .overlay(Circle().stroke(p.primary, lineWidth: 1.5))
                }

                // Greeting
                VStack(alignment: .leading, spacing: 4) {
                    Text(store.isDarkTheme ? "Hi, Alex" : "Good morning, Alex")
                        .font(.subheadline)
                        .foregroundColor(p.textSecondary)
                    Text(store.isDarkTheme ? "Good Food\nGood Mood!" : "What would you\nlike today?")
                        .font(.system(size: 30, weight: .heavy))
                        .foregroundColor(p.textPrimary)
                }

                // Search + Veg Pill
                HStack(spacing: 10) {
                    HStack {
                        Image(systemName: "magnifyingglass")
                            .foregroundColor(p.textSecondary)
                        TextField("Search burgers, coffee, cafes...", text: $store.searchQuery)
                            .foregroundColor(p.textPrimary)
                    }
                    .padding(12)
                    .background(p.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                    .overlay(RoundedRectangle(cornerRadius: 16).stroke(p.borderSubtle))

                    Button {
                        withAnimation(.spring(response: 0.3, dampingFraction: 0.75)) {
                            store.vegOnly.toggle()
                        }
                    } label: {
                        Text("Veg")
                            .font(.caption.bold())
                            .foregroundColor(store.vegOnly ? .white : p.textPrimary)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 12)
                            .background(store.vegOnly ? p.vegGreen : p.surface)
                            .clipShape(RoundedRectangle(cornerRadius: 16))
                    }
                }

                // Category Chips
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(DineLoopSeedData.categories, id: \.id) { cat in
                            let active = store.selectedCategory == cat.id
                            Button {
                                withAnimation(.spring(response: 0.3, dampingFraction: 0.72)) {
                                    store.selectedCategory = cat.id
                                }
                            } label: {
                                VStack(spacing: 5) {
                                    Image(cat.imageName)
                                        .resizable()
                                        .scaledToFill()
                                        .frame(width: 38, height: 38)
                                        .clipShape(Circle())
                                    Text(cat.id)
                                        .font(.caption2.bold())
                                        .foregroundColor(active ? p.onPrimary : p.textPrimary)
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 9)
                                .background(active ? p.primary : p.surface)
                                .clipShape(RoundedRectangle(cornerRadius: 16))
                                .scaleEffect(active ? 1.05 : 1.0)
                                .overlay(RoundedRectangle(cornerRadius: 16).stroke(p.borderSubtle))
                            }
                        }
                    }
                }

                // Limited Time Offer Hero with Real Combo Photography
                ZStack(alignment: .leading) {
                    Image("food_spicy_combo")
                        .resizable()
                        .scaledToFill()
                        .frame(height: 170)
                        .clipped()

                    LinearGradient(
                        colors: [Color.black.opacity(0.88), Color.black.opacity(0.65), Color.black.opacity(0.15)],
                        startPoint: .leading,
                        endPoint: .trailing
                    )

                    VStack(alignment: .leading, spacing: 6) {
                        Label("LIMITED TIME OFFER • BURGER20", systemImage: "flame.fill")
                            .font(.caption2.bold())
                            .foregroundColor(Color(hex: 0xF58220))
                        Text("Spicy Burger Combo")
                            .font(.title3.weight(.heavy))
                            .foregroundColor(.white)
                        Text("20% OFF • Ember & Bun")
                            .font(.caption)
                            .foregroundColor(.white.opacity(0.85))

                        Button {
                            store.customizingItem = DineLoopSeedData.menuItems[0]
                        } label: {
                            Text("Order Now • ₹299")
                                .font(.caption.bold())
                                .foregroundColor(p.onPrimary)
                                .padding(.horizontal, 16)
                                .padding(.vertical, 9)
                                .background(p.primary)
                                .clipShape(Capsule())
                        }
                        .padding(.top, 4)
                    }
                    .padding(18)
                }
                .frame(height: 170)
                .clipShape(RoundedRectangle(cornerRadius: 24))
                .overlay(RoundedRectangle(cornerRadius: 24).stroke(p.borderSubtle))

                // Popular Now
                HStack {
                    Text("Popular Now")
                        .font(.headline.weight(.heavy))
                        .foregroundColor(p.textPrimary)
                    Spacer()
                    Button("Onboarding →") {
                        withAnimation(.spring()) {
                            store.showOnboarding = true
                        }
                    }
                    .font(.caption.bold())
                    .foregroundColor(p.primary)
                }

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(filteredDishes) { dish in
                            let isFav = store.favorites.contains(dish.id)
                            VStack(alignment: .leading, spacing: 8) {
                                ZStack(alignment: .topTrailing) {
                                    Image(dish.imageName)
                                        .resizable()
                                        .scaledToFill()
                                        .frame(width: 150, height: 112)
                                        .clipped()
                                        .clipShape(RoundedRectangle(cornerRadius: 16))

                                    Button {
                                        withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) {
                                            if isFav {
                                                store.favorites.remove(dish.id)
                                            } else {
                                                store.favorites.insert(dish.id)
                                            }
                                        }
                                    } label: {
                                        Image(systemName: isFav ? "heart.fill" : "heart")
                                            .foregroundColor(isFav ? p.accentCoral : .white)
                                            .padding(7)
                                            .background(Color.black.opacity(0.45))
                                            .clipShape(Circle())
                                            .scaleEffect(isFav ? 1.12 : 1.0)
                                    }
                                    .padding(6)
                                }

                                Text(dish.name)
                                    .font(.subheadline.bold())
                                    .foregroundColor(p.textPrimary)
                                    .lineLimit(1)

                                HStack(spacing: 3) {
                                    Text("\(dish.prepMins)m •")
                                    Image(systemName: "star.fill")
                                        .foregroundColor(.yellow)
                                    Text(String(format: "%.1f", dish.rating))
                                }
                                .font(.caption2)
                                .foregroundColor(p.textSecondary)

                                HStack {
                                    Text(formatINR(dish.price))
                                        .font(.subheadline.weight(.heavy))
                                        .foregroundColor(p.textPrimary)
                                    Spacer()
                                    Button {
                                        store.customizingItem = dish
                                    } label: {
                                        Image(systemName: "plus")
                                            .font(.caption.bold())
                                            .foregroundColor(p.onPrimary)
                                            .frame(width: 28, height: 28)
                                            .background(p.primary)
                                            .clipShape(Circle())
                                    }
                                }
                            }
                            .padding(10)
                            .frame(width: 170)
                            .background(p.surface)
                            .clipShape(RoundedRectangle(cornerRadius: 22))
                            .overlay(RoundedRectangle(cornerRadius: 22).stroke(p.borderSubtle))
                            .onTapGesture {
                                store.customizingItem = dish
                            }
                        }
                    }
                    .animation(.spring(response: 0.35, dampingFraction: 0.8), value: filteredDishes.map(\.id))
                }

                // Trending Restaurants with Real Cover Photos
                Text("Trending Cafes & Grills")
                    .font(.headline.weight(.heavy))
                    .foregroundColor(p.textPrimary)

                ForEach(DineLoopSeedData.restaurants) { rest in
                    Button {
                        withAnimation(.spring()) {
                            store.openRestaurantMenu(rest, matchTheme: true)
                        }
                    } label: {
                        HStack(spacing: 12) {
                            ZStack(alignment: .bottomTrailing) {
                                Image(rest.imageName)
                                    .resizable()
                                    .scaledToFill()
                                    .frame(width: 68, height: 68)
                                    .clipped()
                                    .clipShape(RoundedRectangle(cornerRadius: 16))
                                Image(rest.logoName)
                                    .resizable()
                                    .scaledToFill()
                                    .frame(width: 24, height: 24)
                                    .clipShape(Circle())
                                    .overlay(Circle().stroke(Color.white, lineWidth: 1.5))
                                    .padding(3)
                            }

                            VStack(alignment: .leading, spacing: 3) {
                                HStack {
                                    Text(rest.name)
                                        .font(.subheadline.weight(.heavy))
                                        .foregroundColor(p.textPrimary)
                                    if let badge = rest.promoBadge {
                                        Text(badge)
                                            .font(.caption2.bold())
                                            .foregroundColor(p.primary)
                                            .padding(.horizontal, 8)
                                            .padding(.vertical, 2)
                                            .background(p.primary.opacity(0.15))
                                            .clipShape(Capsule())
                                    }
                                }
                                Text(rest.tagline)
                                    .font(.caption)
                                    .foregroundColor(p.textSecondary)
                                    .lineLimit(1)
                                HStack(spacing: 3) {
                                    Image(systemName: "star.fill")
                                        .foregroundColor(.yellow)
                                    Text("\(String(format: "%.1f", rest.rating)) • \(rest.area) • \(String(format: "%.1f", rest.distanceKm)) km")
                                }
                                .font(.caption2)
                                .foregroundColor(p.textSecondary)
                            }
                            Spacer()
                        }
                        .padding(12)
                        .background(p.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 22))
                        .overlay(RoundedRectangle(cornerRadius: 22).stroke(p.borderSubtle))
                    }
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
        .onAppear { pulseActive = true }
    }
}

import SwiftUI

struct QrDigitalMenuView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var showInvite = false
    @State private var friendName = ""

    var menuItems: [MenuItem] {
        DineLoopSeedData.menuItems.filter {
            $0.restaurantId == store.activeRestaurant.id && (!store.vegOnly || $0.isVeg)
        }
    }

    var body: some View {
        let p = store.palette

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(DineLoopSeedData.restaurants) { rest in
                            let active = rest.id == store.activeRestaurant.id
                            Button {
                                withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) {
                                    store.openRestaurantMenu(rest, matchTheme: true)
                                }
                            } label: {
                                HStack(spacing: 6) {
                                    Image(rest.logoName)
                                        .resizable()
                                        .scaledToFill()
                                        .frame(width: 18, height: 18)
                                        .clipShape(Circle())
                                    Text(rest.name)
                                        .font(.caption.bold())
                                }
                                .foregroundColor(active ? p.onPrimary : p.textPrimary)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(active ? p.primary : p.surface)
                                .clipShape(Capsule())
                                .overlay(Capsule().stroke(p.borderSubtle))
                            }
                        }
                    }
                }

                // Storefront Hero + Verified Table Session Card
                VStack(alignment: .leading, spacing: 0) {
                    ZStack(alignment: .bottomLeading) {
                        Image(store.activeRestaurant.imageName)
                            .resizable()
                            .scaledToFill()
                            .frame(height: 120)
                            .clipped()

                        LinearGradient(
                            colors: [.clear, Color.black.opacity(0.82)],
                            startPoint: .top,
                            endPoint: .bottom
                        )

                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Label("Table \(store.activeTableCode) • \(store.activeRestaurant.name)", systemImage: "wave.3.right")
                                    .font(.subheadline.weight(.heavy))
                                    .foregroundColor(.white)
                                Text("Token: \(store.activeTableToken) • \(store.activeRestaurant.area)")
                                    .font(.caption2.monospaced())
                                    .foregroundColor(.white.opacity(0.82))
                            }
                            Spacer()
                            Image(systemName: "checkmark.shield.fill")
                                .foregroundColor(p.vegGreen)
                        }
                        .padding(14)
                    }

                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Label("Ordering as:", systemImage: "person.2.fill")
                                .font(.caption.bold())
                                .foregroundColor(p.textPrimary)
                            Spacer()
                            Button("+ Add Diner") {
                                withAnimation(.spring()) {
                                    showInvite.toggle()
                                }
                            }
                            .font(.caption.bold())
                            .foregroundColor(p.primary)
                        }

                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 8) {
                                ForEach(store.participants) { person in
                                    let selected = person.id == store.activeParticipantId
                                    Button {
                                        withAnimation(.spring()) {
                                            store.activeParticipantId = person.id
                                        }
                                    } label: {
                                        Text(person.name)
                                            .font(.caption.bold())
                                            .foregroundColor(selected ? p.onPrimary : p.textPrimary)
                                            .padding(.horizontal, 12)
                                            .padding(.vertical, 7)
                                            .background(selected ? p.primary : p.surfaceElevated)
                                            .clipShape(Capsule())
                                    }
                                }
                            }
                        }

                        if showInvite {
                            HStack {
                                TextField("Friend's name", text: $friendName)
                                    .textFieldStyle(.roundedBorder)
                                Button("Join") {
                                    withAnimation(.spring()) {
                                        store.addParticipant(name: friendName)
                                        friendName = ""
                                        showInvite = false
                                    }
                                }
                                .buttonStyle(.borderedProminent)
                                .tint(p.primary)
                            }
                            .transition(.opacity.combined(with: .move(edge: .top)))
                        }
                    }
                    .padding(14)
                }
                .background(p.surface)
                .clipShape(RoundedRectangle(cornerRadius: 22))
                .overlay(RoundedRectangle(cornerRadius: 22).stroke(p.borderSubtle))

                // Waiter Quick Actions
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(["Call Waiter", "Water", "Cutlery", "Request Bill"], id: \.self) { req in
                            Button {
                                store.toastMessage = "\(req) sent for Table \(store.activeTableCode)"
                            } label: {
                                Label(req, systemImage: "bell.fill")
                                    .font(.caption.bold())
                                    .foregroundColor(p.textPrimary)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 8)
                                    .background(p.surfaceElevated)
                                    .clipShape(Capsule())
                            }
                        }
                    }
                }

                // Menu Items with Real Photography
                HStack {
                    Text("Digital Menu (\(menuItems.count))")
                        .font(.headline.weight(.heavy))
                        .foregroundColor(p.textPrimary)
                    Spacer()
                    Toggle("Veg Only", isOn: $store.vegOnly)
                        .labelsHidden()
                    Text("Veg")
                        .font(.caption.bold())
                        .foregroundColor(p.textSecondary)
                }

                ForEach(menuItems) { item in
                    HStack(spacing: 12) {
                        Image(item.imageName)
                            .resizable()
                            .scaledToFill()
                            .frame(width: 82, height: 82)
                            .clipped()
                            .clipShape(RoundedRectangle(cornerRadius: 16))

                        VStack(alignment: .leading, spacing: 4) {
                            HStack(spacing: 6) {
                                Circle()
                                    .fill(item.isVeg ? p.vegGreen : .red)
                                    .frame(width: 8, height: 8)
                                if item.isSpicy {
                                    Text("SPICY")
                                        .font(.caption2.bold())
                                        .foregroundColor(p.accentCoral)
                                }
                            }
                            Text(item.name)
                                .font(.subheadline.weight(.heavy))
                                .foregroundColor(p.textPrimary)
                            Text(item.description)
                                .font(.caption)
                                .foregroundColor(p.textSecondary)
                                .lineLimit(2)

                            HStack {
                                Text("\(formatINR(item.price)) • \(item.prepMins)m")
                                    .font(.caption.weight(.heavy))
                                    .foregroundColor(p.textPrimary)
                                Spacer()
                                Button {
                                    store.customizingItem = item
                                } label: {
                                    Text(item.modifierGroups.isEmpty ? "+ Add" : "+ Customize")
                                        .font(.caption.bold())
                                        .foregroundColor(p.onPrimary)
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 6)
                                        .background(p.primary)
                                        .clipShape(Capsule())
                                }
                            }
                        }
                    }
                    .padding(12)
                    .background(p.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 22))
                    .overlay(RoundedRectangle(cornerRadius: 22).stroke(p.borderSubtle))
                    .onTapGesture {
                        store.customizingItem = item
                    }
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

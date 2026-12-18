import SwiftUI

struct RewardsView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var selectedCoupon: Coupon? = nil

    var body: some View {
        let p = store.palette

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("DINELOOP CLUB • GOLD TIER")
                        .font(.caption.bold())
                        .foregroundColor(p.primary)
                    Text("\(store.pointsBalance) pts")
                        .font(.largeTitle.weight(.heavy))
                        .foregroundColor(p.textPrimary)
                    ProgressView(value: min(1.0, Double(store.pointsBalance) / 600.0))
                        .tint(p.primary)
                    Text("Earn 1 pt per ₹20 spent across DineLoop partners.")
                        .font(.caption)
                        .foregroundColor(p.textSecondary)
                }
                .padding(18)
                .background(p.surface)
                .clipShape(RoundedRectangle(cornerRadius: 24))
                .overlay(RoundedRectangle(cornerRadius: 24).stroke(p.borderSubtle))

                Text("Coupon Wallet")
                    .font(.headline.weight(.heavy))
                    .foregroundColor(p.textPrimary)

                ForEach(store.coupons) { coupon in
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(coupon.code)
                                .font(.caption.monospaced().bold())
                                .foregroundColor(p.primary)
                            Text(coupon.title)
                                .font(.subheadline.bold())
                                .foregroundColor(p.textPrimary)
                            Text("\(coupon.restaurantName) • Min ₹\(coupon.minBill)")
                                .font(.caption2)
                                .foregroundColor(p.textSecondary)
                        }
                        Spacer()
                        Button(coupon.isUsed ? "Used" : "Show QR") {
                            selectedCoupon = coupon
                        }
                        .disabled(coupon.isUsed)
                        .buttonStyle(.borderedProminent)
                        .tint(p.primary)
                    }
                    .padding(14)
                    .background(p.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 20))
                    .overlay(RoundedRectangle(cornerRadius: 20).stroke(p.borderSubtle))
                }

                Text("Points Ledger")
                    .font(.headline.weight(.heavy))
                    .foregroundColor(p.textPrimary)

                ForEach(store.pointsLedger) { tx in
                    HStack {
                        VStack(alignment: .leading) {
                            Text(tx.title).font(.subheadline.bold()).foregroundColor(p.textPrimary)
                            Text("\(tx.restaurantName) • \(tx.timeAgo)").font(.caption2).foregroundColor(p.textSecondary)
                        }
                        Spacer()
                        Text(tx.pointsDelta > 0 ? "+\(tx.pointsDelta) pts" : "\(tx.pointsDelta) pts")
                            .font(.subheadline.bold())
                            .foregroundColor(tx.pointsDelta > 0 ? p.vegGreen : .red)
                    }
                    .padding(14)
                    .background(p.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 18))
                    .overlay(RoundedRectangle(cornerRadius: 18).stroke(p.borderSubtle))
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
        .sheet(item: $selectedCoupon) { cpn in
            VStack(spacing: 16) {
                Text(cpn.code)
                    .font(.title2.monospaced().weight(.heavy))
                Text(cpn.title).font(.subheadline)
                Image(systemName: "qrcode")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 140, height: 140)
                    .padding(18)
                    .background(.white)
                    .foregroundColor(.black)
                    .clipShape(RoundedRectangle(cornerRadius: 20))
                Button("Close") { selectedCoupon = nil }
                    .buttonStyle(.borderedProminent)
            }
            .padding(24)
            .presentationDetents([.medium])
        }
    }
}

struct ProfileView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        let p = store.palette

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 12) {
                        Image("user_avatar")
                            .resizable()
                            .scaledToFill()
                            .frame(width: 52, height: 52)
                            .clipShape(Circle())
                        VStack(alignment: .leading, spacing: 2) {
                            Text(store.userName)
                                .font(.title2.weight(.heavy))
                                .foregroundColor(p.textPrimary)
                            Text("\(store.userPhone) • \(store.isGuest ? "Guest Session" : "Gold Member")")
                                .font(.caption)
                                .foregroundColor(p.textSecondary)
                        }
                    }

                    HStack(spacing: 10) {
                        Button(store.isDarkTheme ? "Cream Espresso" : "Ember Dark") {
                            store.toggleTheme()
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(p.primary)

                        Button("Sign In / Onboarding") {
                            store.showOnboarding = true
                        }
                        .buttonStyle(.bordered)
                    }
                    .padding(.top, 4)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(18)
                .background(p.surface)
                .clipShape(RoundedRectangle(cornerRadius: 24))
                .overlay(RoundedRectangle(cornerRadius: 24).stroke(p.borderSubtle))

                Text("Order History (\(store.pastOrders.count))")
                    .font(.headline.weight(.heavy))
                    .foregroundColor(p.textPrimary)

                ForEach(store.pastOrders) { ord in
                    HStack {
                        VStack(alignment: .leading) {
                            Text(ord.orderNumber).font(.subheadline.bold())
                            Text("\(ord.restaurantName) • \(ord.status.rawValue)")
                                .font(.caption)
                                .foregroundColor(p.textSecondary)
                        }
                        Spacer()
                        Text(formatINR(ord.total)).font(.subheadline.weight(.heavy))
                    }
                    .padding(14)
                    .background(p.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 18))
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

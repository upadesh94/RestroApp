import SwiftUI

struct SharedCartAndCheckoutView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var promoInput = ""
    @State private var selectedChannel: OrderingChannel = .dineIn
    @State private var selectedPayment: String = "UPI (GPay / PhonePe)"

    var body: some View {
        let p = store.palette

        if let order = store.activeOrder {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("LIVE ORDER TRACKING")
                        .font(.caption.bold())
                        .foregroundColor(p.primary)
                    Text("Order \(order.orderNumber)")
                        .font(.title2.weight(.heavy))
                        .foregroundColor(p.textPrimary)
                    Text("\(order.restaurantName) • \(order.tableCode.map { "Table \($0)" } ?? order.channel.rawValue) • \(order.paymentMethod)")
                        .font(.caption)
                        .foregroundColor(p.textSecondary)

                    Divider()

                    let all = OrderStatus.allCases
                    let idx = all.firstIndex(of: order.status) ?? 0
                    ForEach(Array(all.enumerated()), id: \.offset) { i, step in
                        HStack(spacing: 10) {
                            Image(systemName: i <= idx ? "checkmark.circle.fill" : "circle")
                                .foregroundColor(i <= idx ? p.primary : p.textSecondary)
                            Text(step.rawValue)
                                .font(i == idx ? .subheadline.bold() : .subheadline)
                                .foregroundColor(i <= idx ? p.textPrimary : p.textSecondary)
                        }
                    }

                    HStack(spacing: 10) {
                        if order.status != .served {
                            Button("Simulate Kitchen Step") {
                                store.advanceActiveOrderStatus()
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(p.primary)
                        }
                        Button("New Order") {
                            store.activeOrder = nil
                        }
                        .buttonStyle(.bordered)
                    }
                    .padding(.top, 6)
                }
                .padding(18)
                .background(p.surface)
                .clipShape(RoundedRectangle(cornerRadius: 24))
                .overlay(RoundedRectangle(cornerRadius: 24).stroke(p.borderSubtle))
                .padding(16)
            }
            .background(p.background.ignoresSafeArea())
        } else if store.cart.isEmpty {
            VStack(spacing: 14) {
                Image(systemName: "bag.fill")
                    .font(.system(size: 48))
                    .foregroundColor(p.primary)
                Text("Your Shared Cart is Empty")
                    .font(.title3.weight(.heavy))
                    .foregroundColor(p.textPrimary)
                Text("Open the digital menu to add items for Table \(store.activeTableCode).")
                    .font(.caption)
                    .foregroundColor(p.textSecondary)
                Button("Open Digital Menu") {
                    store.currentTab = .menu
                }
                .buttonStyle(.borderedProminent)
                .tint(p.primary)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(p.background.ignoresSafeArea())
        } else {
            let subtotal = store.cart.reduce(0) { $0 + $1.unitPrice * $1.quantity }
            let cpn = store.appliedCouponCode.flatMap { code in store.coupons.first(where: { $0.code == code && !$0.isUsed }) }
            let discount: Int = {
                guard let cpn, subtotal >= cpn.minBill else { return 0 }
                if let pct = cpn.discountPct {
                    return min(cpn.maxDiscount, Int((Double(subtotal) * Double(pct) / 100.0).rounded()))
                }
                return cpn.flatDiscount ?? 0
            }()
            let taxable = max(0, subtotal - discount)
            let gst = Int((Double(taxable) * 0.05).rounded())
            let total = taxable + gst

            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Your Cart")
                        .font(.title2.weight(.heavy))
                        .foregroundColor(p.textPrimary)
                    Text("\(store.activeRestaurant.name) • Table \(store.activeTableCode)")
                        .font(.caption)
                        .foregroundColor(p.textSecondary)

                    ForEach(store.cart) { item in
                        HStack(spacing: 12) {
                            Image(item.menuItem.imageName)
                                .resizable()
                                .scaledToFill()
                                .frame(width: 58, height: 58)
                                .clipped()
                                .clipShape(RoundedRectangle(cornerRadius: 14))

                            VStack(alignment: .leading, spacing: 4) {
                                HStack {
                                    Text(item.menuItem.name)
                                        .font(.subheadline.bold())
                                        .foregroundColor(p.textPrimary)
                                    Spacer()
                                    Text(formatINR(item.unitPrice * item.quantity))
                                        .font(.subheadline.weight(.heavy))
                                        .foregroundColor(p.textPrimary)
                                }
                                if !item.selectedOptions.isEmpty {
                                    Text(item.selectedOptions.joined(separator: " • "))
                                        .font(.caption2)
                                        .foregroundColor(p.textSecondary)
                                }
                                HStack {
                                    Text("Added by \(item.addedByName)")
                                        .font(.caption2)
                                        .padding(.horizontal, 8)
                                        .padding(.vertical, 3)
                                        .background(p.surfaceElevated)
                                        .clipShape(Capsule())
                                    Spacer()
                                    HStack(spacing: 10) {
                                        Button { store.updateCartQty(id: item.id, delta: -1) } label: {
                                            Image(systemName: "minus.circle")
                                        }
                                        Text("\(item.quantity)").font(.caption.bold())
                                        Button { store.updateCartQty(id: item.id, delta: 1) } label: {
                                            Image(systemName: "plus.circle")
                                        }
                                    }
                                }
                            }
                        }
                        .padding(12)
                        .background(p.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 18))
                        .overlay(RoundedRectangle(cornerRadius: 18).stroke(p.borderSubtle))
                    }

                    // Promo Code
                    HStack {
                        TextField("Add promo code (WELCOME20)", text: $promoInput)
                            .textFieldStyle(.roundedBorder)
                        Button("Apply") {
                            store.applyCoupon(code: promoInput)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(p.primary)
                    }

                    // Split Mode & Channel
                    Picker("Split Mode", selection: $store.splitMode) {
                        ForEach(SplitMode.allCases) { mode in
                            Text(mode.rawValue).tag(mode)
                        }
                    }
                    .pickerStyle(.segmented)

                    Picker("Channel", selection: $selectedChannel) {
                        ForEach(OrderingChannel.allCases) { ch in
                            Text(ch.rawValue).tag(ch)
                        }
                    }
                    .pickerStyle(.segmented)

                    // Totals
                    VStack(spacing: 8) {
                        HStack {
                            Text("Subtotal").foregroundColor(p.textSecondary)
                            Spacer()
                            Text(formatINR(subtotal))
                        }
                        if discount > 0 {
                            HStack {
                                Text("Coupon").foregroundColor(p.vegGreen)
                                Spacer()
                                Text("-\(formatINR(discount))").foregroundColor(p.vegGreen)
                            }
                        }
                        HStack {
                            Text("GST (5%)").foregroundColor(p.textSecondary)
                            Spacer()
                            Text(formatINR(gst))
                        }
                        Divider()
                        HStack {
                            Text("Total").font(.headline.bold())
                            Spacer()
                            Text(formatINR(total)).font(.title3.weight(.heavy))
                        }
                        Button {
                            store.placeOrder(channel: selectedChannel, paymentMethod: selectedPayment)
                        } label: {
                            Text("Pay \(formatINR(total)) & Send to Kitchen")
                                .font(.subheadline.weight(.heavy))
                                .foregroundColor(p.onPrimary)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 14)
                                .background(p.primary)
                                .clipShape(Capsule())
                        }
                        .padding(.top, 4)
                    }
                    .padding(16)
                    .background(p.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 22))
                    .overlay(RoundedRectangle(cornerRadius: 22).stroke(p.borderSubtle))
                }
                .padding(16)
            }
            .background(p.background.ignoresSafeArea())
        }
    }
}

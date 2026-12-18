import SwiftUI

struct DishCustomizerSheet: View {
    @EnvironmentObject var store: DineLoopStore
    let item: MenuItem

    @State private var selectedPills: [String: String] = [:]
    @State private var selectedToggles: [String: Set<String>] = [:]
    @State private var quantity: Int = 1
    @State private var note: String = ""

    private var computed: (unitPrice: Int, summary: [String]) {
        var delta = 0
        var summary: [String] = []
        for grp in item.modifierGroups {
            if grp.type == .pills {
                if let id = selectedPills[grp.id], let opt = grp.options.first(where: { $0.id == id }) {
                    delta += opt.priceDelta
                    summary.append(opt.sublabel != nil ? "\(opt.label) (\(opt.sublabel!))" : opt.label)
                }
            } else {
                let ids = selectedToggles[grp.id] ?? []
                for opt in grp.options where ids.contains(opt.id) {
                    delta += opt.priceDelta
                    summary.append(opt.label)
                }
            }
        }
        return (max(0, item.price + delta), summary)
    }

    var body: some View {
        let p = store.palette

        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    ZStack(alignment: .bottomLeading) {
                        Image(item.imageName)
                            .resizable()
                            .scaledToFill()
                            .frame(height: 200)
                            .clipped()

                        LinearGradient(
                            colors: [.clear, Color.black.opacity(0.75)],
                            startPoint: .top,
                            endPoint: .bottom
                        )

                        HStack {
                            VStack(alignment: .leading, spacing: 3) {
                                if item.isSpicy {
                                    Text("SPICY")
                                        .font(.caption2.bold())
                                        .foregroundColor(Color(hex: 0xFF6B4A))
                                }
                                Text(item.name)
                                    .font(.title3.weight(.heavy))
                                    .foregroundColor(.white)
                                HStack(spacing: 3) {
                                    Image(systemName: "star.fill")
                                        .foregroundColor(.yellow)
                                    Text("\(String(format: "%.1f", item.rating)) (\(item.ratingCount)) • ~\(item.prepMins)m")
                                }
                                .font(.caption)
                                .foregroundColor(.white.opacity(0.85))
                            }
                            Spacer()
                            Text(formatINR(computed.unitPrice))
                                .font(.title3.weight(.heavy))
                                .foregroundColor(Color(hex: 0xF58220))
                                .contentTransition(.numericText())
                        }
                        .padding(14)
                    }
                    .frame(height: 200)
                    .clipShape(RoundedRectangle(cornerRadius: 22))

                    Text(item.description)
                        .font(.subheadline)
                        .foregroundColor(p.textSecondary)

                    ForEach(item.modifierGroups) { grp in
                        VStack(alignment: .leading, spacing: 10) {
                            Text(grp.title)
                                .font(.subheadline.bold())
                                .foregroundColor(p.textPrimary)

                            if grp.type == .pills {
                                HStack(spacing: 8) {
                                    ForEach(grp.options) { opt in
                                        let selected = selectedPills[grp.id] == opt.id
                                        Button {
                                            withAnimation(.spring(response: 0.28, dampingFraction: 0.72)) {
                                                selectedPills[grp.id] = opt.id
                                            }
                                        } label: {
                                            VStack(spacing: 2) {
                                                Text(opt.label)
                                                    .font(.caption.bold())
                                                if let sub = opt.sublabel {
                                                    Text(sub).font(.caption2).opacity(0.85)
                                                }
                                                if opt.priceDelta != 0 {
                                                    Text(opt.priceDelta > 0 ? "+₹\(opt.priceDelta)" : "-₹\(-opt.priceDelta)")
                                                        .font(.caption2)
                                                }
                                            }
                                            .foregroundColor(selected ? p.onPrimary : p.textPrimary)
                                            .frame(maxWidth: .infinity)
                                            .padding(.vertical, 10)
                                            .background(selected ? p.primary : p.surfaceElevated)
                                            .clipShape(RoundedRectangle(cornerRadius: 14))
                                            .scaleEffect(selected ? 1.03 : 1.0)
                                        }
                                    }
                                }
                            } else {
                                ForEach(grp.options) { opt in
                                    let isOn = selectedToggles[grp.id]?.contains(opt.id) ?? false
                                    Toggle(isOn: Binding(
                                        get: { isOn },
                                        set: { val in
                                            withAnimation(.spring()) {
                                                var current = selectedToggles[grp.id] ?? []
                                                if val { current.insert(opt.id) } else { current.remove(opt.id) }
                                                selectedToggles[grp.id] = current
                                            }
                                        }
                                    )) {
                                        VStack(alignment: .leading) {
                                            Text(opt.label)
                                                .font(.subheadline.weight(.semibold))
                                                .foregroundColor(p.textPrimary)
                                            Text(opt.priceDelta > 0 ? "+\(formatINR(opt.priceDelta))" : "Included")
                                                .font(.caption)
                                                .foregroundColor(p.textSecondary)
                                        }
                                    }
                                    .tint(p.primary)
                                    .padding(12)
                                    .background(p.surfaceElevated)
                                    .clipShape(RoundedRectangle(cornerRadius: 14))
                                }
                            }
                        }
                    }

                    TextField("Special prep note...", text: $note)
                        .textFieldStyle(.roundedBorder)

                    HStack(spacing: 12) {
                        HStack {
                            Button { if quantity > 1 { quantity -= 1 } } label: {
                                Image(systemName: "minus")
                            }
                            Text("\(quantity)")
                                .font(.subheadline.bold())
                                .frame(minWidth: 24)
                            Button { quantity += 1 } label: {
                                Image(systemName: "plus")
                            }
                        }
                        .padding(.horizontal, 14)
                        .padding(.vertical, 12)
                        .background(p.surfaceElevated)
                        .clipShape(Capsule())

                        Button {
                            withAnimation(.spring()) {
                                store.addToCart(
                                    item: item,
                                    unitPrice: computed.unitPrice,
                                    quantity: quantity,
                                    options: computed.summary,
                                    note: note
                                )
                            }
                        } label: {
                            Text("Add to Cart • \(formatINR(computed.unitPrice * quantity))")
                                .font(.subheadline.weight(.heavy))
                                .foregroundColor(p.onPrimary)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 14)
                                .background(p.primary)
                                .clipShape(Capsule())
                        }
                    }
                }
                .padding(20)
            }
            .background(p.background.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Close") { store.customizingItem = nil }
                }
            }
        }
        .onAppear {
            for grp in item.modifierGroups {
                if grp.type == .pills {
                    if let def = grp.options.first(where: { $0.isDefault }) ?? grp.options.first {
                        selectedPills[grp.id] = def.id
                    }
                } else {
                    selectedToggles[grp.id] = Set(grp.options.filter(\.isDefault).map(\.id))
                }
            }
        }
    }
}

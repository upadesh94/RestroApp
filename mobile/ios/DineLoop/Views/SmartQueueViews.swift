import SwiftUI

struct SmartQueueRootView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        NavigationStack {
            Group {
                switch store.queueSubScreen {
                case .discovery:
                    QueueDiscoveryView()
                case .details:
                    QueueRestaurantDetailsView()
                case .join:
                    JoinQueueFormView()
                case .ticket:
                    VirtualQueueTicketView()
                case .preOrderMenu:
                    QueuePreOrderMenuView()
                case .preOrderCheckout:
                    QueuePreOrderCheckoutView()
                case .arrival:
                    QueueArrivalConfirmView()
                case .history:
                    QueueHistoryView()
                }
            }
            .animation(.easeInOut(duration: 0.2), value: store.queueSubScreen)
        }
    }
}

private struct QueueDiscoveryView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var searchText: String = ""

    var body: some View {
        let p = store.palette
        let activeTicket = store.queueTickets.first { $0.status.isActive && $0.customerPhone == store.userPhone }
        let filtered = store.queueSessions.filter {
            searchText.isEmpty ||
            $0.name.localizedCaseInsensitiveContains(searchText) ||
            $0.area.localizedCaseInsensitiveContains(searchText)
        }

        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 6) {
                            Circle()
                                .fill(store.queueOfflineMode ? Color.orange : Color(hex: 0xC6FF42))
                                .frame(width: 8, height: 8)
                            Text(store.queueOfflineMode ? "OFFLINE SNAPSHOT" : "LIVE SMART QUEUE")
                                .font(.caption2.bold())
                                .foregroundColor(store.queueOfflineMode ? Color.orange : Color(hex: 0xC6FF42))
                        }
                        Text("Skip the wait")
                            .font(.title2.weight(.black))
                            .foregroundColor(p.textPrimary)
                    }
                    Spacer()
                    Button(action: { store.toggleQueueOfflineMode() }) {
                        Image(systemName: store.queueOfflineMode ? "wifi.slash" : "wifi")
                            .foregroundColor(store.queueOfflineMode ? .orange : p.textPrimary)
                    }
                    Button(action: { store.refreshQueueEstimates() }) {
                        Image(systemName: "arrow.clockwise")
                            .foregroundColor(p.textPrimary)
                    }
                    Button(action: { store.queueSubScreen = .history }) {
                        HStack(spacing: 4) {
                            Image(systemName: "clock.arrow.circlepath")
                            Text("History")
                        }
                        .font(.caption.bold())
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .background(p.surfaceElevated)
                        .clipShape(Capsule())
                    }
                }

                if let err = store.queueErrorMessage {
                    QueueErrorBanner(message: err) { store.queueErrorMessage = nil }
                }

                if let active = activeTicket {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("ACTIVE PASS • \(active.queueToken)")
                                    .font(.caption2.bold())
                                    .foregroundColor(p.primary)
                                Text("\(active.restaurantName) • #\(active.queuePosition) in line")
                                    .font(.headline.bold())
                                    .foregroundColor(p.textPrimary)
                                Text("Est. \(active.estimatedWaitMin)–\(active.estimatedWaitMax) mins • \(active.partySize) guests")
                                    .font(.caption)
                                    .foregroundColor(p.textSecondary)
                            }
                            Spacer()
                            Button("Open Pass") {
                                store.openQueueTicket(active.id)
                            }
                            .font(.caption.bold())
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(p.primary)
                            .foregroundColor(p.onPrimary)
                            .clipShape(Capsule())
                        }
                    }
                    .padding(14)
                    .background(p.surfaceElevated)
                    .overlay(RoundedRectangle(cornerRadius: 20).stroke(p.primary, lineWidth: 1.5))
                    .clipShape(RoundedRectangle(cornerRadius: 20))
                }

                HStack(spacing: 10) {
                    TextField("Search restaurants or area", text: $searchText)
                        .padding(10)
                        .background(p.surfaceElevated)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                        .foregroundColor(p.textPrimary)

                    HStack(spacing: 8) {
                        Button(action: { store.updateQueuePartySize(store.queuePartySize - 1) }) {
                            Image(systemName: "minus.circle.fill")
                        }
                        Text("\(store.queuePartySize)P")
                            .font(.subheadline.bold())
                            .foregroundColor(p.textPrimary)
                        Button(action: { store.updateQueuePartySize(store.queuePartySize + 1) }) {
                            Image(systemName: "plus.circle.fill")
                        }
                    }
                    .foregroundColor(p.primary)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 8)
                    .background(p.surfaceElevated)
                    .clipShape(Capsule())
                }

                Text("WAIT COMPARISON (\(store.queuePartySize) GUESTS)")
                    .font(.caption2.bold())
                    .foregroundColor(p.textSecondary)

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(store.queueSessions) { session in
                            let est = store.estimateWaitFor(restaurantId: session.id, partySize: store.queuePartySize)
                            Button(action: { store.openQueueDetails(restaurantId: session.id) }) {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(session.name)
                                        .font(.caption.bold())
                                        .foregroundColor(p.textPrimary)
                                    Text(est.formattedRange)
                                        .font(.headline.monospaced().bold())
                                        .foregroundColor(p.primary)
                                    Text("\(est.groupsAhead) ahead • \(est.matchingTablesFree)/\(est.matchingTablesTotal) free")
                                        .font(.caption2)
                                        .foregroundColor(p.textSecondary)
                                }
                                .padding(12)
                                .frame(width: 162, alignment: .leading)
                                .background(p.surfaceElevated)
                                .clipShape(RoundedRectangle(cornerRadius: 16))
                            }
                        }
                    }
                }

                if filtered.isEmpty {
                    VStack(spacing: 8) {
                        Text("No matching live queues")
                            .font(.headline)
                            .foregroundColor(p.textPrimary)
                        Button("Clear Search") { searchText = "" }
                            .foregroundColor(p.primary)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(24)
                    .background(p.surfaceElevated)
                    .clipShape(RoundedRectangle(cornerRadius: 20))
                } else {
                    ForEach(filtered) { session in
                        let est = store.estimateWaitFor(restaurantId: session.id, partySize: store.queuePartySize)
                        VStack(alignment: .leading, spacing: 10) {
                            HStack(spacing: 12) {
                                Image(session.imageName)
                                    .resizable()
                                    .scaledToFill()
                                    .frame(width: 68, height: 68)
                                    .clipShape(RoundedRectangle(cornerRadius: 14))

                                VStack(alignment: .leading, spacing: 3) {
                                    HStack {
                                        Text(session.name)
                                            .font(.headline.bold())
                                            .foregroundColor(p.textPrimary)
                                        Text(session.status.rawValue)
                                            .font(.caption2.bold())
                                            .padding(.horizontal, 6)
                                            .padding(.vertical, 2)
                                            .background(p.vegGreen.opacity(0.2))
                                            .foregroundColor(p.vegGreen)
                                            .clipShape(Capsule())
                                    }
                                    HStack(spacing: 3) {
                                        Text("\(session.area) • \(String(format: "%.1f", session.distanceKm)) km •")
                                        Image(systemName: "star.fill")
                                            .foregroundColor(.yellow)
                                        Text(String(format: "%.1f", session.rating))
                                    }
                                    .font(.caption)
                                    .foregroundColor(p.textSecondary)
                                    Text("Est. \(est.formattedRange) • \(est.groupsAhead) groups ahead")
                                        .font(.caption.bold())
                                        .foregroundColor(p.primary)
                                }
                            }

                            HStack(spacing: 10) {
                                Button("Live Details") {
                                    store.openQueueDetails(restaurantId: session.id)
                                }
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 9)
                                .overlay(Capsule().stroke(p.borderSubtle, lineWidth: 1))
                                .foregroundColor(p.textPrimary)

                                Button("Join Queue") {
                                    store.startJoinQueue(restaurantId: session.id)
                                }
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 9)
                                .background(p.primary)
                                .foregroundColor(p.onPrimary)
                                .clipShape(Capsule())
                                .disabled(store.queueOfflineMode || session.status != .open)
                            }
                            .font(.caption.bold())
                        }
                        .padding(14)
                        .background(p.surfaceElevated)
                        .clipShape(RoundedRectangle(cornerRadius: 22))
                    }
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct QueueRestaurantDetailsView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        let p = store.palette
        let session = store.queueSessions.first(where: { $0.id == store.selectedQueueRestaurantId }) ?? store.queueSessions[0]
        let tables = store.queueTables.filter { $0.restaurantId == session.id }
        let est = store.estimateWaitFor(restaurantId: session.id, partySize: store.queuePartySize)

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Button(action: { store.queueSubScreen = .discovery }) {
                    Label("Back to Queue Discovery", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }

                Image(session.imageName)
                    .resizable()
                    .scaledToFill()
                    .frame(height: 165)
                    .clipShape(RoundedRectangle(cornerRadius: 22))

                VStack(alignment: .leading, spacing: 4) {
                    Text(session.name)
                        .font(.title2.weight(.black))
                        .foregroundColor(p.textPrimary)
                    Text("\(session.branchName) • Avg turnover \(session.avgTurnoverMinutes) mins • Kitchen load \(session.activeKitchenOrders)/\(session.kitchenCapacityLimit)")
                        .font(.caption)
                        .foregroundColor(p.textSecondary)
                }

                VStack(alignment: .leading, spacing: 6) {
                    Text("ESTIMATED WAIT FOR \(store.queuePartySize) GUESTS")
                        .font(.caption2.bold())
                        .foregroundColor(p.textSecondary)
                    Text(est.formattedRange)
                        .font(.title.monospaced().weight(.black))
                        .foregroundColor(p.primary)
                    Text("\(est.groupsAhead) groups ahead • \(est.upcomingReservationsCount) upcoming bookings factored")
                        .font(.caption)
                        .foregroundColor(p.textSecondary)
                }
                .padding(14)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(p.surfaceElevated)
                .clipShape(RoundedRectangle(cornerRadius: 18))

                VStack(alignment: .leading, spacing: 8) {
                    Text("LIVE TABLE AVAILABILITY")
                        .font(.caption2.bold())
                        .foregroundColor(p.textSecondary)
                    ForEach(tables) { tbl in
                        HStack {
                            Text("\(tbl.tableCode) (\(tbl.seatingCapacity) seats)")
                                .font(.caption.bold())
                                .foregroundColor(p.textPrimary)
                            Spacer()
                            Text(tbl.status.rawValue)
                                .font(.caption)
                                .foregroundColor(tbl.status == .available ? p.vegGreen : p.textSecondary)
                        }
                    }
                }
                .padding(14)
                .background(p.surfaceElevated)
                .clipShape(RoundedRectangle(cornerRadius: 18))

                Text("Note: A virtual queue ticket does not guarantee an exact seating time.")
                    .font(.caption2)
                    .foregroundColor(p.textSecondary)

                Button("Join Virtual Queue") {
                    store.startJoinQueue(restaurantId: session.id)
                }
                .font(.headline.bold())
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(p.primary)
                .foregroundColor(p.onPrimary)
                .clipShape(Capsule())
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct JoinQueueFormView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var zone: SeatingZone = .any
    @State private var guestName: String = ""
    @State private var guestPhone: String = ""
    @State private var notes: String = ""

    var body: some View {
        let p = store.palette
        let session = store.queueSessions.first(where: { $0.id == store.selectedQueueRestaurantId }) ?? store.queueSessions[0]
        let est = store.estimateWaitFor(restaurantId: session.id, partySize: store.queuePartySize)

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Button(action: { store.queueSubScreen = .details }) {
                    Label("Back", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }

                Text("Join \(session.name)")
                    .font(.title2.weight(.black))
                    .foregroundColor(p.textPrimary)

                if let err = store.queueErrorMessage {
                    QueueErrorBanner(message: err) { store.queueErrorMessage = nil }
                }

                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text("Party Size: \(store.queuePartySize) Guests")
                            .font(.headline)
                            .foregroundColor(p.textPrimary)
                        Spacer()
                        Button("-") { store.updateQueuePartySize(store.queuePartySize - 1) }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(p.surface)
                            .clipShape(Circle())
                        Button("+") { store.updateQueuePartySize(store.queuePartySize + 1) }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(p.primary)
                            .foregroundColor(p.onPrimary)
                            .clipShape(Circle())
                    }

                    Picker("Seating Zone", selection: $zone) {
                        ForEach(SeatingZone.allCases) { z in
                            Text(z.rawValue).tag(z)
                        }
                    }
                    .pickerStyle(.segmented)

                    TextField("Guest Name (\(store.userName))", text: $guestName)
                        .padding(10)
                        .background(p.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 12))

                    TextField("Phone (\(store.userPhone))", text: $guestPhone)
                        .padding(10)
                        .background(p.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 12))

                    TextField("Special seating / high-chair note", text: $notes)
                        .padding(10)
                        .background(p.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }
                .padding(14)
                .background(p.surfaceElevated)
                .clipShape(RoundedRectangle(cornerRadius: 20))

                VStack(alignment: .leading, spacing: 4) {
                    Text("Estimated Wait: \(est.formattedRange) (\(est.groupsAhead) groups ahead)")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                    Text("You will receive live push notifications whenever your turn approaches or your wait estimate updates.")
                        .font(.caption2)
                        .foregroundColor(p.textSecondary)
                }
                .padding(14)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(p.surfaceElevated)
                .clipShape(RoundedRectangle(cornerRadius: 16))

                Button("Confirm & Issue Queue Token") {
                    store.joinVirtualQueue(
                        restaurantId: session.id,
                        partySize: store.queuePartySize,
                        zone: zone,
                        guestName: guestName.isEmpty ? store.userName : guestName,
                        guestPhone: guestPhone.isEmpty ? store.userPhone : guestPhone,
                        notes: notes
                    )
                }
                .font(.headline.bold())
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(p.primary)
                .foregroundColor(p.onPrimary)
                .clipShape(Capsule())
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct VirtualQueueTicketView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        let p = store.palette
        let ticket = store.queueTickets.first(where: { $0.id == store.selectedQueueTicketId }) ?? store.queueTickets.first

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Button(action: { store.queueSubScreen = .discovery }) {
                    Label("Smart Queue Discovery", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }

                if let ticket {
                    let progress: Double = switch ticket.status {
                    case .seated, .arrivalConfirmed: 1.0
                    case .called: 0.92
                    case .waiting: min(0.88, max(0.25, 1.0 - Double(ticket.queuePosition) * 0.18))
                    case .requested: 0.15
                    default: 0.0
                    }

                    if ticket.status == .called {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("TABLE \(ticket.assignedTableCode ?? "READY") IS WAITING!")
                                .font(.caption.bold())
                                .foregroundColor(Color(hex: 0xC6FF42))
                            Text("Confirm arrival within \(ticket.arrivalMinutesLeft ?? 10) mins.")
                                .font(.caption)
                                .foregroundColor(p.textPrimary)
                            Button("Confirm Arrival Now") {
                                store.queueSubScreen = .arrival
                            }
                            .font(.caption.bold())
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(p.primary)
                            .foregroundColor(p.onPrimary)
                            .clipShape(Capsule())
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(p.surfaceElevated)
                        .overlay(RoundedRectangle(cornerRadius: 18).stroke(Color(hex: 0xC6FF42), lineWidth: 1.5))
                        .clipShape(RoundedRectangle(cornerRadius: 18))
                    }

                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text(ticket.status.rawValue.uppercased())
                                .font(.caption2.bold())
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(p.primary.opacity(0.2))
                                .foregroundColor(p.primary)
                                .clipShape(Capsule())
                            Spacer()
                            Text(ticket.restaurantName)
                                .font(.caption.bold())
                                .foregroundColor(p.textSecondary)
                        }

                        Text(ticket.queueToken)
                            .font(.system(size: 40, weight: .black, design: .monospaced))
                            .foregroundColor(p.textPrimary)

                        Text("\(ticket.partySize) Guests • \(ticket.seatingPreference.rawValue) • \(ticket.customerName)")
                            .font(.caption)
                            .foregroundColor(p.textSecondary)

                        if ticket.status.isActive {
                            ProgressView(value: progress)
                                .tint(p.primary)
                            HStack {
                                Text("Position #\(ticket.queuePosition)")
                                    .font(.caption.bold())
                                    .foregroundColor(p.textPrimary)
                                Spacer()
                                Text("Est. \(ticket.estimatedWaitMin)–\(ticket.estimatedWaitMax) mins")
                                    .font(.caption.bold())
                                    .foregroundColor(p.primary)
                            }
                        }

                        if let po = ticket.preOrderOrderNumber {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Pre-Order \(po) • \(formatINR(ticket.preOrderTotalInr))")
                                    .font(.caption.bold())
                                    .foregroundColor(p.vegGreen)
                                Text(ticket.preOrderState?.rawValue ?? "Synced with kitchen")
                                    .font(.caption2)
                                    .foregroundColor(p.textSecondary)
                            }
                            .padding(10)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(p.vegGreen.opacity(0.12))
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                        }

                        HStack(spacing: 10) {
                            Button(ticket.preOrderOrderNumber == nil ? "Pre-Order Food" : "Edit Pre-Order") {
                                store.queueSubScreen = .preOrderMenu
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .background(p.primary)
                            .foregroundColor(p.onPrimary)
                            .clipShape(Capsule())
                            .disabled(!ticket.status.isActive)

                            Button("Refresh") {
                                store.refreshQueueEstimates()
                            }
                            .padding(.horizontal, 14)
                            .padding(.vertical, 10)
                            .overlay(Capsule().stroke(p.borderSubtle, lineWidth: 1))
                            .foregroundColor(p.textPrimary)
                        }
                        .font(.caption.bold())

                        if store.canTransitionQueueTicket(from: ticket.status, to: .cancelled) {
                            Button("Cancel Queue Ticket") {
                                store.cancelQueueTicket(ticket.id)
                            }
                            .font(.caption.bold())
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 9)
                            .foregroundColor(.red)
                        }
                    }
                    .padding(18)
                    .background(p.surfaceElevated)
                    .overlay(RoundedRectangle(cornerRadius: 24).stroke(p.primary.opacity(0.5), lineWidth: 1.5))
                    .clipShape(RoundedRectangle(cornerRadius: 24))

                    if ticket.status.isActive {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("HOST DESK PREVIEW (STAFF ACTION)")
                                .font(.caption2.bold())
                                .foregroundColor(p.textSecondary)
                            Button(ticket.status == .waiting ? "Host Preview: Call Party & Assign Table" : "Host Preview: Mark Party Seated") {
                                store.hostPreviewAdvanceTicket(ticket.id)
                            }
                            .font(.caption.bold())
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .overlay(Capsule().stroke(p.borderSubtle, lineWidth: 1))
                            .foregroundColor(p.textPrimary)
                        }
                        .padding(14)
                        .background(p.surfaceElevated)
                        .clipShape(RoundedRectangle(cornerRadius: 18))
                    }
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct QueuePreOrderMenuView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var search: String = ""

    var body: some View {
        let p = store.palette
        let ticket = store.queueTickets.first(where: { $0.id == store.selectedQueueTicketId }) ?? store.queueTickets[0]
        let items = DineLoopSeedData.menuItems.filter {
            $0.restaurantId == ticket.restaurantId &&
            (search.isEmpty || $0.name.localizedCaseInsensitiveContains(search))
        }
        let cartCount = store.preOrderCart.reduce(0) { $0 + $1.quantity }

        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Button(action: { store.queueSubScreen = .ticket }) {
                    Label("Back to Ticket \(ticket.queueToken)", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }

                Text("Pre-Order While Waiting")
                    .font(.title2.weight(.black))
                    .foregroundColor(p.textPrimary)

                TextField("Search menu dishes", text: $search)
                    .padding(10)
                    .background(p.surfaceElevated)
                    .clipShape(RoundedRectangle(cornerRadius: 14))

                ForEach(items) { item in
                    HStack(spacing: 12) {
                        Image(item.imageName)
                            .resizable()
                            .scaledToFill()
                            .frame(width: 60, height: 60)
                            .clipShape(RoundedRectangle(cornerRadius: 12))

                        VStack(alignment: .leading, spacing: 2) {
                            Text(item.name).font(.subheadline.bold()).foregroundColor(p.textPrimary)
                            Text(formatINR(item.price)).font(.caption.bold()).foregroundColor(p.primary)
                        }
                        Spacer()
                        Button("+ Add") {
                            store.addPreOrderItem(item)
                        }
                        .font(.caption.bold())
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                        .background(p.primary)
                        .foregroundColor(p.onPrimary)
                        .clipShape(Capsule())
                    }
                    .padding(12)
                    .background(p.surfaceElevated)
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                }

                if cartCount > 0 {
                    Button("Review Pre-Order Cart (\(cartCount)) →") {
                        store.queueSubScreen = .preOrderCheckout
                    }
                    .font(.headline.bold())
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(p.primary)
                    .foregroundColor(p.onPrimary)
                    .clipShape(Capsule())
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct QueuePreOrderCheckoutView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var paymentMethod: String = "UPI"
    @State private var instructions: String = ""

    var body: some View {
        let p = store.palette
        let ticket = store.queueTickets.first(where: { $0.id == store.selectedQueueTicketId }) ?? store.queueTickets[0]
        let subtotal = store.preOrderCart.reduce(0) { $0 + ($1.menuItem.price * $1.quantity) }
        let gst = Int((Double(subtotal) * 0.05).rounded())
        let total = subtotal + gst

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Button(action: { store.queueSubScreen = .preOrderMenu }) {
                    Label("Back to Menu", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }

                Text("Pre-Order Checkout")
                    .font(.title2.weight(.black))
                    .foregroundColor(p.textPrimary)

                if let err = store.queueErrorMessage {
                    QueueErrorBanner(message: err) { store.queueErrorMessage = nil }
                }

                if store.preOrderCart.isEmpty {
                    Text("Pre-order cart is empty.")
                        .foregroundColor(p.textSecondary)
                } else {
                    ForEach(store.preOrderCart) { line in
                        HStack {
                            VStack(alignment: .leading) {
                                Text(line.menuItem.name).font(.subheadline.bold()).foregroundColor(p.textPrimary)
                                Text(formatINR(line.menuItem.price * line.quantity)).font(.caption).foregroundColor(p.primary)
                            }
                            Spacer()
                            HStack(spacing: 10) {
                                Button("-") { store.updatePreOrderCartQty(itemId: line.menuItem.id, delta: -1) }
                                Text("\(line.quantity)").bold()
                                Button("+") { store.updatePreOrderCartQty(itemId: line.menuItem.id, delta: 1) }
                            }
                        }
                        .padding(12)
                        .background(p.surfaceElevated)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }

                    TextField("Kitchen note (spice level, allergy)", text: $instructions)
                        .padding(10)
                        .background(p.surfaceElevated)
                        .clipShape(RoundedRectangle(cornerRadius: 12))

                    Picker("Payment", selection: $paymentMethod) {
                        Text("UPI").tag("UPI")
                        Text("Card").tag("Card")
                        Text("Pay at Table").tag("Pay at Table")
                    }
                    .pickerStyle(.segmented)

                    VStack(spacing: 6) {
                        HStack { Text("Subtotal"); Spacer(); Text(formatINR(subtotal)) }
                        HStack { Text("GST (5%)"); Spacer(); Text(formatINR(gst)) }
                        HStack { Text("Total").bold(); Spacer(); Text(formatINR(total)).bold().foregroundColor(p.primary) }
                    }
                    .font(.subheadline)
                    .padding(14)
                    .background(p.surfaceElevated)
                    .clipShape(RoundedRectangle(cornerRadius: 16))

                    Button("Place Pre-Order • \(formatINR(total))") {
                        store.submitQueuePreOrder(ticketId: ticket.id, paymentMethod: paymentMethod, instructions: instructions)
                    }
                    .font(.headline.bold())
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(p.primary)
                    .foregroundColor(p.onPrimary)
                    .clipShape(Capsule())
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct QueueArrivalConfirmView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        let p = store.palette
        let ticket = store.queueTickets.first(where: { $0.id == store.selectedQueueTicketId }) ?? store.queueTickets[0]

        VStack(spacing: 16) {
            HStack {
                Button(action: { store.queueSubScreen = .ticket }) {
                    Label("Ticket", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }
                Spacer()
            }

            VStack(spacing: 10) {
                Image(systemName: "checkmark.seal.fill")
                    .font(.system(size: 46))
                    .foregroundColor(Color(hex: 0xC6FF42))
                Text("Table \(ticket.assignedTableCode ?? "Ready") Assigned")
                    .font(.title2.weight(.black))
                    .foregroundColor(p.textPrimary)
                Text("\(ticket.restaurantName) • Token \(ticket.queueToken) (\(ticket.partySize) guests)")
                    .font(.caption)
                    .foregroundColor(p.textSecondary)
                Text("Arrival grace window: \(ticket.arrivalMinutesLeft ?? 10) mins remaining")
                    .font(.caption.bold())
                    .foregroundColor(Color(hex: 0xC6FF42))
            }
            .padding(22)
            .frame(maxWidth: .infinity)
            .background(p.surfaceElevated)
            .clipShape(RoundedRectangle(cornerRadius: 24))

            Spacer()

            Button("I'm Here — Confirm Arrival") {
                store.confirmQueueArrival(ticket.id)
            }
            .font(.headline.bold())
            .frame(maxWidth: .infinity)
            .padding(.vertical, 14)
            .background(p.primary)
            .foregroundColor(p.onPrimary)
            .clipShape(Capsule())
        }
        .padding(16)
        .background(p.background.ignoresSafeArea())
    }
}

private struct QueueHistoryView: View {
    @EnvironmentObject var store: DineLoopStore

    var body: some View {
        let p = store.palette
        let sorted = store.queueTickets.sorted { $0.joinedAt > $1.joinedAt }

        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Button(action: { store.queueSubScreen = .discovery }) {
                    Label("Back to Smart Queue", systemImage: "chevron.left")
                        .font(.subheadline.bold())
                        .foregroundColor(p.primary)
                }

                Text("Queue History")
                    .font(.title2.weight(.black))
                    .foregroundColor(p.textPrimary)

                ForEach(sorted) { qt in
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("\(qt.queueToken) • \(qt.restaurantName)")
                                .font(.subheadline.bold())
                                .foregroundColor(p.textPrimary)
                            Text("\(qt.partySize) Guests • \(qt.status.rawValue)")
                                .font(.caption)
                                .foregroundColor(p.textSecondary)
                        }
                        Spacer()
                        Button(qt.status.isActive ? "View" : "Re-Join") {
                            if qt.status.isActive {
                                store.openQueueTicket(qt.id)
                            } else {
                                store.startJoinQueue(restaurantId: qt.restaurantId)
                            }
                        }
                        .font(.caption.bold())
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(p.primary.opacity(0.18))
                        .foregroundColor(p.primary)
                        .clipShape(Capsule())
                    }
                    .padding(12)
                    .background(p.surfaceElevated)
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                }
            }
            .padding(16)
        }
        .background(p.background.ignoresSafeArea())
    }
}

private struct QueueErrorBanner: View {
    let message: String
    let onDismiss: () -> Void

    var body: some View {
        HStack {
            Image(systemName: "exclamationmark.triangle.fill")
                .foregroundColor(.red)
            Text(message)
                .font(.caption.bold())
                .foregroundColor(.red)
            Spacer()
            Button(action: onDismiss) {
                Image(systemName: "xmark")
                    .foregroundColor(.red)
            }
        }
        .padding(12)
        .background(Color.red.opacity(0.14))
        .clipShape(RoundedRectangle(cornerRadius: 14))
    }
}

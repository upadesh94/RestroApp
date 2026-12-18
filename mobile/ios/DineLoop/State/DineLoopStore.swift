import Foundation
import SwiftUI

@MainActor
final class DineLoopStore: ObservableObject {
    @Published var isDarkTheme: Bool = true
    @Published var showOnboarding: Bool = false
    @Published var userName: String = "Alex Sharma"
    @Published var userPhone: String = "+91 98765 43210"
    @Published var isGuest: Bool = false
    @Published var pointsBalance: Int = 440
    @Published var currentTab: DineLoopTab = .explore
    @Published var activeRestaurant: Restaurant = DineLoopSeedData.restaurants[0]
    @Published var activeTableCode: String = "T-04"
    @Published var activeTableToken: String = "emb-t04-7x8q"
    @Published var selectedCategory: String = "All"
    @Published var searchQuery: String = ""
    @Published var vegOnly: Bool = false
    @Published var favorites: Set<String> = ["item-spicy-chicken", "item-iced-latte"]
    @Published var participants: [TableParticipant] = DineLoopSeedData.initialParticipants
    @Published var activeParticipantId: String = "p-alex"
    @Published var cart: [CartItem] = []
    @Published var appliedCouponCode: String? = nil
    @Published var splitMode: SplitMode = .combined
    @Published var coupons: [Coupon] = DineLoopSeedData.initialCoupons
    @Published var pointsLedger: [PointsTransaction] = DineLoopSeedData.initialPointsLedger
    @Published var activeOrder: DineLoopOrder? = nil
    @Published var pastOrders: [DineLoopOrder] = []
    @Published var customizingItem: MenuItem? = nil
    @Published var toastMessage: String? = nil

    @Published var queueSubScreen: SmartQueueSubScreen = .discovery
    @Published var selectedQueueRestaurantId: String = "rest-ember"
    @Published var queuePartySize: Int = 2
    @Published var queueSessions: [RestaurantQueueSession] = DineLoopSeedData.initialQueueSessions
    @Published var queueTables: [QueueTableSlot] = DineLoopSeedData.initialQueueTables
    @Published var queueTickets: [VirtualQueueTicket] = DineLoopSeedData.initialQueueTickets
    @Published var selectedQueueTicketId: String? = "qt-seed-active"
    @Published var preOrderCart: [QueuePreOrderLine] = []
    @Published var queueOfflineMode: Bool = false
    @Published var queueErrorMessage: String? = nil

    var palette: DineLoopPalette {
        isDarkTheme ? .emberDark : .creamEspresso
    }

    init() {
        let burger = DineLoopSeedData.menuItems[0]
        let fries = DineLoopSeedData.menuItems[1]
        cart = [
            CartItem(
                id: "c-1",
                menuItem: burger,
                restaurantName: "Ember & Bun",
                unitPrice: 419,
                quantity: 1,
                selectedOptions: ["Regular", "Add Cheddar Cheese", "Add Smoked Bacon"],
                specialNote: "",
                addedByName: "Alex (You)"
            ),
            CartItem(
                id: "c-2",
                menuItem: fries,
                restaurantName: "Ember & Bun",
                unitPrice: 179,
                quantity: 1,
                selectedOptions: [],
                specialNote: "",
                addedByName: "Priya"
            )
        ]
    }

    func toggleTheme() {
        isDarkTheme.toggle()
    }

    func openRestaurantMenu(_ restaurant: Restaurant, matchTheme: Bool = false) {
        activeRestaurant = restaurant
        activeTableCode = restaurant.defaultTableCode
        activeTableToken = restaurant.defaultTableToken
        if matchTheme {
            isDarkTheme = restaurant.prefersDark
        }
        currentTab = .menu
        toastMessage = "Opened \(restaurant.name) • Table \(restaurant.defaultTableCode)"
    }

    func addParticipant(name: String) {
        let clean = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty else { return }
        let p = TableParticipant(id: UUID().uuidString, name: clean, initials: String(clean.prefix(2)).uppercased())
        participants.append(p)
        activeParticipantId = p.id
        toastMessage = "\(clean) joined Table \(activeTableCode)"
    }

    func addToCart(item: MenuItem, unitPrice: Int, quantity: Int, options: [String], note: String) {
        let who = participants.first(where: { $0.id == activeParticipantId })?.name ?? "Alex (You)"
        let restName = DineLoopSeedData.restaurants.first(where: { $0.id == item.restaurantId })?.name ?? "DineLoop"
        cart.append(
            CartItem(
                id: UUID().uuidString,
                menuItem: item,
                restaurantName: restName,
                unitPrice: unitPrice,
                quantity: quantity,
                selectedOptions: options,
                specialNote: note,
                addedByName: who
            )
        )
        customizingItem = nil
        toastMessage = "Added \(item.name) (\(who))"
    }

    func updateCartQty(id: String, delta: Int) {
        guard let idx = cart.firstIndex(where: { $0.id == id }) else { return }
        cart[idx].quantity += delta
        if cart[idx].quantity <= 0 {
            cart.remove(at: idx)
        }
    }

    func applyCoupon(code: String) {
        let upper = code.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        let subtotal = cart.reduce(0) { $0 + $1.unitPrice * $1.quantity }
        guard let found = coupons.first(where: { $0.code == upper && !$0.isUsed }) else {
            toastMessage = "Coupon \(upper) invalid or already used"
            return
        }
        guard subtotal >= found.minBill else {
            toastMessage = "Minimum bill ₹\(found.minBill) required for \(upper)"
            return
        }
        appliedCouponCode = found.code
        toastMessage = "Applied \(found.code)!"
    }

    func placeOrder(channel: OrderingChannel, paymentMethod: String) {
        guard !cart.isEmpty else { return }
        let subtotal = cart.reduce(0) { $0 + $1.unitPrice * $1.quantity }
        let cpn = appliedCouponCode.flatMap { code in coupons.first(where: { $0.code == code && !$0.isUsed }) }
        var discount = 0
        if let cpn, subtotal >= cpn.minBill {
            if let pct = cpn.discountPct {
                discount = min(cpn.maxDiscount, Int((Double(subtotal) * Double(pct) / 100.0).rounded()))
            } else if let flat = cpn.flatDiscount {
                discount = flat
            }
        }
        let taxable = max(0, subtotal - discount)
        let gst = Int((Double(taxable) * 0.05).rounded())
        let total = taxable + gst
        let num = "DL-\(Int.random(in: 1000...9999))"

        let order = DineLoopOrder(
            id: UUID().uuidString,
            orderNumber: num,
            restaurantName: activeRestaurant.name,
            tableCode: channel == .dineIn ? activeTableCode : nil,
            channel: channel,
            status: .sentToKitchen,
            items: cart,
            subtotal: subtotal,
            discount: discount,
            gst: gst,
            total: total,
            paymentMethod: paymentMethod,
            splitMode: splitMode
        )

        let earned = max(10, total / 20)
        cart = []
        appliedCouponCode = nil
        activeOrder = order
        pastOrders.insert(order, at: 0)
        pointsBalance += earned
        pointsLedger.insert(
            PointsTransaction(id: UUID().uuidString, title: "Order \(num)", restaurantName: activeRestaurant.name, pointsDelta: earned, timeAgo: "Just now"),
            at: 0
        )
        if let cpn, let cIdx = coupons.firstIndex(where: { $0.id == cpn.id }) {
            coupons[cIdx].isUsed = true
        }
        toastMessage = "Order \(num) sent to kitchen!"
    }

    func advanceActiveOrderStatus() {
        guard var order = activeOrder else { return }
        let all = OrderStatus.allCases
        if let idx = all.firstIndex(of: order.status), idx + 1 < all.count {
            order.status = all[idx + 1]
            activeOrder = order
            toastMessage = "Kitchen update: \(order.status.rawValue)"
        }
    }

    func canTransitionQueueTicket(from: SmartQueueTicketStatus, to: SmartQueueTicketStatus) -> Bool {
        switch from {
        case .requested: return [.waiting, .rejected, .cancelled, .expired].contains(to)
        case .waiting: return [.called, .cancelled, .expired].contains(to)
        case .called: return [.arrivalConfirmed, .seated, .noShow, .cancelled].contains(to)
        case .arrivalConfirmed: return [.seated, .noShow, .cancelled].contains(to)
        default: return false
        }
    }

    func estimateWaitFor(restaurantId: String, partySize: Int, selfTicketId: String? = nil) -> QueueWaitEstimate {
        let session = queueSessions.first(where: { $0.id == restaurantId }) ?? queueSessions[0]
        let tables = queueTables.filter { $0.restaurantId == session.id }
        let matching = tables.filter { $0.seatingCapacity >= partySize }
        let pool = matching.isEmpty ? tables : matching
        let freeTables = pool.filter { $0.status == .available }
        let occupiedTables = pool.filter { $0.status == .occupied || $0.status == .billRequested }

        let active = queueTickets
            .filter { $0.restaurantId == session.id && $0.status.isActive && $0.id != selfTicketId }
            .sorted { $0.joinedAt < $1.joinedAt }

        let selfTicket = selfTicketId.flatMap { id in queueTickets.first(where: { $0.id == id }) }
        let groupsAhead: Int = active.filter { t in
            let isBefore = selfTicket.map { t.joinedAt < $0.joinedAt } ?? true
            let compatible = t.partySize <= partySize + 2 || partySize <= t.partySize + 2
            return isBefore && compatible
        }.count

        let upcomingReservations = DineLoopSeedData.upcomingReservationsByRestaurant[session.id] ?? 0
        let turnover = max(15, session.avgTurnoverMinutes)
        let effectiveFreeSlots = max(0, freeTables.count - upcomingReservations)

        if effectiveFreeSlots > groupsAhead {
            return QueueWaitEstimate(
                minWaitMinutes: 0,
                maxWaitMinutes: 5,
                groupsAhead: groupsAhead,
                matchingTablesFree: freeTables.count,
                matchingTablesTotal: pool.count,
                upcomingReservationsCount: upcomingReservations
            )
        }

        let remainingPerTable = occupiedTables.map { tbl in
            tbl.status == .billRequested ? 6 : max(5, turnover - tbl.occupiedMinutesElapsed)
        }.sorted()

        let effectiveDepth = max(0, groupsAhead - effectiveFreeSlots)
        let poolSize = max(1, pool.count)
        let cycleCount = effectiveDepth / poolSize
        let slotIndex = effectiveDepth % poolSize
        let nextReleaseWait = slotIndex < remainingPerTable.count ? remainingPerTable[slotIndex] : Int(Double(turnover) * 0.6)
        let partyPenalty = partySize >= 6 ? 5 : 0
        let reservationPressure = upcomingReservations * 4
        let base = nextReleaseWait + (cycleCount * turnover) + partyPenalty + reservationPressure

        let minWait = min(180, max(3, Int(Double(base) * 0.8)))
        let maxWait = min(200, max(minWait + 5, Int(ceil(Double(base) * 1.2))))

        return QueueWaitEstimate(
            minWaitMinutes: minWait,
            maxWaitMinutes: maxWait,
            groupsAhead: groupsAhead,
            matchingTablesFree: freeTables.count,
            matchingTablesTotal: pool.count,
            upcomingReservationsCount: upcomingReservations
        )
    }

    func updateQueuePartySize(_ size: Int) {
        queuePartySize = min(12, max(1, size))
    }

    func openQueueDetails(restaurantId: String) {
        selectedQueueRestaurantId = restaurantId
        queueErrorMessage = nil
        queueSubScreen = .details
    }

    func startJoinQueue(restaurantId: String) {
        selectedQueueRestaurantId = restaurantId
        queueErrorMessage = nil
        queueSubScreen = .join
    }

    func openQueueTicket(_ ticketId: String) {
        selectedQueueTicketId = ticketId
        queueErrorMessage = nil
        queueSubScreen = .ticket
    }

    func toggleQueueOfflineMode() {
        queueOfflineMode.toggle()
        toastMessage = queueOfflineMode ? "Offline cached queue snapshot shown" : "Live queue stream restored"
    }

    func refreshQueueEstimates() {
        recalculateActiveTickets()
        queueErrorMessage = nil
        toastMessage = "Wait times updated from table releases"
    }

    func joinVirtualQueue(restaurantId: String, partySize: Int, zone: SeatingZone, guestName: String, guestPhone: String, notes: String) {
        guard !queueOfflineMode else {
            queueErrorMessage = "Cannot join queue while offline. Reconnect to continue."
            return
        }
        guard let session = queueSessions.first(where: { $0.id == restaurantId }) else {
            queueErrorMessage = "Restaurant queue unavailable."
            return
        }
        guard session.status == .open else {
            queueErrorMessage = "\(session.name) queue is currently paused by the host."
            return
        }
        let cleanPhone = guestPhone.trimmingCharacters(in: .whitespacesAndNewlines)
        if let existing = queueTickets.first(where: { $0.restaurantId == restaurantId && $0.customerPhone == cleanPhone && $0.status.isActive }) {
            selectedQueueTicketId = existing.id
            queueSubScreen = .ticket
            toastMessage = "Active ticket \(existing.queueToken) opened"
            return
        }

        let cleanParty = min(12, max(1, partySize))
        let est = estimateWaitFor(restaurantId: restaurantId, partySize: cleanParty)
        let prefix = String(session.name.prefix(1)).uppercased()
        let token = "\(prefix)-\(106 + queueTickets.count)"

        let ticket = VirtualQueueTicket(
            id: UUID().uuidString,
            restaurantId: session.id,
            restaurantName: session.name,
            queueToken: token,
            customerName: guestName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? userName : guestName,
            customerPhone: cleanPhone.isEmpty ? userPhone : cleanPhone,
            partySize: cleanParty,
            seatingPreference: zone,
            status: .waiting,
            queuePosition: est.groupsAhead + 1,
            estimatedWaitMin: est.minWaitMinutes,
            estimatedWaitMax: est.maxWaitMinutes,
            joinedAt: Date(),
            notes: notes.trimmingCharacters(in: .whitespacesAndNewlines)
        )
        queueTickets.append(ticket)
        recalculateActiveTickets()
        queuePartySize = cleanParty
        selectedQueueTicketId = ticket.id
        queueErrorMessage = nil
        queueSubScreen = .ticket
        toastMessage = "Issued \(token) • Est. \(est.formattedRange)"
    }

    func cancelQueueTicket(_ ticketId: String) {
        guard let idx = queueTickets.firstIndex(where: { $0.id == ticketId }) else { return }
        guard canTransitionQueueTicket(from: queueTickets[idx].status, to: .cancelled) else {
            queueErrorMessage = "Cannot cancel ticket in \(queueTickets[idx].status.rawValue) state."
            return
        }
        let code = queueTickets[idx].queueToken
        queueTickets[idx].status = .cancelled
        queueTickets[idx].queuePosition = 0
        recalculateActiveTickets()
        toastMessage = "Ticket \(code) cancelled. Queue updated."
    }

    func confirmQueueArrival(_ ticketId: String) {
        guard let idx = queueTickets.firstIndex(where: { $0.id == ticketId }) else { return }
        guard canTransitionQueueTicket(from: queueTickets[idx].status, to: .arrivalConfirmed) else {
            queueErrorMessage = "Arrival check-in opens once your table is called."
            return
        }
        queueTickets[idx].status = .arrivalConfirmed
        queueSubScreen = .ticket
        toastMessage = "Arrival confirmed at host desk!"
    }

    func hostPreviewAdvanceTicket(_ ticketId: String) {
        guard let idx = queueTickets.firstIndex(where: { $0.id == ticketId }) else { return }
        let current = queueTickets[idx].status
        let nextStatus: SmartQueueTicketStatus = switch current {
        case .requested: .waiting
        case .waiting: .called
        case .called, .arrivalConfirmed: .seated
        default: current
        }
        guard canTransitionQueueTicket(from: current, to: nextStatus) else { return }

        let session = queueSessions.first(where: { $0.id == queueTickets[idx].restaurantId })
        let tableCode = queueTables.first(where: { $0.restaurantId == queueTickets[idx].restaurantId && $0.seatingCapacity >= queueTickets[idx].partySize })?.tableCode ?? "T-04"

        if nextStatus == .called {
            queueTickets[idx].status = .called
            queueTickets[idx].assignedTableCode = tableCode
            queueTickets[idx].arrivalMinutesLeft = session?.arrivalGraceMinutes ?? 10
            queueSubScreen = .arrival
            toastMessage = "Push Alert: Table \(tableCode) ready for \(queueTickets[idx].queueToken)!"
        } else if nextStatus == .seated {
            queueTickets[idx].status = .seated
            queueTickets[idx].queuePosition = 0
            if queueTickets[idx].preOrderState != nil {
                queueTickets[idx].preOrderState = .sentToKds
            }
            toastMessage = "\(queueTickets[idx].queueToken) seated at \(tableCode)!"
        } else {
            queueTickets[idx].status = nextStatus
        }
        recalculateActiveTickets()
    }

    func addPreOrderItem(_ item: MenuItem) {
        if let idx = preOrderCart.firstIndex(where: { $0.menuItem.id == item.id }) {
            preOrderCart[idx].quantity += 1
        } else {
            preOrderCart.append(QueuePreOrderLine(id: item.id, menuItem: item, quantity: 1))
        }
        toastMessage = "Added \(item.name) to queue pre-order"
    }

    func updatePreOrderCartQty(itemId: String, delta: Int) {
        guard let idx = preOrderCart.firstIndex(where: { $0.menuItem.id == itemId }) else { return }
        preOrderCart[idx].quantity += delta
        if preOrderCart[idx].quantity <= 0 {
            preOrderCart.remove(at: idx)
        }
    }

    func submitQueuePreOrder(ticketId: String, paymentMethod: String, instructions: String) {
        guard !preOrderCart.isEmpty else {
            queueErrorMessage = "Add at least one dish before checkout."
            return
        }
        guard let tIdx = queueTickets.firstIndex(where: { $0.id == ticketId }) else { return }
        if let sIdx = queueSessions.firstIndex(where: { $0.id == queueTickets[tIdx].restaurantId }) {
            if queueSessions[sIdx].activeKitchenOrders >= queueSessions[sIdx].kitchenCapacityLimit {
                queueErrorMessage = "Kitchen is at capacity. Pre-orders temporarily held."
                return
            }
            queueSessions[sIdx].activeKitchenOrders += 1
        }
        let subtotal = preOrderCart.reduce(0) { $0 + ($1.menuItem.price * $1.quantity) }
        let gst = Int((Double(subtotal) * 0.05).rounded())
        let total = subtotal + gst
        let code = "PO-\(Int.random(in: 1000...9999))"

        queueTickets[tIdx].preOrderOrderNumber = code
        queueTickets[tIdx].preOrderTotalInr = total
        queueTickets[tIdx].preOrderState = (queueTickets[tIdx].status == .called || queueTickets[tIdx].status == .arrivalConfirmed) ? .sentToKds : .queuedForKitchen
        if !instructions.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            queueTickets[tIdx].notes += " • Pre-order: \(instructions)"
        }
        preOrderCart = []
        queueErrorMessage = nil
        queueSubScreen = .ticket
        toastMessage = "Pre-order \(code) (\(formatINR(total)) via \(paymentMethod)) synced with KDS!"
    }

    private func recalculateActiveTickets() {
        for idx in queueTickets.indices {
            guard queueTickets[idx].status.isActive else { continue }
            let restId = queueTickets[idx].restaurantId
            let ordered = queueTickets
                .filter { $0.restaurantId == restId && $0.status.isActive }
                .sorted { $0.joinedAt < $1.joinedAt }
            let pos = max(1, (ordered.firstIndex(where: { $0.id == queueTickets[idx].id }) ?? 0) + 1)
            let est = estimateWaitFor(restaurantId: restId, partySize: queueTickets[idx].partySize, selfTicketId: queueTickets[idx].id)
            queueTickets[idx].queuePosition = pos
            if queueTickets[idx].status == .called || queueTickets[idx].status == .arrivalConfirmed {
                queueTickets[idx].estimatedWaitMin = 0
                queueTickets[idx].estimatedWaitMax = 2
            } else {
                queueTickets[idx].estimatedWaitMin = est.minWaitMinutes
                queueTickets[idx].estimatedWaitMax = est.maxWaitMinutes
            }
        }
    }
}

import Foundation

enum DineLoopTab: String, CaseIterable {
    case explore = "Explore"
    case queue = "Queue"
    case menu = "Menu"
    case cart = "Cart"
    case rewards = "Rewards"
    case profile = "Profile"
}

enum SmartQueueSubScreen: String, CaseIterable {
    case discovery
    case details
    case join
    case ticket
    case preOrderMenu
    case preOrderCheckout
    case arrival
    case history
}

enum SmartQueueSessionStatus: String {
    case open = "OPEN"
    case paused = "PAUSED"
    case closed = "CLOSED"
}

enum SmartQueueTicketStatus: String, CaseIterable {
    case requested = "Requested"
    case waiting = "Waiting"
    case called = "Table Ready"
    case arrivalConfirmed = "Arrived"
    case seated = "Seated"
    case rejected = "Declined"
    case cancelled = "Cancelled"
    case expired = "Expired"
    case noShow = "No-Show"

    var isActive: Bool {
        self == .requested || self == .waiting || self == .called || self == .arrivalConfirmed
    }
}

enum SmartQueueTableStatus: String {
    case available = "Available"
    case occupied = "Occupied"
    case reserved = "Reserved"
    case billRequested = "Bill Requested"
}

enum SeatingZone: String, CaseIterable, Identifiable {
    case any = "Any Available"
    case indoor = "Indoor"
    case outdoor = "Patio / Outdoor"
    case booth = "Cozy Booth"
    var id: String { rawValue }
}

enum PreOrderState: String {
    case queuedForKitchen = "Synced • Hold until turn nears"
    case sentToKds = "Fired to Kitchen KDS"
    case preparing = "Preparing in Kitchen"
    case ready = "Ready at Pass"
}

struct RestaurantQueueSession: Identifiable {
    let id: String
    let slug: String
    let name: String
    let branchName: String
    let area: String
    let distanceKm: Double
    let rating: Double
    let imageName: String
    let avgTurnoverMinutes: Int
    let kitchenCapacityLimit: Int
    var activeKitchenOrders: Int
    let arrivalGraceMinutes: Int
    var status: SmartQueueSessionStatus
    var pauseReason: String? = nil
}

struct QueueTableSlot: Identifiable {
    let id: String
    let restaurantId: String
    let tableCode: String
    let seatingCapacity: Int
    var status: SmartQueueTableStatus
    var occupiedMinutesElapsed: Int
}

struct QueueWaitEstimate {
    let minWaitMinutes: Int
    let maxWaitMinutes: Int
    let groupsAhead: Int
    let matchingTablesFree: Int
    let matchingTablesTotal: Int
    let upcomingReservationsCount: Int

    var formattedRange: String {
        if minWaitMinutes == 0 && maxWaitMinutes <= 5 {
            return "0–5 mins"
        }
        return "\(minWaitMinutes)–\(maxWaitMinutes) mins"
    }
}

struct QueuePreOrderLine: Identifiable {
    let id: String
    let menuItem: MenuItem
    var quantity: Int
}

struct VirtualQueueTicket: Identifiable {
    let id: String
    let restaurantId: String
    let restaurantName: String
    let queueToken: String
    let customerName: String
    let customerPhone: String
    let partySize: Int
    let seatingPreference: SeatingZone
    var status: SmartQueueTicketStatus
    var queuePosition: Int
    var estimatedWaitMin: Int
    var estimatedWaitMax: Int
    var assignedTableCode: String? = nil
    var arrivalMinutesLeft: Int? = nil
    var preOrderOrderNumber: String? = nil
    var preOrderTotalInr: Int = 0
    var preOrderState: PreOrderState? = nil
    let joinedAt: Date
    var notes: String = ""
}

enum OrderingChannel: String, CaseIterable, Identifiable {
    case dineIn = "Dine-In"
    case takeaway = "Takeaway"
    case delivery = "Delivery"
    var id: String { rawValue }
}

enum SplitMode: String, CaseIterable, Identifiable {
    case combined = "Combined"
    case equal = "Equal Split"
    case individual = "My Items"
    var id: String { rawValue }
}

enum OrderStatus: String, CaseIterable {
    case placed = "Order Placed"
    case sentToKitchen = "Sent to Kitchen"
    case preparing = "Preparing"
    case ready = "Ready to Serve"
    case served = "Served"
}

struct Restaurant: Identifiable {
    let id: String
    let slug: String
    let name: String
    let tagline: String
    let area: String
    let distanceKm: Double
    let rating: Double
    let prepMins: Int
    let logoName: String
    let imageName: String
    let promoBadge: String?
    let prefersDark: Bool
    let defaultTableCode: String
    let defaultTableToken: String
}

enum ModifierType {
    case pills
    case toggles
}

struct ModifierOption: Identifiable {
    let id: String
    let label: String
    let sublabel: String?
    let priceDelta: Int
    let isDefault: Bool
}

struct ModifierGroup: Identifiable {
    let id: String
    let title: String
    let type: ModifierType
    let options: [ModifierOption]
}

struct MenuItem: Identifiable {
    let id: String
    let restaurantId: String
    let category: String
    let name: String
    let description: String
    let price: Int
    let rating: Double
    let ratingCount: Int
    let isVeg: Bool
    let isSpicy: Bool
    let isBestseller: Bool
    let prepMins: Int
    let imageName: String
    let modifierGroups: [ModifierGroup]
}

struct TableParticipant: Identifiable {
    let id: String
    let name: String
    let initials: String
}

struct CartItem: Identifiable {
    let id: String
    let menuItem: MenuItem
    let restaurantName: String
    let unitPrice: Int
    var quantity: Int
    let selectedOptions: [String]
    let specialNote: String
    let addedByName: String
}

struct DineLoopOrder: Identifiable {
    let id: String
    let orderNumber: String
    let restaurantName: String
    let tableCode: String?
    let channel: OrderingChannel
    var status: OrderStatus
    let items: [CartItem]
    let subtotal: Int
    let discount: Int
    let gst: Int
    let total: Int
    let paymentMethod: String
    let splitMode: SplitMode
}

struct Coupon: Identifiable {
    let id: String
    let code: String
    let title: String
    let discountPct: Int?
    let flatDiscount: Int?
    let minBill: Int
    let maxDiscount: Int
    let restaurantName: String
    let expiresAt: String
    var isUsed: Bool = false
}

struct PointsTransaction: Identifiable {
    let id: String
    let title: String
    let restaurantName: String
    let pointsDelta: Int
    let timeAgo: String
}

func formatINR(_ amount: Int) -> String {
    "₹\(amount)"
}

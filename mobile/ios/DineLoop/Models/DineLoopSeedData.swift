import Foundation

enum DineLoopSeedData {
    static let categories: [(id: String, imageName: String)] = [
        ("All", "cat_all_specials"),
        ("Burgers", "food_cheese_burger"),
        ("Coffee", "food_iced_latte"),
        ("Pizza", "food_pepperoni_pizza"),
        ("Fries", "food_truffle_fries"),
        ("Bakery", "food_croissant")
    ]

    static let restaurants: [Restaurant] = [
        Restaurant(
            id: "rest-ember",
            slug: "ember-and-bun",
            name: "Ember & Bun",
            tagline: "Smash burgers, loaded fries & craft grills",
            area: "Indiranagar 100ft Rd",
            distanceKm: 1.2,
            rating: 4.8,
            prepMins: 16,
            logoName: "logo_ember",
            imageName: "rest_ember",
            promoBadge: "20% OFF",
            prefersDark: true,
            defaultTableCode: "T-04",
            defaultTableToken: "emb-t04-7x8q"
        ),
        Restaurant(
            id: "rest-roast",
            slug: "roast-and-crumb",
            name: "Roast & Crumb",
            tagline: "Single-origin pour-overs, oat lattes & croissants",
            area: "Indiranagar 12th Main",
            distanceKm: 0.8,
            rating: 4.9,
            prepMins: 8,
            logoName: "logo_roast",
            imageName: "rest_roast",
            promoBadge: "₹100 OFF",
            prefersDark: false,
            defaultTableCode: "T-07",
            defaultTableToken: "rst-t07-8v2n"
        ),
        Restaurant(
            id: "rest-slice",
            slug: "slice-society",
            name: "Slice Society",
            tagline: "48-hour sourdough Neapolitan pizzas",
            area: "Koramangala 5th Block",
            distanceKm: 2.6,
            rating: 4.7,
            prepMins: 18,
            logoName: "logo_slice",
            imageName: "rest_slice",
            promoBadge: nil,
            prefersDark: true,
            defaultTableCode: "T-01",
            defaultTableToken: "slc-t01-3h7y"
        )
    ]

    static let menuItems: [MenuItem] = [
        MenuItem(
            id: "item-spicy-chicken",
            restaurantId: "rest-ember",
            category: "Burgers",
            name: "Spicy Chicken Burger",
            description: "Crispy spicy chicken patty with fresh lettuce, tomato, onion and our special sauce.",
            price: 299,
            rating: 4.8,
            ratingCount: 120,
            isVeg: false,
            isSpicy: true,
            isBestseller: true,
            prepMins: 14,
            imageName: "food_spicy_chicken",
            modifierGroups: [
                ModifierGroup(
                    id: "size",
                    title: "Size",
                    type: .pills,
                    options: [
                        ModifierOption(id: "reg", label: "Regular", sublabel: nil, priceDelta: 0, isDefault: true),
                        ModifierOption(id: "lrg", label: "Large", sublabel: nil, priceDelta: 60, isDefault: false),
                        ModifierOption(id: "xl", label: "X Large", sublabel: nil, priceDelta: 110, isDefault: false)
                    ]
                ),
                ModifierGroup(
                    id: "addons",
                    title: "Customize",
                    type: .toggles,
                    options: [
                        ModifierOption(id: "cheese", label: "Add Cheddar Cheese", sublabel: nil, priceDelta: 45, isDefault: true),
                        ModifierOption(id: "patty", label: "Extra Patty", sublabel: nil, priceDelta: 110, isDefault: false),
                        ModifierOption(id: "bacon", label: "Add Smoked Bacon", sublabel: nil, priceDelta: 75, isDefault: true)
                    ]
                )
            ]
        ),
        MenuItem(
            id: "item-loaded-fries",
            restaurantId: "rest-ember",
            category: "Fries",
            name: "Truffle Parmesan Fries",
            description: "Crisp skin-on shoestring fries tossed in white truffle oil and aged parmesan.",
            price: 179,
            rating: 4.6,
            ratingCount: 72,
            isVeg: true,
            isSpicy: false,
            isBestseller: false,
            prepMins: 8,
            imageName: "food_truffle_fries",
            modifierGroups: []
        ),
        MenuItem(
            id: "item-crispy-tenders",
            restaurantId: "rest-ember",
            category: "Burgers",
            name: "Buttermilk Crispy Tenders",
            description: "Golden spiced chicken strips served with smoked herb ranch & slaw.",
            price: 229,
            rating: 4.8,
            ratingCount: 104,
            isVeg: false,
            isSpicy: true,
            isBestseller: false,
            prepMins: 10,
            imageName: "food_crispy_chicken",
            modifierGroups: []
        ),
        MenuItem(
            id: "item-smoked-fizz",
            restaurantId: "rest-ember",
            category: "Coffee",
            name: "Smoked Lime Craft Fizz",
            description: "Sparkling charred lime & mint cooler over hand-cut crystal ice.",
            price: 149,
            rating: 4.7,
            ratingCount: 68,
            isVeg: true,
            isSpicy: false,
            isBestseller: false,
            prepMins: 4,
            imageName: "food_smoked_fizz",
            modifierGroups: []
        ),
        MenuItem(
            id: "item-iced-latte",
            restaurantId: "rest-roast",
            category: "Coffee",
            name: "Iced Latte",
            description: "Rich espresso with cold milk, served over ice. Smooth, bold and refreshing.",
            price: 260,
            rating: 4.9,
            ratingCount: 210,
            isVeg: true,
            isSpicy: false,
            isBestseller: true,
            prepMins: 5,
            imageName: "food_iced_latte",
            modifierGroups: [
                ModifierGroup(
                    id: "size",
                    title: "Size",
                    type: .pills,
                    options: [
                        ModifierOption(id: "sm", label: "Small", sublabel: "12 oz", priceDelta: -30, isDefault: false),
                        ModifierOption(id: "md", label: "Medium", sublabel: "16 oz", priceDelta: 0, isDefault: true),
                        ModifierOption(id: "lg", label: "Large", sublabel: "20 oz", priceDelta: 50, isDefault: false)
                    ]
                ),
                ModifierGroup(
                    id: "milk",
                    title: "Milk",
                    type: .pills,
                    options: [
                        ModifierOption(id: "whole", label: "Whole", sublabel: nil, priceDelta: 0, isDefault: false),
                        ModifierOption(id: "oat", label: "Oat", sublabel: nil, priceDelta: 45, isDefault: true),
                        ModifierOption(id: "almond", label: "Almond", sublabel: nil, priceDelta: 45, isDefault: false)
                    ]
                ),
                ModifierGroup(
                    id: "sweetness",
                    title: "Sweetness",
                    type: .pills,
                    options: [
                        ModifierOption(id: "less", label: "Less", sublabel: nil, priceDelta: 0, isDefault: false),
                        ModifierOption(id: "regular", label: "Regular", sublabel: nil, priceDelta: 0, isDefault: true),
                        ModifierOption(id: "extra", label: "Extra", sublabel: nil, priceDelta: 0, isDefault: false)
                    ]
                )
            ]
        ),
        MenuItem(
            id: "item-croissant",
            restaurantId: "rest-roast",
            category: "Bakery",
            name: "Butter Croissant",
            description: "27-layer hand-laminated flaky pastry baked golden with Normandy butter.",
            price: 195,
            rating: 4.9,
            ratingCount: 185,
            isVeg: true,
            isSpicy: false,
            isBestseller: true,
            prepMins: 4,
            imageName: "food_croissant",
            modifierGroups: []
        )
    ]

    static let initialParticipants: [TableParticipant] = [
        TableParticipant(id: "p-alex", name: "Alex (You)", initials: "AS"),
        TableParticipant(id: "p-priya", name: "Priya", initials: "PK"),
        TableParticipant(id: "p-rohan", name: "Rohan", initials: "RD")
    ]

    static let initialCoupons: [Coupon] = [
        Coupon(id: "cpn-1", code: "WELCOME20", title: "20% Off First Dine-In Order", discountPct: 20, flatDiscount: nil, minBill: 299, maxDiscount: 150, restaurantName: "All Partners", expiresAt: "31 Dec 2026"),
        Coupon(id: "cpn-2", code: "BURGER20", title: "20% Off Ember & Bun Combos", discountPct: 20, flatDiscount: nil, minBill: 350, maxDiscount: 180, restaurantName: "Ember & Bun", expiresAt: "24 Dec 2026"),
        Coupon(id: "cpn-3", code: "CAFE100", title: "Flat ₹100 Off Morning Brews", discountPct: nil, flatDiscount: 100, minBill: 399, maxDiscount: 100, restaurantName: "Roast & Crumb", expiresAt: "18 Dec 2026")
    ]

    static let initialPointsLedger: [PointsTransaction] = [
        PointsTransaction(id: "pt-1", title: "Dine-in Table T-04 settled", restaurantName: "Ember & Bun", pointsDelta: 145, timeAgo: "2d ago"),
        PointsTransaction(id: "pt-2", title: "Iced Latte & Croissant", restaurantName: "Roast & Crumb", pointsDelta: 65, timeAgo: "5d ago"),
        PointsTransaction(id: "pt-3", title: "Redeemed Iced Oat Latte", restaurantName: "Roast & Crumb", pointsDelta: -120, timeAgo: "9d ago")
    ]

    static let upcomingReservationsByRestaurant: [String: Int] = [
        "rest-ember": 1,
        "rest-roast": 0,
        "rest-slice": 2
    ]

    static let initialQueueSessions: [RestaurantQueueSession] = [
        RestaurantQueueSession(
            id: "rest-ember",
            slug: "ember-and-bun",
            name: "Ember & Bun",
            branchName: "Indiranagar Flagship",
            area: "Indiranagar 100ft Rd",
            distanceKm: 1.2,
            rating: 4.8,
            imageName: "rest_ember",
            avgTurnoverMinutes: 38,
            kitchenCapacityLimit: 18,
            activeKitchenOrders: 7,
            arrivalGraceMinutes: 10,
            status: .open
        ),
        RestaurantQueueSession(
            id: "rest-roast",
            slug: "roast-and-crumb",
            name: "Roast & Crumb",
            branchName: "12th Main Roastery",
            area: "Indiranagar 12th Main",
            distanceKm: 0.8,
            rating: 4.9,
            imageName: "rest_roast",
            avgTurnoverMinutes: 24,
            kitchenCapacityLimit: 14,
            activeKitchenOrders: 3,
            arrivalGraceMinutes: 8,
            status: .open
        ),
        RestaurantQueueSession(
            id: "rest-slice",
            slug: "slice-society",
            name: "Slice Society",
            branchName: "Koramangala Brick Oven",
            area: "Koramangala 5th Block",
            distanceKm: 2.6,
            rating: 4.7,
            imageName: "rest_slice",
            avgTurnoverMinutes: 45,
            kitchenCapacityLimit: 16,
            activeKitchenOrders: 13,
            arrivalGraceMinutes: 12,
            status: .open
        )
    ]

    static let initialQueueTables: [QueueTableSlot] = [
        QueueTableSlot(id: "tbl-e1", restaurantId: "rest-ember", tableCode: "T-01", seatingCapacity: 2, status: .occupied, occupiedMinutesElapsed: 22),
        QueueTableSlot(id: "tbl-e2", restaurantId: "rest-ember", tableCode: "T-02", seatingCapacity: 4, status: .billRequested, occupiedMinutesElapsed: 34),
        QueueTableSlot(id: "tbl-e3", restaurantId: "rest-ember", tableCode: "T-04", seatingCapacity: 4, status: .occupied, occupiedMinutesElapsed: 19),
        QueueTableSlot(id: "tbl-e4", restaurantId: "rest-ember", tableCode: "T-06", seatingCapacity: 6, status: .occupied, occupiedMinutesElapsed: 28),
        QueueTableSlot(id: "tbl-r1", restaurantId: "rest-roast", tableCode: "C-01", seatingCapacity: 2, status: .available, occupiedMinutesElapsed: 0),
        QueueTableSlot(id: "tbl-r2", restaurantId: "rest-roast", tableCode: "C-02", seatingCapacity: 4, status: .occupied, occupiedMinutesElapsed: 14),
        QueueTableSlot(id: "tbl-r3", restaurantId: "rest-roast", tableCode: "C-03", seatingCapacity: 4, status: .billRequested, occupiedMinutesElapsed: 20),
        QueueTableSlot(id: "tbl-s1", restaurantId: "rest-slice", tableCode: "S-01", seatingCapacity: 4, status: .occupied, occupiedMinutesElapsed: 31),
        QueueTableSlot(id: "tbl-s2", restaurantId: "rest-slice", tableCode: "S-02", seatingCapacity: 4, status: .occupied, occupiedMinutesElapsed: 18),
        QueueTableSlot(id: "tbl-s3", restaurantId: "rest-slice", tableCode: "S-03", seatingCapacity: 6, status: .reserved, occupiedMinutesElapsed: 0)
    ]

    static let initialQueueTickets: [VirtualQueueTicket] = [
        VirtualQueueTicket(
            id: "qt-ahead-1",
            restaurantId: "rest-ember",
            restaurantName: "Ember & Bun",
            queueToken: "Q-104",
            customerName: "Rohan & 1",
            customerPhone: "+91 98111 22334",
            partySize: 2,
            seatingPreference: .booth,
            status: .waiting,
            queuePosition: 1,
            estimatedWaitMin: 6,
            estimatedWaitMax: 12,
            joinedAt: Date().addingTimeInterval(-900)
        ),
        VirtualQueueTicket(
            id: "qt-seed-active",
            restaurantId: "rest-ember",
            restaurantName: "Ember & Bun",
            queueToken: "Q-105",
            customerName: "Alex Sharma",
            customerPhone: "+91 98765 43210",
            partySize: 2,
            seatingPreference: .indoor,
            status: .waiting,
            queuePosition: 2,
            estimatedWaitMin: 12,
            estimatedWaitMax: 20,
            joinedAt: Date().addingTimeInterval(-420),
            notes: "Corner booth if available"
        ),
        VirtualQueueTicket(
            id: "qt-past-1",
            restaurantId: "rest-roast",
            restaurantName: "Roast & Crumb",
            queueToken: "RC-042",
            customerName: "Alex Sharma",
            customerPhone: "+91 98765 43210",
            partySize: 2,
            seatingPreference: .outdoor,
            status: .seated,
            queuePosition: 0,
            estimatedWaitMin: 8,
            estimatedWaitMax: 14,
            assignedTableCode: "C-01",
            preOrderOrderNumber: "PO-8812",
            preOrderTotalInr: 499,
            preOrderState: .ready,
            joinedAt: Date().addingTimeInterval(-86400)
        )
    ]
}

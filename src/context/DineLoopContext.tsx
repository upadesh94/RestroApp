"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CITIES_AND_AREAS,
  INITIAL_COUPONS,
  INITIAL_INVENTORY,
  INITIAL_MANAGED_TABLES,
  INITIAL_ORDERS,
  INITIAL_PARTICIPANTS,
  INITIAL_POINTS_LEDGER,
  INITIAL_QUEUE_EVENTS,
  INITIAL_QUEUE_SESSIONS,
  INITIAL_QUEUE_TICKETS,
  INITIAL_RESERVATIONS,
  INITIAL_STAFF,
  INITIAL_WAITER_REQUESTS,
  MENU_ITEMS,
  RESTAURANTS,
} from "@/data/mockRestaurantData";
import { calculateGST, generateOrderNumber } from "@/lib/formatting";
import {
  canTransitionQueueTicket,
  estimateSmartQueueWait,
  isActiveQueueStatus,
} from "@/lib/smartQueueEngine";
import {
  CartItem,
  Coupon,
  InventoryIngredient,
  ManagedTable,
  MenuItem,
  Order,
  OrderingChannel,
  OrderStatus,
  PointsTransaction,
  QueueEventLog,
  QueueNotificationItem,
  QueuePreOrder,
  QueuePreOrderItem,
  QueueSessionConfig,
  QueueTicket,
  QueueWaitEstimate,
  SeatingZone,
  StaffMember,
  StaffRole,
  TableParticipant,
  TableReservation,
  ThemeMode,
  UserProfile,
  WaiterRequest,
} from "@/types/models";

interface ActiveTableSession {
  restaurantId: string;
  restaurantSlug: string;
  restaurantName: string;
  branchName: string;
  tableCode: string;
  token: string;
}

interface DineLoopState {
  theme: ThemeMode;
  area: string;
  user: UserProfile;
  favorites: string[];
  activeTable: ActiveTableSession | null;
  participants: TableParticipant[];
  activeParticipantId: string;
  cart: CartItem[];
  appliedCouponCode: string | null;
  orders: Order[];
  coupons: Coupon[];
  pointsLedger: PointsTransaction[];
  waiterRequests: WaiterRequest[];
  menuAvailability: Record<string, boolean>;
  menuItems: MenuItem[];
  managedTables: ManagedTable[];
  staffMembers: StaffMember[];
  ingredients: InventoryIngredient[];
  reservations: TableReservation[];
  activeStaffRole: StaffRole;
  activeStaffRestaurantId: string;
  queueSessions: QueueSessionConfig[];
  queueTickets: QueueTicket[];
  queueEvents: QueueEventLog[];
  queueNotifications: QueueNotificationItem[];
  preOrderCart: QueuePreOrderItem[];
  offlineMode: boolean;
}

interface DineLoopContextValue extends DineLoopState {
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setArea: (area: string) => void;
  loginWithOtp: (name: string, phone: string) => void;
  loginWithGoogle: () => void;
  continueAsGuest: () => void;
  logout: () => void;
  toggleFavorite: (id: string) => void;
  joinTableSession: (session: ActiveTableSession) => void;
  leaveTableSession: () => void;
  setActiveParticipantId: (id: string) => void;
  addParticipant: (name: string) => void;
  addToCart: (item: Omit<CartItem, "id" | "addedById" | "addedByName">) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string | null) => { ok: boolean; message: string };
  placeOrder: (params: {
    channel: OrderingChannel;
    paymentMethod: Order["paymentMethod"];
    splitMode: Order["splitMode"];
    deliveryAddress?: string;
  }) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleOrderItemPrepared: (orderId: string, itemId: string) => void;
  settleOrderBill: (
    orderId: string,
    method: Order["paymentMethod"],
    couponCode?: string
  ) => void;
  refundOrder: (orderId: string) => void;
  redeemCouponInPos: (code: string) => { ok: boolean; coupon?: Coupon; message: string };
  sendWaiterRequest: (type: WaiterRequest["type"], tableCode?: string, restaurantName?: string) => void;
  updateWaiterRequest: (id: string, status: WaiterRequest["status"]) => void;
  toggleItemAvailability: (menuItemId: string) => void;
  setActiveStaffRole: (role: StaffRole) => void;
  setActiveStaffRestaurantId: (restaurantId: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id" | "rating" | "ratingCount" | "modifierGroups">) => void;
  updateMenuItemPrice: (menuItemId: string, price: number) => void;
  createTable: (restaurantId: string, code: string, seats: number, waiterName: string) => void;
  regenerateTableToken: (tableId: string) => void;
  assignTableWaiter: (tableId: string, waiterName: string) => void;
  mergeTables: (sourceTableId: string, targetCode: string) => void;
  closeTableSession: (tableId: string) => { ok: boolean; message: string };
  transferTableOrder: (orderId: string, newTableCode: string) => void;
  createPosOrder: (params: {
    restaurantId: string;
    tableCode?: string;
    channel: OrderingChannel;
    items: { menuItem: MenuItem; quantity: number }[];
    customerName: string;
    paymentMethod: Order["paymentMethod"];
    payNow: boolean;
  }) => Order | null;
  addStaffMember: (member: Omit<StaffMember, "id" | "ordersHandledToday">) => void;
  toggleStaffShift: (staffId: string) => void;
  updateStaffRole: (staffId: string, role: StaffRole) => void;
  adjustIngredientStock: (ingredientId: string, delta: number) => void;
  addReservation: (res: Omit<TableReservation, "id" | "status">) => void;
  updateReservationStatus: (id: string, status: TableReservation["status"]) => void;
  setOfflineMode: (offline: boolean) => void;
  getRestaurantQueueEstimate: (restaurantId: string, partySize: number) => QueueWaitEstimate;
  joinSmartQueue: (params: {
    restaurantId: string;
    partySize: number;
    seatingPreference: SeatingZone;
    customerName: string;
    customerPhone: string;
    notes?: string;
  }) => { ok: boolean; ticket?: QueueTicket; error?: string };
  cancelSmartQueueTicket: (ticketId: string) => void;
  confirmQueueArrival: (ticketId: string) => { ok: boolean; error?: string };
  addToPreOrderCart: (item: MenuItem, modifiersSummary?: string, unitPrice?: number) => void;
  updatePreOrderCartQty: (preOrderItemId: string, delta: number) => void;
  clearPreOrderCart: () => void;
  submitQueuePreOrder: (
    ticketId: string,
    paymentMethod: QueuePreOrder["paymentMethod"],
    specialInstructions?: string
  ) => { ok: boolean; preOrder?: QueuePreOrder; error?: string };
  acceptQueueTicket: (ticketId: string) => void;
  rejectQueueTicket: (ticketId: string, reason?: string) => void;
  assignTableAndCallTicket: (ticketId: string, tableId: string) => { ok: boolean; error?: string };
  seatQueueParty: (ticketId: string) => void;
  markQueueNoShow: (ticketId: string) => void;
  toggleQueuePause: (restaurantId: string, pause: boolean, reason?: string) => void;
  updateQueuePolicy: (restaurantId: string, arrivalGraceMinutes: number, autoExpireMinutes: number) => void;
  releaseManagedTable: (tableId: string) => void;
  sendQueuePreOrderToKitchen: (ticketId: string) => void;
  markQueueNotificationsRead: () => void;
  customizingItem: MenuItem | null;
  openCustomizer: (item: MenuItem) => void;
  closeCustomizer: () => void;
  qrModalOpen: boolean;
  setQrModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = "dineloop_prototype_state_v1";

const DEFAULT_USER: UserProfile = {
  isAuthenticated: true,
  isGuest: false,
  name: "Alex Sharma",
  phone: "+91 98765 43210",
  email: "alex@dineloop.in",
  avatarInitials: "AS",
  membershipTier: "Gold",
  pointsBalance: 440,
  savedAddresses: [
    "402, Palm Grove Residency, Indiranagar, Bengaluru",
    "WeWork Galaxy, Residency Road, Bengaluru",
  ],
};

const DEFAULT_AVAILABILITY: Record<string, boolean> = Object.fromEntries(
  MENU_ITEMS.map((item) => [item.id, item.isAvailable])
);

const DEFAULT_STATE: DineLoopState = {
  theme: "dark",
  area: CITIES_AND_AREAS[0],
  user: DEFAULT_USER,
  favorites: ["item-spicy-chicken", "item-iced-latte", "rest-ember"],
  activeTable: {
    restaurantId: "rest-ember",
    restaurantSlug: "ember-and-bun",
    restaurantName: "Ember & Bun",
    branchName: "Indiranagar 100ft Rd",
    tableCode: "T-04",
    token: "emb-t04-7x8q",
  },
  participants: INITIAL_PARTICIPANTS,
  activeParticipantId: "p-alex",
  cart: [
    {
      id: "cart-seed-1",
      menuItemId: "item-spicy-chicken",
      restaurantId: "rest-ember",
      restaurantName: "Ember & Bun",
      name: "Spicy Chicken Burger",
      image:
        "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85",
      isVeg: false,
      station: "Grill & Mains",
      basePrice: 299,
      unitPrice: 419,
      quantity: 1,
      selectedOptionsSummary: ["Regular", "Add Aged Cheddar Cheese", "Add Smoked Chicken Bacon"],
      addedById: "p-alex",
      addedByName: "Alex (You)",
    },
    {
      id: "cart-seed-2",
      menuItemId: "item-loaded-fries",
      restaurantId: "rest-ember",
      restaurantName: "Ember & Bun",
      name: "Truffle Parmesan Fries",
      image:
        "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85",
      isVeg: true,
      station: "Bakery & Sides",
      basePrice: 179,
      unitPrice: 269,
      quantity: 1,
      selectedOptionsSummary: ["Table Share"],
      addedById: "p-priya",
      addedByName: "Priya",
    },
  ],
  appliedCouponCode: null,
  orders: INITIAL_ORDERS,
  coupons: INITIAL_COUPONS,
  pointsLedger: INITIAL_POINTS_LEDGER,
  waiterRequests: INITIAL_WAITER_REQUESTS,
  menuAvailability: DEFAULT_AVAILABILITY,
  menuItems: MENU_ITEMS,
  managedTables: INITIAL_MANAGED_TABLES,
  staffMembers: INITIAL_STAFF,
  ingredients: INITIAL_INVENTORY,
  reservations: INITIAL_RESERVATIONS,
  activeStaffRole: "Branch Manager",
  activeStaffRestaurantId: "rest-ember",
  queueSessions: INITIAL_QUEUE_SESSIONS,
  queueTickets: INITIAL_QUEUE_TICKETS,
  queueEvents: INITIAL_QUEUE_EVENTS,
  queueNotifications: [],
  preOrderCart: [],
  offlineMode: false,
};

const DineLoopContext = createContext<DineLoopContextValue | null>(null);

export function DineLoopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DineLoopState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedTheme = localStorage.getItem("dineloop-theme") as ThemeMode | null;
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<DineLoopState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            theme: savedTheme || parsed.theme || prev.theme,
          }));
        } else if (savedTheme) {
          setState((prev) => ({ ...prev, theme: savedTheme }));
        }
      } catch {
        // ignore invalid storage
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute("data-theme", state.theme);
    try {
      localStorage.setItem("dineloop-theme", state.theme);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("dineloop_sync");
        ch.postMessage(state);
        ch.close();
      }
    } catch {
      // ignore quota/private mode errors
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel("dineloop_sync");
    ch.onmessage = (ev) => {
      if (ev.data && typeof ev.data === "object") {
        setState(ev.data as DineLoopState);
      }
    };
    return () => ch.close();
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    document.documentElement.setAttribute("data-theme", mode);
    setState((prev) => ({ ...prev, theme: mode }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next = prev.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      return { ...prev, theme: next };
    });
  }, []);

  const setArea = useCallback((area: string) => {
    setState((prev) => ({ ...prev, area }));
  }, []);

  const loginWithOtp = useCallback(
    (name: string, phone: string) => {
      const cleanName = name.trim() || "Alex Sharma";
      const initials = cleanName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          isAuthenticated: true,
          isGuest: false,
          name: cleanName,
          phone: phone.trim() || "+91 98765 43210",
          avatarInitials: initials || "DL",
        },
      }));
      showToast(`Signed in as ${cleanName}`);
    },
    [showToast]
  );

  const loginWithGoogle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...DEFAULT_USER,
        isAuthenticated: true,
        isGuest: false,
      },
    }));
    showToast("Signed in with Google");
  }, [showToast]);

  const continueAsGuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        isAuthenticated: true,
        isGuest: true,
        name: "Guest Diner",
        avatarInitials: "GD",
      },
    }));
    showToast("Browsing as Guest — sign in anytime to earn points");
  }, [showToast]);

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        isAuthenticated: false,
        isGuest: true,
      },
    }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(id);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((f) => f !== id)
          : [...prev.favorites, id],
      };
    });
  }, []);

  const joinTableSession = useCallback(
    (session: ActiveTableSession) => {
      setState((prev) => ({
        ...prev,
        activeTable: session,
      }));
      showToast(`Joined ${session.restaurantName} • Table ${session.tableCode}`);
    },
    [showToast]
  );

  const leaveTableSession = useCallback(() => {
    setState((prev) => ({ ...prev, activeTable: null }));
  }, []);

  const setActiveParticipantId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeParticipantId: id }));
  }, []);

  const addParticipant = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const palette = ["#F58220", "#C6FF42", "#FF6B4A", "#38BDF8", "#A855F7"];
      const initials = clean
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      const newP: TableParticipant = {
        id: `p-${Date.now()}`,
        name: clean,
        initials: initials || "FR",
        avatarColor: palette[Math.floor(Math.random() * palette.length)],
      };
      setState((prev) => ({
        ...prev,
        participants: [...prev.participants, newP],
        activeParticipantId: newP.id,
      }));
      showToast(`${clean} joined the shared table session`);
    },
    [showToast]
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, "id" | "addedById" | "addedByName">) => {
      setState((prev) => {
        const who =
          prev.participants.find((p) => p.id === prev.activeParticipantId) ||
          prev.participants[0];
        const newItem: CartItem = {
          ...item,
          id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          addedById: who.id,
          addedByName: who.name,
        };
        return {
          ...prev,
          cart: [...prev.cart, newItem],
        };
      });
      showToast(`Added ${item.name} to cart`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) =>
          c.id === cartItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [], appliedCouponCode: null }));
  }, []);

  const applyCoupon = useCallback(
    (code: string | null) => {
      if (!code) {
        setState((prev) => ({ ...prev, appliedCouponCode: null }));
        return { ok: true, message: "Coupon removed" };
      }
      const upper = code.trim().toUpperCase();
      const found = state.coupons.find(
        (c) => c.code === upper && c.status === "active"
      );
      if (!found) {
        return { ok: false, message: "Invalid or already redeemed coupon code." };
      }
      const subtotal = state.cart.reduce(
        (acc, item) => acc + item.unitPrice * item.quantity,
        0
      );
      if (subtotal < found.minBill) {
        return {
          ok: false,
          message: `Minimum order of ₹${found.minBill} required for ${found.code}.`,
        };
      }
      setState((prev) => ({ ...prev, appliedCouponCode: found.code }));
      showToast(`Coupon ${found.code} applied!`);
      return { ok: true, message: `${found.code} applied!` };
    },
    [state.cart, state.coupons, showToast]
  );

  const placeOrder = useCallback(
    ({
      channel,
      paymentMethod,
      splitMode,
      deliveryAddress,
    }: {
      channel: OrderingChannel;
      paymentMethod: Order["paymentMethod"];
      splitMode: Order["splitMode"];
      deliveryAddress?: string;
    }) => {
      if (state.cart.length === 0) return null;

      const subtotal = state.cart.reduce(
        (sum, c) => sum + c.unitPrice * c.quantity,
        0
      );

      let discount = 0;
      const coupon = state.appliedCouponCode
        ? state.coupons.find(
            (c) => c.code === state.appliedCouponCode && c.status === "active"
          )
        : undefined;

      if (coupon && subtotal >= coupon.minBill) {
        discount =
          coupon.discountType === "percentage"
            ? Math.min(
                coupon.maxDiscount,
                Math.round((subtotal * coupon.discountValue) / 100)
              )
            : coupon.discountValue;
      }

      const taxable = Math.max(0, subtotal - discount);
      const gst = calculateGST(taxable);
      const total = taxable + gst;

      const firstItem = state.cart[0];
      const restaurant =
        RESTAURANTS.find((r) => r.id === firstItem.restaurantId) || RESTAURANTS[0];

      const isPaidOnline = paymentMethod !== "Cash / Pay at Counter";
      const orderNum = generateOrderNumber();
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        branchName:
          state.activeTable?.restaurantId === restaurant.id
            ? state.activeTable.branchName
            : restaurant.branches[0].name,
        tableCode:
          channel === "dine-in"
            ? state.activeTable?.tableCode || "T-04"
            : undefined,
        channel,
        status: "sent_to_kitchen",
        items: state.cart.map((c) => ({
          id: `oi-${c.id}`,
          menuItemId: c.menuItemId,
          name: c.name,
          image: c.image,
          unitPrice: c.unitPrice,
          quantity: c.quantity,
          selectedOptionsSummary: c.selectedOptionsSummary,
          specialInstructions: c.specialInstructions,
          addedByName: c.addedByName,
          station: c.station,
          isPrepared: false,
        })),
        subtotal,
        discount,
        gst,
        total,
        couponCode: coupon?.code,
        paymentMethod,
        paymentStatus: isPaidOnline ? "paid" : "pending",
        splitMode,
        createdAt: new Date().toISOString(),
        estimatedReadyMins: restaurant.prepTimeMins,
        customerName: state.user.name,
        customerPhone: state.user.phone,
        deliveryAddress,
      };

      const earnedPts = isPaidOnline ? Math.max(10, Math.floor(total / 20)) : 0;

      setState((prev) => ({
        ...prev,
        cart: [],
        appliedCouponCode: null,
        orders: [newOrder, ...prev.orders],
        coupons: coupon
          ? prev.coupons.map((cp) =>
              cp.id === coupon.id ? { ...cp, status: "used" } : cp
            )
          : prev.coupons,
        user:
          earnedPts > 0
            ? { ...prev.user, pointsBalance: prev.user.pointsBalance + earnedPts }
            : prev.user,
        pointsLedger:
          earnedPts > 0
            ? [
                {
                  id: `pt-${Date.now()}`,
                  title: `Order ${orderNum} (${channel})`,
                  restaurantName: restaurant.name,
                  points: earnedPts,
                  type: "earned",
                  createdAt: new Date().toISOString(),
                  orderNumber: orderNum,
                },
                ...prev.pointsLedger,
              ]
            : prev.pointsLedger,
      }));

      showToast(`Order ${orderNum} sent to kitchen!`);
      return newOrder;
    },
    [state.cart, state.appliedCouponCode, state.coupons, state.activeTable, state.user, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) =>
          ord.id === orderId
            ? {
                ...ord,
                status,
                estimatedReadyMins:
                  status === "ready" || status === "served" || status === "completed"
                    ? 0
                    : ord.estimatedReadyMins,
              }
            : ord
        ),
      }));
      showToast(`Order status updated → ${status.replaceAll("_", " ")}`);
    },
    [showToast]
  );

  const toggleOrderItemPrepared = useCallback((orderId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              items: ord.items.map((it) =>
                it.id === itemId ? { ...it, isPrepared: !it.isPrepared } : it
              ),
            }
          : ord
      ),
    }));
  }, []);

  const settleOrderBill = useCallback(
    (orderId: string, method: Order["paymentMethod"], couponCode?: string) => {
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;
        const earned = Math.max(10, Math.floor(target.total / 20));
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  paymentMethod: method,
                  paymentStatus: "paid",
                  status: o.status === "ready" || o.status === "served" ? "completed" : o.status,
                  couponCode: couponCode || o.couponCode,
                }
              : o
          ),
          user:
            target.paymentStatus !== "paid"
              ? { ...prev.user, pointsBalance: prev.user.pointsBalance + earned }
              : prev.user,
          pointsLedger:
            target.paymentStatus !== "paid"
              ? [
                  {
                    id: `pt-${Date.now()}`,
                    title: `POS Bill Settled (${target.orderNumber})`,
                    restaurantName: target.restaurantName,
                    points: earned,
                    type: "earned",
                    createdAt: new Date().toISOString(),
                    orderNumber: target.orderNumber,
                  },
                  ...prev.pointsLedger,
                ]
              : prev.pointsLedger,
        };
      });
      showToast("Bill settled & digital receipt generated");
    },
    [showToast]
  );

  const refundOrder = useCallback(
    (orderId: string) => {
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target || target.paymentStatus === "refunded") return prev;
        const reversedPts = Math.max(10, Math.floor(target.total / 20));
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? { ...o, paymentStatus: "refunded", status: "cancelled" }
              : o
          ),
          user: {
            ...prev.user,
            pointsBalance: Math.max(0, prev.user.pointsBalance - reversedPts),
          },
          pointsLedger: [
            {
              id: `pt-rev-${Date.now()}`,
              title: `Points Reversed (Refund ${target.orderNumber})`,
              restaurantName: target.restaurantName,
              points: -reversedPts,
              type: "reversed",
              createdAt: new Date().toISOString(),
              orderNumber: target.orderNumber,
            },
            ...prev.pointsLedger,
          ],
        };
      });
      showToast("Refund processed & loyalty points reversed (BR-007)");
    },
    [showToast]
  );

  const redeemCouponInPos = useCallback(
    (code: string) => {
      const upper = code.trim().toUpperCase();
      const found = state.coupons.find((c) => c.code === upper);
      if (!found) {
        return { ok: false, message: `Coupon "${upper}" not found.` };
      }
      if (found.status !== "active") {
        return { ok: false, message: `Coupon "${upper}" has already been redeemed (BR-005).` };
      }
      setState((prev) => ({
        ...prev,
        coupons: prev.coupons.map((c) =>
          c.id === found.id ? { ...c, status: "used" } : c
        ),
      }));
      showToast(`Redeemed ${found.code} via POS scanner`);
      return { ok: true, coupon: found, message: `Validated & redeemed ${found.code}` };
    },
    [state.coupons, showToast]
  );

  const sendWaiterRequest = useCallback(
    (
      type: WaiterRequest["type"],
      tableCode?: string,
      restaurantName?: string
    ) => {
      const req: WaiterRequest = {
        id: `wr-${Date.now()}`,
        tableCode: tableCode || state.activeTable?.tableCode || "T-04",
        restaurantName:
          restaurantName || state.activeTable?.restaurantName || "Ember & Bun",
        type,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        waiterRequests: [req, ...prev.waiterRequests],
      }));
      showToast(`${type} sent for Table ${req.tableCode}`);
    },
    [state.activeTable, showToast]
  );

  const updateWaiterRequest = useCallback(
    (id: string, status: WaiterRequest["status"]) => {
      setState((prev) => ({
        ...prev,
        waiterRequests: prev.waiterRequests.map((w) =>
          w.id === id ? { ...w, status } : w
        ),
      }));
    },
    []
  );

  const toggleItemAvailability = useCallback((menuItemId: string) => {
    setState((prev) => ({
      ...prev,
      menuAvailability: {
        ...prev.menuAvailability,
        [menuItemId]: !(prev.menuAvailability[menuItemId] ?? true),
      },
    }));
  }, []);

  const setActiveStaffRole = useCallback((role: StaffRole) => {
    setState((prev) => ({ ...prev, activeStaffRole: role }));
  }, []);

  const setActiveStaffRestaurantId = useCallback((restaurantId: string) => {
    setState((prev) => ({ ...prev, activeStaffRestaurantId: restaurantId }));
  }, []);

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, "id" | "rating" | "ratingCount" | "modifierGroups">) => {
      const id = `item-${Date.now()}`;
      const newItem: MenuItem = {
        ...item,
        id,
        rating: 4.8,
        ratingCount: 1,
        modifierGroups: [],
      };
      setState((prev) => ({
        ...prev,
        menuItems: [newItem, ...prev.menuItems],
        menuAvailability: { ...prev.menuAvailability, [id]: newItem.isAvailable },
      }));
      showToast(`Added "${newItem.name}" to live menu`);
    },
    [showToast]
  );

  const updateMenuItemPrice = useCallback(
    (menuItemId: string, price: number) => {
      if (price <= 0) return;
      setState((prev) => ({
        ...prev,
        menuItems: prev.menuItems.map((m) =>
          m.id === menuItemId ? { ...m, price } : m
        ),
      }));
      showToast(`Updated price to ₹${price}`);
    },
    [showToast]
  );

  const createTable = useCallback(
    (restaurantId: string, code: string, seats: number, waiterName: string) => {
      const cleanCode = code.trim().toUpperCase();
      if (!cleanCode) return;
      const rand = Math.random().toString(36).slice(2, 6);
      const newTbl: ManagedTable = {
        id: `tbl-${Date.now()}`,
        restaurantId,
        code: cleanCode,
        token: `${restaurantId.slice(5, 8)}-${cleanCode.toLowerCase()}-${rand}`,
        nfcTagId: `NFC-${cleanCode}-${rand.toUpperCase()}`,
        seats: Math.max(1, seats),
        status: "available",
        waiterName: waiterName.trim() || "Meera Rao",
      };
      setState((prev) => ({
        ...prev,
        managedTables: [...prev.managedTables, newTbl],
      }));
      showToast(`Table ${cleanCode} created with QR & NFC token`);
    },
    [showToast]
  );

  const regenerateTableToken = useCallback(
    (tableId: string) => {
      const rand = Math.random().toString(36).slice(2, 7);
      setState((prev) => ({
        ...prev,
        managedTables: prev.managedTables.map((t) =>
          t.id === tableId
            ? { ...t, token: `${t.code.toLowerCase()}-${rand}` }
            : t
        ),
      }));
      showToast("QR table token rotated & previous token revoked");
    },
    [showToast]
  );

  const assignTableWaiter = useCallback(
    (tableId: string, waiterName: string) => {
      setState((prev) => ({
        ...prev,
        managedTables: prev.managedTables.map((t) =>
          t.id === tableId ? { ...t, waiterName } : t
        ),
      }));
      showToast(`Assigned ${waiterName}`);
    },
    [showToast]
  );

  const mergeTables = useCallback(
    (sourceTableId: string, targetCode: string) => {
      setState((prev) => ({
        ...prev,
        managedTables: prev.managedTables.map((t) =>
          t.id === sourceTableId
            ? { ...t, mergedWith: targetCode, status: "occupied" }
            : t
        ),
      }));
      showToast(`Merged table with ${targetCode}`);
    },
    [showToast]
  );

  const closeTableSession = useCallback(
    (tableId: string) => {
      const tbl = state.managedTables.find((t) => t.id === tableId);
      if (!tbl) return { ok: false, message: "Table not found" };
      const hasUnpaid = state.orders.some(
        (o) =>
          o.restaurantId === tbl.restaurantId &&
          o.tableCode === tbl.code &&
          o.paymentStatus === "pending" &&
          o.status !== "cancelled"
      );
      if (hasUnpaid) {
        showToast(`Cannot close ${tbl.code}: unpaid bill pending (BR-012)`);
        return {
          ok: false,
          message: `BR-012: Settle unpaid bills for ${tbl.code} in POS first.`,
        };
      }
      setState((prev) => ({
        ...prev,
        managedTables: prev.managedTables.map((t) =>
          t.id === tableId
            ? { ...t, status: "available", mergedWith: undefined }
            : t
        ),
      }));
      showToast(`Table ${tbl.code} reconciled & cleared`);
      return { ok: true, message: `Table ${tbl.code} closed` };
    },
    [state.managedTables, state.orders, showToast]
  );

  const transferTableOrder = useCallback(
    (orderId: string, newTableCode: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, tableCode: newTableCode } : o
        ),
      }));
      showToast(`Transferred order to ${newTableCode}`);
    },
    [showToast]
  );

  const createPosOrder = useCallback(
    ({
      restaurantId,
      tableCode,
      channel,
      items,
      customerName,
      paymentMethod,
      payNow,
    }: {
      restaurantId: string;
      tableCode?: string;
      channel: OrderingChannel;
      items: { menuItem: MenuItem; quantity: number }[];
      customerName: string;
      paymentMethod: Order["paymentMethod"];
      payNow: boolean;
    }) => {
      if (items.length === 0) return null;
      const rest =
        RESTAURANTS.find((r) => r.id === restaurantId) || RESTAURANTS[0];
      const subtotal = items.reduce(
        (s, x) => s + x.menuItem.price * x.quantity,
        0
      );
      const gst = calculateGST(subtotal);
      const total = subtotal + gst;
      const orderNum = generateOrderNumber();

      const created: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        restaurantId: rest.id,
        restaurantName: rest.name,
        branchName: rest.branches[0].name,
        tableCode: channel === "dine-in" ? tableCode || "T-01" : undefined,
        channel,
        status: "sent_to_kitchen",
        items: items.map((x, i) => ({
          id: `oi-pos-${Date.now()}-${i}`,
          menuItemId: x.menuItem.id,
          name: x.menuItem.name,
          image: x.menuItem.image,
          unitPrice: x.menuItem.price,
          quantity: x.quantity,
          selectedOptionsSummary: ["POS Standard"],
          addedByName: "Staff POS",
          station: x.menuItem.station,
          isPrepared: false,
        })),
        subtotal,
        discount: 0,
        gst,
        total,
        paymentMethod,
        paymentStatus: payNow ? "paid" : "pending",
        splitMode: "combined",
        createdAt: new Date().toISOString(),
        estimatedReadyMins: rest.prepTimeMins,
        customerName: customerName.trim() || "Walk-in Guest",
        customerPhone: "+91 00000 00000",
      };

      setState((prev) => ({
        ...prev,
        orders: [created, ...prev.orders],
        managedTables:
          channel === "dine-in" && created.tableCode
            ? prev.managedTables.map((t) =>
                t.restaurantId === rest.id && t.code === created.tableCode
                  ? { ...t, status: "occupied" }
                  : t
              )
            : prev.managedTables,
      }));
      showToast(`POS Order ${orderNum} fired to kitchen!`);
      return created;
    },
    [showToast]
  );

  const addStaffMember = useCallback(
    (member: Omit<StaffMember, "id" | "ordersHandledToday">) => {
      const newStaff: StaffMember = {
        ...member,
        id: `st-${Date.now()}`,
        ordersHandledToday: 0,
      };
      setState((prev) => ({
        ...prev,
        staffMembers: [...prev.staffMembers, newStaff],
      }));
      showToast(`Added ${member.name} (${member.role})`);
    },
    [showToast]
  );

  const toggleStaffShift = useCallback((staffId: string) => {
    setState((prev) => ({
      ...prev,
      staffMembers: prev.staffMembers.map((s) =>
        s.id === staffId ? { ...s, onShift: !s.onShift } : s
      ),
    }));
  }, []);

  const updateStaffRole = useCallback(
    (staffId: string, role: StaffRole) => {
      setState((prev) => ({
        ...prev,
        staffMembers: prev.staffMembers.map((s) =>
          s.id === staffId ? { ...s, role } : s
        ),
      }));
      showToast(`Updated role to ${role}`);
    },
    [showToast]
  );

  const adjustIngredientStock = useCallback(
    (ingredientId: string, delta: number) => {
      setState((prev) => ({
        ...prev,
        ingredients: prev.ingredients.map((ing) =>
          ing.id === ingredientId
            ? { ...ing, stockQty: Math.max(0, ing.stockQty + delta) }
            : ing
        ),
      }));
      showToast(delta > 0 ? "Stock replenished" : "Stock usage / wastage recorded");
    },
    [showToast]
  );

  const addReservation = useCallback(
    (res: Omit<TableReservation, "id" | "status">) => {
      const created: TableReservation = {
        ...res,
        id: `res-${Date.now()}`,
        status: "confirmed",
      };
      setState((prev) => ({
        ...prev,
        reservations: [created, ...prev.reservations],
      }));
      showToast(`Booked ${res.tableCode} for ${res.guestName}`);
    },
    [showToast]
  );

  const updateReservationStatus = useCallback(
    (id: string, status: TableReservation["status"]) => {
      setState((prev) => {
        const target = prev.reservations.find((r) => r.id === id);
        return {
          ...prev,
          reservations: prev.reservations.map((r) =>
            r.id === id ? { ...r, status } : r
          ),
          managedTables:
            status === "seated" && target
              ? prev.managedTables.map((t) =>
                  t.restaurantId === target.restaurantId &&
                  t.code === target.tableCode
                    ? { ...t, status: "occupied" }
                    : t
                )
              : prev.managedTables,
        };
      });
      showToast(`Reservation marked ${status}`);
    },
    [showToast]
  );

  // ---- DineLoop Smart Queue Helpers & Actions ----

  const recalculateQueue = (
    draft: DineLoopState,
    restaurantId: string,
    reason: string,
    notifyCustomer: boolean
  ): DineLoopState => {
    const session = draft.queueSessions.find((s) => s.restaurantId === restaurantId);
    if (!session) return draft;
    const nowIso = new Date().toISOString();
    const activeForRest = draft.queueTickets
      .filter((t) => t.restaurantId === restaurantId && isActiveQueueStatus(t.status))
      .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());

    let waitingPos = 1;
    const updatedMap = new Map<string, QueueTicket>();
    const newNotifs: QueueNotificationItem[] = [];

    for (const tkt of activeForRest) {
      const pos =
        tkt.status === "CALLED" || tkt.status === "ARRIVAL_CONFIRMED"
          ? 0
          : waitingPos++;
      const est =
        pos === 0
          ? { minWaitMinutes: 0, maxWaitMinutes: 2 }
          : estimateSmartQueueWait({
              session,
              tables: draft.managedTables,
              activeTickets: activeForRest,
              reservations: draft.reservations,
              partySize: tkt.partySize,
              selfTicketId: tkt.id,
              triggerReason: reason,
            });
      const updated: QueueTicket = {
        ...tkt,
        queuePosition: pos,
        estimatedWaitMin: est.minWaitMinutes,
        estimatedWaitMax: est.maxWaitMinutes,
      };
      updatedMap.set(tkt.id, updated);

      if (
        notifyCustomer &&
        (tkt.queuePosition !== pos ||
          Math.abs(tkt.estimatedWaitMin - est.minWaitMinutes) >= 3)
      ) {
        newNotifs.push({
          id: `qn-${Date.now()}-${tkt.id}`,
          ticketId: tkt.id,
          title: `Queue Update (${tkt.queueToken})`,
          body:
            pos === 1
              ? `You're next! Est. wait ${est.minWaitMinutes}–${est.maxWaitMinutes} mins.`
              : `Position #${pos} • Wait updated to ${est.minWaitMinutes}–${est.maxWaitMinutes} mins.`,
          createdAt: nowIso,
          read: false,
        });
      }
    }

    return {
      ...draft,
      queueTickets: draft.queueTickets.map((t) => updatedMap.get(t.id) || t),
      queueNotifications: [...newNotifs, ...draft.queueNotifications].slice(0, 30),
    };
  };

  const setOfflineMode = useCallback((offline: boolean) => {
    setState((prev) => ({ ...prev, offlineMode: offline }));
  }, []);

  const getRestaurantQueueEstimate = useCallback(
    (restaurantId: string, partySize: number): QueueWaitEstimate => {
      const session =
        state.queueSessions.find((s) => s.restaurantId === restaurantId) ||
        state.queueSessions[0];
      return estimateSmartQueueWait({
        session,
        tables: state.managedTables,
        activeTickets: state.queueTickets,
        reservations: state.reservations,
        partySize,
        triggerReason: "DISCOVERY_PREVIEW",
      });
    },
    [state.queueSessions, state.managedTables, state.queueTickets, state.reservations]
  );

  const joinSmartQueue = useCallback(
    ({
      restaurantId,
      partySize,
      seatingPreference,
      customerName,
      customerPhone,
      notes,
    }: {
      restaurantId: string;
      partySize: number;
      seatingPreference: SeatingZone;
      customerName: string;
      customerPhone: string;
      notes?: string;
    }) => {
      if (state.offlineMode) {
        return { ok: false, error: "You are offline. Reconnect to join the live queue." };
      }
      const rest = RESTAURANTS.find((r) => r.id === restaurantId);
      const session = state.queueSessions.find((s) => s.restaurantId === restaurantId);
      if (!rest || !session) return { ok: false, error: "Restaurant queue unavailable." };
      if (session.status !== "OPEN") {
        return {
          ok: false,
          error: `Queue is currently ${session.status.toLowerCase()}${session.pauseReason ? `: ${session.pauseReason}` : "."}`,
        };
      }
      const customerId = state.user.isGuest ? "usr-guest" : "usr-alex";
      const existing = state.queueTickets.find(
        (t) =>
          t.restaurantId === restaurantId &&
          t.customerId === customerId &&
          isActiveQueueStatus(t.status)
      );
      if (existing) {
        return {
          ok: false,
          error: `You already have an active ticket (${existing.queueToken}) at ${rest.name}.`,
        };
      }

      const now = Date.now();
      const nowIso = new Date(now).toISOString();
      const prefix = rest.name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
      const token = `${prefix}-${session.nextSequenceNumber}`;
      const newTicket: QueueTicket = {
        id: `tkt-${now}`,
        restaurantId: rest.id,
        restaurantSlug: rest.slug,
        restaurantName: rest.name,
        branchName: rest.branches[0].name,
        customerId,
        customerName: customerName.trim() || state.user.name,
        customerPhone: customerPhone.trim() || state.user.phone,
        queueToken: token,
        partySize,
        seatingPreference,
        status: "REQUESTED",
        queuePosition: 0,
        estimatedWaitMin: 0,
        estimatedWaitMax: 0,
        notes: notes?.trim() || undefined,
        joinedAt: nowIso,
        expiresAt: new Date(now + session.autoExpireMinutes * 60_000).toISOString(),
        version: 1,
      };

      let finalTicket = newTicket;
      setState((prev) => {
        const nextSessions = prev.queueSessions.map((s) =>
          s.restaurantId === restaurantId
            ? { ...s, nextSequenceNumber: s.nextSequenceNumber + 1 }
            : s
        );
        const withTicket: DineLoopState = {
          ...prev,
          queueSessions: nextSessions,
          queueTickets: [newTicket, ...prev.queueTickets],
          queueEvents: [
            {
              id: `qev-${now}`,
              restaurantId: rest.id,
              ticketId: newTicket.id,
              eventType: "TICKET_REQUESTED",
              actorType: "CUSTOMER",
              message: `${newTicket.customerName} (${partySize} guests) requested ${token}`,
              createdAt: nowIso,
            },
            ...prev.queueEvents,
          ],
        };
        const recalc = recalculateQueue(withTicket, restaurantId, "TICKET_JOINED", false);
        finalTicket = recalc.queueTickets.find((t) => t.id === newTicket.id) || newTicket;
        return {
          ...recalc,
          queueNotifications: [
            {
              id: `qn-${now}`,
              ticketId: finalTicket.id,
              title: `Ticket ${finalTicket.queueToken} Joined`,
              body: `Est. wait ${finalTicket.estimatedWaitMin}–${finalTicket.estimatedWaitMax} mins at ${rest.name}.`,
              createdAt: nowIso,
              read: false,
            },
            ...recalc.queueNotifications,
          ],
        };
      });
      showToast(`Joined Smart Queue • Token ${token}`);
      return { ok: true, ticket: finalTicket };
    },
    [state.offlineMode, state.queueSessions, state.queueTickets, state.user, showToast]
  );

  const cancelSmartQueueTicket = useCallback(
    (ticketId: string) => {
      setState((prev) => {
        const target = prev.queueTickets.find((t) => t.id === ticketId);
        if (!target || !canTransitionQueueTicket(target.status, "CANCELLED")) return prev;
        const nowIso = new Date().toISOString();
        const nextTables = target.assignedTableId
          ? prev.managedTables.map((tb) =>
              tb.id === target.assignedTableId && tb.status === "occupied"
                ? { ...tb, status: "available" as const }
                : tb
            )
          : prev.managedTables;
        const nextTickets = prev.queueTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "CANCELLED" as const,
                queuePosition: 0,
                endedAt: nowIso,
                version: t.version + 1,
              }
            : t
        );
        return recalculateQueue(
          {
            ...prev,
            managedTables: nextTables,
            queueTickets: nextTickets,
            queueEvents: [
              {
                id: `qev-${Date.now()}`,
                restaurantId: target.restaurantId,
                ticketId: target.id,
                eventType: "TICKET_CANCELLED",
                actorType: "CUSTOMER",
                message: `${target.queueToken} cancelled by customer`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          target.restaurantId,
          "TICKET_CANCELLED",
          true
        );
      });
      showToast("Queue ticket cancelled");
    },
    [showToast]
  );

  const confirmQueueArrival = useCallback(
    (ticketId: string) => {
      const tkt = state.queueTickets.find((t) => t.id === ticketId);
      if (!tkt) return { ok: false, error: "Ticket not found." };
      if (!canTransitionQueueTicket(tkt.status, "ARRIVAL_CONFIRMED")) {
        return { ok: false, error: "Arrival can only be confirmed once your table is called." };
      }
      if (tkt.arrivalDeadlineAt && Date.now() > new Date(tkt.arrivalDeadlineAt).getTime()) {
        return { ok: false, error: "Arrival grace period expired. Please check with the host." };
      }
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        queueTickets: prev.queueTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "ARRIVAL_CONFIRMED",
                arrivalConfirmedAt: nowIso,
                version: t.version + 1,
              }
            : t
        ),
        queueEvents: [
          {
            id: `qev-${Date.now()}`,
            restaurantId: tkt.restaurantId,
            ticketId: tkt.id,
            eventType: "ARRIVAL_CONFIRMED",
            actorType: "CUSTOMER",
            message: `${tkt.customerName} (${tkt.queueToken}) confirmed arrival at host desk`,
            createdAt: nowIso,
          },
          ...prev.queueEvents,
        ],
      }));
      showToast(`Arrival confirmed for ${tkt.queueToken}!`);
      return { ok: true };
    },
    [state.queueTickets, showToast]
  );

  const addToPreOrderCart = useCallback(
    (item: MenuItem, modifiersSummary = "Standard", unitPrice?: number) => {
      const price = unitPrice ?? item.price;
      setState((prev) => {
        const existingIdx = prev.preOrderCart.findIndex(
          (p) => p.menuItemId === item.id && p.modifiersSummary === modifiersSummary
        );
        if (existingIdx >= 0) {
          return {
            ...prev,
            preOrderCart: prev.preOrderCart.map((p, idx) =>
              idx === existingIdx ? { ...p, quantity: p.quantity + 1 } : p
            ),
          };
        }
        const entry: QueuePreOrderItem = {
          id: `poi-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          menuItemId: item.id,
          name: item.name,
          image: item.image,
          kitchenStation: item.station,
          unitPrice: price,
          quantity: 1,
          modifiersSummary,
          prepMins: item.prepMins,
        };
        return { ...prev, preOrderCart: [...prev.preOrderCart, entry] };
      });
      showToast(`Added ${item.name} to pre-order`);
    },
    [showToast]
  );

  const updatePreOrderCartQty = useCallback((preOrderItemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      preOrderCart: prev.preOrderCart
        .map((p) =>
          p.id === preOrderItemId ? { ...p, quantity: p.quantity + delta } : p
        )
        .filter((p) => p.quantity > 0),
    }));
  }, []);

  const clearPreOrderCart = useCallback(() => {
    setState((prev) => ({ ...prev, preOrderCart: [] }));
  }, []);

  const submitQueuePreOrder = useCallback(
    (
      ticketId: string,
      paymentMethod: QueuePreOrder["paymentMethod"],
      specialInstructions?: string
    ) => {
      const ticket = state.queueTickets.find((t) => t.id === ticketId);
      if (!ticket || !isActiveQueueStatus(ticket.status)) {
        return { ok: false, error: "Active queue ticket required to pre-order." };
      }
      if (state.preOrderCart.length === 0) {
        return { ok: false, error: "Pre-order cart is empty." };
      }
      const session = state.queueSessions.find(
        (s) => s.restaurantId === ticket.restaurantId
      );
      if (session && session.activeKitchenOrders >= session.kitchenCapacityLimit) {
        return {
          ok: false,
          error: `Kitchen at capacity (${session.activeKitchenOrders}/${session.kitchenCapacityLimit}). Pre-orders temporarily throttled.`,
        };
      }

      const subtotal = state.preOrderCart.reduce(
        (s, i) => s + i.unitPrice * i.quantity,
        0
      );
      const gst = calculateGST(subtotal);
      const total = subtotal + gst;
      const orderNumber = `PQ-${Math.floor(1000 + Math.random() * 9000)}`;
      const nowIso = new Date().toISOString();
      const sendNow =
        ticket.status === "CALLED" ||
        ticket.status === "ARRIVAL_CONFIRMED" ||
        ticket.estimatedWaitMin <= 12;

      let linkedOrderId: string | undefined;
      let kdsOrder: Order | undefined;
      if (sendNow) {
        linkedOrderId = `ord-pq-${Date.now()}`;
        kdsOrder = {
          id: linkedOrderId,
          orderNumber,
          restaurantId: ticket.restaurantId,
          restaurantName: ticket.restaurantName,
          branchName: ticket.branchName,
          tableCode: ticket.assignedTableCode || `Q:${ticket.queueToken}`,
          channel: "dine-in",
          status: "sent_to_kitchen",
          items: state.preOrderCart.map((i) => ({
            id: `oi-${i.id}`,
            menuItemId: i.menuItemId,
            name: i.name,
            image: i.image,
            unitPrice: i.unitPrice,
            quantity: i.quantity,
            selectedOptionsSummary: [i.modifiersSummary, "Smart Queue Pre-Order"],
            specialInstructions,
            addedByName: ticket.customerName,
            station: i.kitchenStation,
            isPrepared: false,
          })),
          subtotal,
          discount: 0,
          gst,
          total,
          paymentMethod:
            paymentMethod === "Pay at Table" ? "Cash / Pay at Counter" : paymentMethod,
          paymentStatus: paymentMethod === "Pay at Table" ? "pending" : "paid",
          splitMode: "combined",
          createdAt: nowIso,
          estimatedReadyMins: Math.max(...state.preOrderCart.map((i) => i.prepMins), 10),
          customerName: `${ticket.customerName} (${ticket.queueToken})`,
          customerPhone: ticket.customerPhone,
        };
      }

      const preOrder: QueuePreOrder = {
        id: `po-${Date.now()}`,
        orderNumber,
        ticketId: ticket.id,
        restaurantId: ticket.restaurantId,
        status: sendNow ? "SENT_TO_KDS" : "QUEUED_FOR_KITCHEN",
        items: state.preOrderCart,
        subtotal,
        gst,
        total,
        paymentMethod,
        paymentStatus: paymentMethod === "Pay at Table" ? "pending" : "paid",
        specialInstructions,
        linkedOrderId,
        createdAt: nowIso,
      };

      setState((prev) => ({
        ...prev,
        preOrderCart: [],
        orders: kdsOrder ? [kdsOrder, ...prev.orders] : prev.orders,
        queueSessions: prev.queueSessions.map((s) =>
          s.restaurantId === ticket.restaurantId && sendNow
            ? { ...s, activeKitchenOrders: s.activeKitchenOrders + 1 }
            : s
        ),
        queueTickets: prev.queueTickets.map((t) =>
          t.id === ticket.id
            ? { ...t, preOrder, version: t.version + 1 }
            : t
        ),
        queueEvents: [
          {
            id: `qev-${Date.now()}`,
            restaurantId: ticket.restaurantId,
            ticketId: ticket.id,
            eventType: "PRE_ORDER_SUBMITTED",
            actorType: "CUSTOMER",
            message: `Pre-order ${orderNumber} (₹${total}) attached to ${ticket.queueToken} (${preOrder.status})`,
            createdAt: nowIso,
          },
          ...prev.queueEvents,
        ],
      }));
      showToast(`Pre-order ${orderNumber} synced!`);
      return { ok: true, preOrder };
    },
    [state.queueTickets, state.preOrderCart, state.queueSessions, showToast]
  );

  // Staff RBAC helper
  const isStaffAuthorized = (restaurantId: string, role: StaffRole, activeRestId: string) =>
    role === "Restaurant Owner" || activeRestId === restaurantId;

  const acceptQueueTicket = useCallback(
    (ticketId: string) => {
      setState((prev) => {
        const target = prev.queueTickets.find((t) => t.id === ticketId);
        if (
          !target ||
          !isStaffAuthorized(target.restaurantId, prev.activeStaffRole, prev.activeStaffRestaurantId) ||
          !canTransitionQueueTicket(target.status, "WAITING")
        ) {
          return prev;
        }
        const nowIso = new Date().toISOString();
        const nextTickets = prev.queueTickets.map((t) =>
          t.id === ticketId
            ? { ...t, status: "WAITING" as const, acceptedAt: nowIso, version: t.version + 1 }
            : t
        );
        return recalculateQueue(
          {
            ...prev,
            queueTickets: nextTickets,
            queueEvents: [
              {
                id: `qev-${Date.now()}`,
                restaurantId: target.restaurantId,
                ticketId: target.id,
                eventType: "TICKET_ACCEPTED",
                actorType: "STAFF",
                message: `Accepted ${target.queueToken} (${target.customerName})`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          target.restaurantId,
          "TICKET_ACCEPTED",
          true
        );
      });
      showToast("Ticket accepted into active queue");
    },
    [showToast]
  );

  const rejectQueueTicket = useCallback(
    (ticketId: string, reason?: string) => {
      setState((prev) => {
        const target = prev.queueTickets.find((t) => t.id === ticketId);
        if (
          !target ||
          !isStaffAuthorized(target.restaurantId, prev.activeStaffRole, prev.activeStaffRestaurantId) ||
          !canTransitionQueueTicket(target.status, "REJECTED")
        ) {
          return prev;
        }
        const nowIso = new Date().toISOString();
        const nextTickets = prev.queueTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "REJECTED" as const,
                queuePosition: 0,
                endedAt: nowIso,
                notes: reason || t.notes,
                version: t.version + 1,
              }
            : t
        );
        return recalculateQueue(
          {
            ...prev,
            queueTickets: nextTickets,
            queueNotifications: [
              {
                id: `qn-${Date.now()}`,
                ticketId: target.id,
                title: `Queue Request Declined (${target.queueToken})`,
                body: reason || "Restaurant is unable to seat more guests right now.",
                createdAt: nowIso,
                read: false,
              },
              ...prev.queueNotifications,
            ],
            queueEvents: [
              {
                id: `qev-${Date.now()}`,
                restaurantId: target.restaurantId,
                ticketId: target.id,
                eventType: "TICKET_REJECTED",
                actorType: "STAFF",
                message: `Declined ${target.queueToken}: ${reason || "At capacity"}`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          target.restaurantId,
          "TICKET_REJECTED",
          true
        );
      });
      showToast("Ticket declined");
    },
    [showToast]
  );

  const assignTableAndCallTicket = useCallback(
    (ticketId: string, tableId: string) => {
      const target = state.queueTickets.find((t) => t.id === ticketId);
      const table = state.managedTables.find((tb) => tb.id === tableId);
      if (!target || !table) return { ok: false, error: "Ticket or table not found." };
      if (!isStaffAuthorized(target.restaurantId, state.activeStaffRole, state.activeStaffRestaurantId)) {
        return { ok: false, error: "Not authorized for this restaurant." };
      }
      if (table.status !== "available") {
        return { ok: false, error: `Table ${table.code} is currently ${table.status}.` };
      }
      if (table.seats < target.partySize) {
        return { ok: false, error: `Table ${table.code} seats ${table.seats}, smaller than party of ${target.partySize}.` };
      }
      if (!canTransitionQueueTicket(target.status, "CALLED")) {
        return { ok: false, error: `Ticket ${target.queueToken} must be WAITING first.` };
      }

      const session = state.queueSessions.find((s) => s.restaurantId === target.restaurantId);
      const graceMins = session?.arrivalGraceMinutes || 10;
      const now = Date.now();
      const nowIso = new Date(now).toISOString();
      const deadlineIso = new Date(now + graceMins * 60_000).toISOString();

      setState((prev) => {
        const nextTables = prev.managedTables.map((tb) =>
          tb.id === table.id ? { ...tb, status: "occupied" as const } : tb
        );
        const nextTickets = prev.queueTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "CALLED" as const,
                calledAt: nowIso,
                arrivalDeadlineAt: deadlineIso,
                assignedTableId: table.id,
                assignedTableCode: table.code,
                estimatedWaitMin: 0,
                estimatedWaitMax: 2,
                version: t.version + 1,
              }
            : t
        );
        return recalculateQueue(
          {
            ...prev,
            managedTables: nextTables,
            queueTickets: nextTickets,
            queueNotifications: [
              {
                id: `qn-${now}`,
                ticketId: target.id,
                title: `Table ${table.code} is Ready! (${target.queueToken})`,
                body: `Please confirm arrival within ${graceMins} mins.`,
                createdAt: nowIso,
                read: false,
              },
              ...prev.queueNotifications,
            ],
            queueEvents: [
              {
                id: `qev-${now}`,
                restaurantId: target.restaurantId,
                ticketId: target.id,
                eventType: "CALLED_FOR_TABLE",
                actorType: "STAFF",
                message: `Called ${target.queueToken} for Table ${table.code} (${graceMins}m grace)`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          target.restaurantId,
          "TABLE_ASSIGNED",
          true
        );
      });
      showToast(`Called ${target.queueToken} → Table ${table.code}`);
      return { ok: true };
    },
    [state.queueTickets, state.managedTables, state.activeStaffRole, state.activeStaffRestaurantId, state.queueSessions, showToast]
  );

  const sendQueuePreOrderToKitchen = useCallback(
    (ticketId: string) => {
      setState((prev) => {
        const target = prev.queueTickets.find((t) => t.id === ticketId);
        if (!target || !target.preOrder) return prev;
        if (target.preOrder.status === "SENT_TO_KDS") return prev;
        const nowIso = new Date().toISOString();
        const kdsOrder: Order = {
          id: `ord-pq-${Date.now()}`,
          orderNumber: target.preOrder.orderNumber,
          restaurantId: target.restaurantId,
          restaurantName: target.restaurantName,
          branchName: target.branchName,
          tableCode: target.assignedTableCode || `Q:${target.queueToken}`,
          channel: "dine-in",
          status: "sent_to_kitchen",
          items: target.preOrder.items.map((i) => ({
            id: `oi-${i.id}`,
            menuItemId: i.menuItemId,
            name: i.name,
            image: i.image,
            unitPrice: i.unitPrice,
            quantity: i.quantity,
            selectedOptionsSummary: [i.modifiersSummary, "Smart Queue Pre-Order"],
            addedByName: target.customerName,
            station: i.kitchenStation,
            isPrepared: false,
          })),
          subtotal: target.preOrder.subtotal,
          discount: 0,
          gst: target.preOrder.gst,
          total: target.preOrder.total,
          paymentMethod:
            target.preOrder.paymentMethod === "Pay at Table"
              ? "Cash / Pay at Counter"
              : target.preOrder.paymentMethod,
          paymentStatus: target.preOrder.paymentStatus,
          splitMode: "combined",
          createdAt: nowIso,
          estimatedReadyMins: 12,
          customerName: `${target.customerName} (${target.queueToken})`,
          customerPhone: target.customerPhone,
        };
        return {
          ...prev,
          orders: [kdsOrder, ...prev.orders],
          queueTickets: prev.queueTickets.map((t) =>
            t.id === ticketId && t.preOrder
              ? {
                  ...t,
                  preOrder: {
                    ...t.preOrder,
                    status: "SENT_TO_KDS",
                    linkedOrderId: kdsOrder.id,
                  },
                }
              : t
          ),
          queueEvents: [
            {
              id: `qev-${Date.now()}`,
              restaurantId: target.restaurantId,
              ticketId: target.id,
              eventType: "PRE_ORDER_SENT_TO_KDS",
              actorType: "STAFF",
              message: `Pre-order ${target.preOrder.orderNumber} fired to Kitchen KDS`,
              createdAt: nowIso,
            },
            ...prev.queueEvents,
          ],
        };
      });
      showToast("Pre-order fired to Kitchen KDS");
    },
    [showToast]
  );

  const seatQueueParty = useCallback(
    (ticketId: string) => {
      const target = state.queueTickets.find((t) => t.id === ticketId);
      if (!target) return;
      if (target.preOrder && target.preOrder.status === "QUEUED_FOR_KITCHEN") {
        sendQueuePreOrderToKitchen(ticketId);
      }
      setState((prev) => {
        const fresh = prev.queueTickets.find((t) => t.id === ticketId);
        if (!fresh || !canTransitionQueueTicket(fresh.status, "SEATED")) return prev;
        const nowIso = new Date().toISOString();
        const nextTickets = prev.queueTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "SEATED" as const,
                queuePosition: 0,
                seatedAt: nowIso,
                endedAt: nowIso,
                version: t.version + 1,
              }
            : t
        );
        return recalculateQueue(
          {
            ...prev,
            queueTickets: nextTickets,
            queueEvents: [
              {
                id: `qev-${Date.now()}`,
                restaurantId: fresh.restaurantId,
                ticketId: fresh.id,
                eventType: "PARTY_SEATED",
                actorType: "STAFF",
                message: `Seated ${fresh.queueToken} at Table ${fresh.assignedTableCode || "Assigned"}`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          fresh.restaurantId,
          "PARTY_SEATED",
          true
        );
      });
      showToast(`Seated ${target.queueToken}`);
    },
    [state.queueTickets, sendQueuePreOrderToKitchen, showToast]
  );

  const markQueueNoShow = useCallback(
    (ticketId: string) => {
      setState((prev) => {
        const target = prev.queueTickets.find((t) => t.id === ticketId);
        if (!target || !canTransitionQueueTicket(target.status, "NO_SHOW")) return prev;
        const nowIso = new Date().toISOString();
        const nextTables = target.assignedTableId
          ? prev.managedTables.map((tb) =>
              tb.id === target.assignedTableId
                ? { ...tb, status: "available" as const }
                : tb
            )
          : prev.managedTables;
        const nextTickets = prev.queueTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "NO_SHOW" as const,
                queuePosition: 0,
                endedAt: nowIso,
                version: t.version + 1,
              }
            : t
        );
        return recalculateQueue(
          {
            ...prev,
            managedTables: nextTables,
            queueTickets: nextTickets,
            queueNotifications: [
              {
                id: `qn-${Date.now()}`,
                ticketId: target.id,
                title: `Marked No-Show (${target.queueToken})`,
                body: "Your table hold expired after the grace window.",
                createdAt: nowIso,
                read: false,
              },
              ...prev.queueNotifications,
            ],
            queueEvents: [
              {
                id: `qev-${Date.now()}`,
                restaurantId: target.restaurantId,
                ticketId: target.id,
                eventType: "TICKET_NO_SHOW",
                actorType: "STAFF",
                message: `Marked ${target.queueToken} NO_SHOW & released Table ${target.assignedTableCode || ""}`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          target.restaurantId,
          "TICKET_NO_SHOW",
          true
        );
      });
      showToast("Ticket marked no-show & table freed");
    },
    [showToast]
  );

  const toggleQueuePause = useCallback(
    (restaurantId: string, pause: boolean, reason?: string) => {
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        queueSessions: prev.queueSessions.map((s) =>
          s.restaurantId === restaurantId
            ? {
                ...s,
                status: pause ? "PAUSED" : "OPEN",
                pauseReason: pause ? reason || "Temporarily paused by host" : undefined,
              }
            : s
        ),
        queueEvents: [
          {
            id: `qev-${Date.now()}`,
            restaurantId,
            eventType: pause ? "QUEUE_PAUSED" : "QUEUE_RESUMED",
            actorType: "STAFF",
            message: pause
              ? `Queue paused: ${reason || "Temporarily paused"}`
              : "Virtual queue resumed",
            createdAt: nowIso,
          },
          ...prev.queueEvents,
        ],
      }));
      showToast(pause ? "Virtual queue paused" : "Virtual queue resumed");
    },
    [showToast]
  );

  const updateQueuePolicy = useCallback(
    (restaurantId: string, arrivalGraceMinutes: number, autoExpireMinutes: number) => {
      setState((prev) => ({
        ...prev,
        queueSessions: prev.queueSessions.map((s) =>
          s.restaurantId === restaurantId
            ? {
                ...s,
                arrivalGraceMinutes: Math.max(2, arrivalGraceMinutes),
                autoExpireMinutes: Math.max(15, autoExpireMinutes),
              }
            : s
        ),
      }));
      showToast("Updated Smart Queue arrival & expiry policies");
    },
    [showToast]
  );

  const releaseManagedTable = useCallback(
    (tableId: string) => {
      setState((prev) => {
        const tbl = prev.managedTables.find((t) => t.id === tableId);
        if (!tbl) return prev;
        const nowIso = new Date().toISOString();
        const nextTables = prev.managedTables.map((t) =>
          t.id === tableId ? { ...t, status: "available" as const } : t
        );
        return recalculateQueue(
          {
            ...prev,
            managedTables: nextTables,
            queueEvents: [
              {
                id: `qev-${Date.now()}`,
                restaurantId: tbl.restaurantId,
                eventType: "TABLE_RELEASED",
                actorType: "STAFF",
                message: `Table ${tbl.code} released & clean; wait estimates updated`,
                createdAt: nowIso,
              },
              ...prev.queueEvents,
            ],
          },
          tbl.restaurantId,
          "TABLE_RELEASED",
          true
        );
      });
      showToast("Table released & queue wait times recalculated");
    },
    [showToast]
  );

  const markQueueNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      queueNotifications: prev.queueNotifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const openCustomizer = useCallback((item: MenuItem) => {
    setCustomizingItem(item);
  }, []);

  const closeCustomizer = useCallback(() => {
    setCustomizingItem(null);
  }, []);

  const value = useMemo<DineLoopContextValue>(
    () => ({
      ...state,
      setTheme,
      toggleTheme,
      setArea,
      loginWithOtp,
      loginWithGoogle,
      continueAsGuest,
      logout,
      toggleFavorite,
      joinTableSession,
      leaveTableSession,
      setActiveParticipantId,
      addParticipant,
      addToCart,
      updateCartQty,
      clearCart,
      applyCoupon,
      placeOrder,
      updateOrderStatus,
      toggleOrderItemPrepared,
      settleOrderBill,
      refundOrder,
      redeemCouponInPos,
      sendWaiterRequest,
      updateWaiterRequest,
      toggleItemAvailability,
      setActiveStaffRole,
      setActiveStaffRestaurantId,
      addMenuItem,
      updateMenuItemPrice,
      createTable,
      regenerateTableToken,
      assignTableWaiter,
      mergeTables,
      closeTableSession,
      transferTableOrder,
      createPosOrder,
      addStaffMember,
      toggleStaffShift,
      updateStaffRole,
      adjustIngredientStock,
      addReservation,
      updateReservationStatus,
      setOfflineMode,
      getRestaurantQueueEstimate,
      joinSmartQueue,
      cancelSmartQueueTicket,
      confirmQueueArrival,
      addToPreOrderCart,
      updatePreOrderCartQty,
      clearPreOrderCart,
      submitQueuePreOrder,
      acceptQueueTicket,
      rejectQueueTicket,
      assignTableAndCallTicket,
      seatQueueParty,
      markQueueNoShow,
      toggleQueuePause,
      updateQueuePolicy,
      releaseManagedTable,
      sendQueuePreOrderToKitchen,
      markQueueNotificationsRead,
      customizingItem,
      openCustomizer,
      closeCustomizer,
      qrModalOpen,
      setQrModalOpen,
      toastMessage,
      showToast,
    }),
    [
      state,
      setTheme,
      toggleTheme,
      setArea,
      loginWithOtp,
      loginWithGoogle,
      continueAsGuest,
      logout,
      toggleFavorite,
      joinTableSession,
      leaveTableSession,
      setActiveParticipantId,
      addParticipant,
      addToCart,
      updateCartQty,
      clearCart,
      applyCoupon,
      placeOrder,
      updateOrderStatus,
      toggleOrderItemPrepared,
      settleOrderBill,
      refundOrder,
      redeemCouponInPos,
      sendWaiterRequest,
      updateWaiterRequest,
      toggleItemAvailability,
      setActiveStaffRole,
      setActiveStaffRestaurantId,
      addMenuItem,
      updateMenuItemPrice,
      createTable,
      regenerateTableToken,
      assignTableWaiter,
      mergeTables,
      closeTableSession,
      transferTableOrder,
      createPosOrder,
      addStaffMember,
      toggleStaffShift,
      updateStaffRole,
      adjustIngredientStock,
      addReservation,
      updateReservationStatus,
      setOfflineMode,
      getRestaurantQueueEstimate,
      joinSmartQueue,
      cancelSmartQueueTicket,
      confirmQueueArrival,
      addToPreOrderCart,
      updatePreOrderCartQty,
      clearPreOrderCart,
      submitQueuePreOrder,
      acceptQueueTicket,
      rejectQueueTicket,
      assignTableAndCallTicket,
      seatQueueParty,
      markQueueNoShow,
      toggleQueuePause,
      updateQueuePolicy,
      releaseManagedTable,
      sendQueuePreOrderToKitchen,
      markQueueNotificationsRead,
      customizingItem,
      openCustomizer,
      closeCustomizer,
      qrModalOpen,
      toastMessage,
      showToast,
    ]
  );

  return (
    <DineLoopContext.Provider value={value}>{children}</DineLoopContext.Provider>
  );
}

export function useDineLoop() {
  const ctx = useContext(DineLoopContext);
  if (!ctx) throw new Error("useDineLoop must be used inside DineLoopProvider");
  return ctx;
}

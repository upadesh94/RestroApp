export type ThemeMode = "dark" | "light";

export type OrderingChannel = "dine-in" | "takeaway" | "delivery";

export type OrderStatus =
  | "placed"
  | "accepted"
  | "sent_to_kitchen"
  | "preparing"
  | "ready"
  | "served"
  | "completed"
  | "cancelled";

export type KitchenStation = "Grill & Mains" | "Coffee & Bar" | "Bakery & Sides";

export interface Branch {
  id: string;
  name: string;
  area: string;
  city: string;
  address: string;
  hours: string;
  distanceKm: number;
  isOpen: boolean;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  cuisine: string[];
  rating: number;
  reviewCount: number;
  priceForTwo: number;
  prepTimeMins: number;
  coverImage: string;
  logoImage: string;
  preferredTheme: ThemeMode;
  accentColor: string;
  offerBanner?: {
    badge: string;
    title: string;
    subtitle: string;
    discountLabel: string;
    promoCode: string;
  };
  branches: Branch[];
  tables: {
    id: string;
    code: string;
    token: string;
    seats: number;
    status: "available" | "occupied" | "bill_requested";
    waiterName: string;
  }[];
  reviews: {
    id: string;
    author: string;
    rating: number;
    comment: string;
    date: string;
  }[];
}

export interface ModifierOption {
  id: string;
  label: string;
  sublabel?: string;
  priceDelta: number;
  isDefault?: boolean;
}

export interface ModifierGroup {
  id: string;
  title: string;
  type: "pills" | "toggles";
  required: boolean;
  multiSelect: boolean;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  category: string;
  name: string;
  description: string;
  price: number;
  image: string;
  rating: number;
  ratingCount: number;
  isVeg: boolean;
  isSpicy?: boolean;
  isBestseller?: boolean;
  isAvailable: boolean;
  prepMins: number;
  station: KitchenStation;
  allergens?: string[];
  modifierGroups: ModifierGroup[];
}

export interface TableParticipant {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  isHost?: boolean;
}

export interface CartItem {
  id: string;
  menuItemId: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  image: string;
  isVeg: boolean;
  station: KitchenStation;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  selectedOptionsSummary: string[];
  specialInstructions?: string;
  addedById: string;
  addedByName: string;
}

export interface OrderItemSnapshot {
  id: string;
  menuItemId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedOptionsSummary: string[];
  specialInstructions?: string;
  addedByName: string;
  station: KitchenStation;
  isPrepared: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  restaurantId: string;
  restaurantName: string;
  branchName: string;
  tableCode?: string;
  channel: OrderingChannel;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  gst: number;
  total: number;
  couponCode?: string;
  paymentMethod: "UPI" | "Card" | "Cash / Pay at Counter";
  paymentStatus: "paid" | "pending" | "refunded";
  splitMode: "combined" | "equal" | "individual";
  createdAt: string;
  estimatedReadyMins: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress?: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minBill: number;
  maxDiscount: number;
  expiresAt: string;
  restaurantName: string;
  status: "active" | "used" | "expired";
  qrPayload: string;
}

export interface PointsTransaction {
  id: string;
  title: string;
  restaurantName: string;
  points: number;
  type: "earned" | "redeemed" | "reversed";
  createdAt: string;
  orderNumber?: string;
}

export interface WaiterRequest {
  id: string;
  tableCode: string;
  restaurantName: string;
  type: "Call Waiter" | "Request Water" | "Extra Cutlery" | "Request Bill";
  status: "pending" | "acknowledged" | "resolved";
  createdAt: string;
}

export interface UserProfile {
  isAuthenticated: boolean;
  isGuest: boolean;
  name: string;
  phone: string;
  email?: string;
  avatarInitials: string;
  membershipTier: "Bronze" | "Silver" | "Gold";
  pointsBalance: number;
  savedAddresses: string[];
}

export type StaffRole =
  | "Restaurant Owner"
  | "Branch Manager"
  | "Kitchen Staff"
  | "Waiter"
  | "Cashier"
  | "Coupon Operator";

export interface ManagedTable {
  id: string;
  restaurantId: string;
  code: string;
  token: string;
  nfcTagId: string;
  seats: number;
  status: "available" | "occupied" | "bill_requested";
  waiterName: string;
  mergedWith?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  branchName: string;
  phone: string;
  onShift: boolean;
  ordersHandledToday: number;
}

export interface InventoryIngredient {
  id: string;
  restaurantId: string;
  name: string;
  unit: string;
  stockQty: number;
  minLevel: number;
  costPerUnit: number;
  expiryDate: string;
  supplierName: string;
}

export interface TableReservation {
  id: string;
  restaurantId: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  timeSlot: string;
  tableCode: string;
  status: "confirmed" | "seated" | "cancelled" | "no_show";
  notes?: string;
}

export type QueueSessionStatus = "OPEN" | "PAUSED" | "CLOSED";

export type QueueTicketStatus =
  | "REQUESTED"
  | "WAITING"
  | "CALLED"
  | "ARRIVAL_CONFIRMED"
  | "SEATED"
  | "REJECTED"
  | "CANCELLED"
  | "EXPIRED"
  | "NO_SHOW";

export type SeatingZone = "ANY" | "INDOOR" | "OUTDOOR" | "BOOTH";

export interface QueueSessionConfig {
  id: string;
  restaurantId: string;
  status: QueueSessionStatus;
  pauseReason?: string;
  nextSequenceNumber: number;
  avgTurnoverMinutes: number;
  kitchenCapacityLimit: number;
  activeKitchenOrders: number;
  arrivalGraceMinutes: number;
  autoExpireMinutes: number;
  allowPreOrder: boolean;
}

export interface QueueWaitEstimate {
  restaurantId: string;
  partySize: number;
  groupsAhead: number;
  matchingTablesTotal: number;
  matchingTablesFree: number;
  upcomingReservationsCount: number;
  historicalTurnoverMin: number;
  minWaitMinutes: number;
  maxWaitMinutes: number;
  triggerReason: string;
  calculatedAt: string;
}

export interface QueuePreOrderItem {
  id: string;
  menuItemId: string;
  name: string;
  image: string;
  kitchenStation: KitchenStation;
  unitPrice: number;
  quantity: number;
  modifiersSummary: string;
  prepMins: number;
}

export interface QueuePreOrder {
  id: string;
  orderNumber: string;
  ticketId: string;
  restaurantId: string;
  status: "QUEUED_FOR_KITCHEN" | "SENT_TO_KDS" | "PREPARING" | "READY" | "SERVED";
  items: QueuePreOrderItem[];
  subtotal: number;
  gst: number;
  total: number;
  paymentMethod: "UPI" | "Card" | "Pay at Table";
  paymentStatus: "paid" | "pending";
  specialInstructions?: string;
  linkedOrderId?: string;
  createdAt: string;
}

export interface QueueTicket {
  id: string;
  restaurantId: string;
  restaurantSlug: string;
  restaurantName: string;
  branchName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  queueToken: string;
  partySize: number;
  seatingPreference: SeatingZone;
  status: QueueTicketStatus;
  queuePosition: number;
  estimatedWaitMin: number;
  estimatedWaitMax: number;
  notes?: string;
  joinedAt: string;
  acceptedAt?: string;
  calledAt?: string;
  arrivalDeadlineAt?: string;
  arrivalConfirmedAt?: string;
  seatedAt?: string;
  expiresAt: string;
  endedAt?: string;
  assignedTableId?: string;
  assignedTableCode?: string;
  preOrder?: QueuePreOrder;
  version: number;
}

export interface QueueEventLog {
  id: string;
  restaurantId: string;
  ticketId?: string;
  eventType: string;
  actorType: "CUSTOMER" | "STAFF" | "SYSTEM";
  message: string;
  createdAt: string;
}

export interface QueueNotificationItem {
  id: string;
  ticketId: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

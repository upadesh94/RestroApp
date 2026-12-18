"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ChefHat,
  Clock3,
  Compass,
  CreditCard,
  Gift,
  LayoutDashboard,
  Moon,
  QrCode,
  ShoppingBag,
  Sun,
  Users,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { isActiveQueueStatus } from "@/lib/smartQueueEngine";
import { DishImage } from "./DishImage";
import { StaffRole } from "@/types/models";
import { DishCustomizerModal } from "./DishCustomizerModal";
import { QrTableSimulatorModal } from "./QrTableSimulatorModal";

const STAFF_ROLES: StaffRole[] = [
  "Restaurant Owner",
  "Branch Manager",
  "Kitchen Staff",
  "Waiter",
  "Cashier",
  "Coupon Operator",
];

export function DineLoopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    cart,
    activeTable,
    user,
    setQrModalOpen,
    toastMessage,
    activeStaffRole,
    setActiveStaffRole,
    activeStaffRestaurantId,
    setActiveStaffRestaurantId,
    queueTickets,
  } = useDineLoop();

  const isStaffRoute = pathname.startsWith("/staff");
  const isOnboardingRoute =
    pathname === "/onboarding" || pathname === "/auth";

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const myActiveTicket = queueTickets.find(
    (t) =>
      (t.customerId === "usr-alex" || t.customerId === "usr-guest") &&
      isActiveQueueStatus(t.status)
  );

  const customerTabs = [
    { href: "/", label: "Explore", icon: Compass },
    {
      href: myActiveTicket ? `/queue/ticket/${myActiveTicket.id}` : "/queue",
      label: "Queue",
      icon: Clock3,
      badge: myActiveTicket ? 1 : 0,
    },
    {
      href: activeTable
        ? `/r/${activeTable.restaurantSlug}/t/${activeTable.token}`
        : "/menu/ember-and-bun",
      label: "Menu",
      icon: UtensilsCrossed,
    },
    { href: "/cart", label: "Cart", icon: ShoppingBag, badge: cartCount },
    { href: "/rewards", label: "Rewards", icon: Gift },
  ];

  const staffTabs = [
    { href: "/staff/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/staff/queue", label: "Smart Queue", icon: Clock3 },
    { href: "/staff/kds", label: "KDS", icon: ChefHat },
    { href: "/staff/pos", label: "POS", icon: CreditCard },
    { href: "/staff/tables", label: "Tables & QR", icon: Utensils },
    { href: "/staff/menu", label: "Menu", icon: UtensilsCrossed },
    { href: "/staff/team", label: "Team", icon: Users },
    { href: "/staff/operations", label: "Inventory & Bookings", icon: Boxes },
  ];

  return (
    <div className="dineloop-backdrop min-h-screen flex flex-col">
      {/* Global Top Bar (Hidden only on full-bleed onboarding if desired, kept accessible for demo switching) */}
      {!isOnboardingRoute && (
        <header className="sticky top-0 z-30 dl-glass border-b border-[var(--border-subtle)]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2.5 group">
                <DishImage
                  src="/images/dineloop_logo.jpg"
                  alt="DineLoop Logo"
                  className="h-9 w-9 rounded-xl object-cover shadow-md border border-[var(--accent-primary)]/40 transition group-hover:scale-105"
                />
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-extrabold tracking-tight">
                      DineLoop
                    </span>
                    <span className="hidden sm:inline-block rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      Beta
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                    Your table. Your way.
                  </p>
                </div>
              </Link>
            </div>

            {/* Desktop Workspace Switcher */}
            <nav className="hidden md:flex items-center gap-1 rounded-full bg-[var(--bg-surface-elevated)]/80 p-1 border border-[var(--border-subtle)]">
              <Link
                href="/"
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  pathname === "/"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Discovery
              </Link>
              <Link
                href="/queue"
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  pathname.startsWith("/queue")
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Smart Queue
                {myActiveTicket && (
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </Link>
              <Link
                href={
                  activeTable
                    ? `/r/${activeTable.restaurantSlug}/t/${activeTable.token}`
                    : "/menu/ember-and-bun"
                }
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  pathname.startsWith("/r/") || pathname.startsWith("/menu/")
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                QR Table Menu
              </Link>
              <Link
                href="/rewards"
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  pathname.startsWith("/rewards")
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Rewards
              </Link>
              <Link
                href="/staff/dashboard"
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isStaffRoute
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Manager & Staff
              </Link>
            </nav>

            {/* Utility Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:border-[var(--border-strong)] transition"
                title="Simulate QR/NFC Table Scan"
              >
                <QrCode className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="hidden sm:inline">Scan QR</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:border-[var(--border-strong)] transition"
                aria-label="Toggle Light/Dark theme"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span className="hidden lg:inline">Cream Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#3B281E]" />
                    <span className="hidden lg:inline">Ember Dark</span>
                  </>
                )}
              </button>

              <Link
                href="/cart"
                className="relative hidden md:inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] px-3.5 py-1.5 text-xs font-bold shadow-sm hover:opacity-95 transition"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{cartCount}</span>
              </Link>

              <Link
                href={user.isAuthenticated ? "/profile" : "/auth"}
                className="flex h-8 w-8 items-center justify-center rounded-full overflow-hidden border border-[var(--accent-primary)]/70 shadow-sm"
                title={user.name}
              >
                <DishImage
                  src="/images/user_avatar.jpg"
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              </Link>
            </div>
          </div>

          {/* Staff Sub-navigation Bar when in /staff/* */}
          {isStaffRoute && (
            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80">
              <div className="mx-auto flex max-w-6xl flex-col lg:flex-row lg:items-center justify-between px-4 sm:px-6 py-2 gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {staffTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = pathname === tab.href;
                    return (
                      <Link
                        key={tab.href}
                        href={tab.href}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                            : "dl-pill hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {tab.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={activeStaffRestaurantId}
                    onChange={(e) => setActiveStaffRestaurantId(e.target.value)}
                    aria-label="Select tenant restaurant"
                    className="dl-pill rounded-full px-3 py-1 text-xs font-semibold focus:outline-none cursor-pointer"
                  >
                    {RESTAURANTS.map((r) => (
                      <option key={r.id} value={r.id} className="text-black">
                        {r.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={activeStaffRole}
                    onChange={(e) => setActiveStaffRole(e.target.value as StaffRole)}
                    aria-label="Select staff role"
                    className="dl-pill rounded-full px-3 py-1 text-xs font-semibold focus:outline-none cursor-pointer"
                  >
                    {STAFF_ROLES.map((role) => (
                      <option key={role} value={role} className="text-black">
                        Role: {role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </header>
      )}

      {/* Main Page Content */}
      <main
        className={`flex-1 ${
          isOnboardingRoute ? "" : "pb-24 md:pb-10"
        }`}
      >
        {children}
      </main>

      {/* Mobile Floating Glass Bottom Navigation (Customer Views) */}
      {!isOnboardingRoute && !isStaffRoute && (
        <nav
          aria-label="Customer bottom navigation"
          className="fixed bottom-3 left-3 right-3 z-40 md:hidden"
        >
          <div className="dl-glass mx-auto flex max-w-md items-center justify-around rounded-full px-2 py-2 shadow-2xl">
            {customerTabs.map((tab) => {
              const Icon = tab.icon;
              const active =
                tab.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(tab.href.split("/").slice(0, 2).join("/")) &&
                    tab.href !== "/";

              return (
                <Link
                  key={tab.label}
                  href={tab.href}
                  className={`relative flex flex-col items-center gap-0.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "text-[var(--accent-primary)]"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {typeof tab.badge === "number" && tab.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-bold text-[var(--accent-primary-text)]">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Mobile Staff Bottom Switcher */}
      {isStaffRoute && (
        <nav className="fixed bottom-3 left-3 right-3 z-40 md:hidden">
          <div className="dl-glass mx-auto flex max-w-md items-center justify-around rounded-full px-2 py-2 shadow-2xl">
            {staffTabs.map((tab) => {
              const Icon = tab.icon;
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "text-[var(--accent-primary)]"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
            <Link
              href="/"
              className="flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)]"
            >
              <Compass className="h-5 w-5" />
              <span>Customer</span>
            </Link>
          </div>
        </nav>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--accent-primary-text)] shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
          {toastMessage}
        </div>
      )}

      {/* Global Modals */}
      <DishCustomizerModal />
      <QrTableSimulatorModal />
    </div>
  );
}

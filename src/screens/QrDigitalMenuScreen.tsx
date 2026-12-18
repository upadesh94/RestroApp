"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  Clock,
  Droplets,
  Heart,
  MapPin,
  Nfc,
  Plus,
  QrCode,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { formatINR } from "@/lib/formatting";
import { DishImage } from "@/components/DishImage";

interface QrDigitalMenuScreenProps {
  restaurantSlug: string;
  tableToken?: string;
}

export function QrDigitalMenuScreen({
  restaurantSlug,
  tableToken,
}: QrDigitalMenuScreenProps) {
  const restaurant = useMemo(
    () => RESTAURANTS.find((r) => r.slug === restaurantSlug) || RESTAURANTS[0],
    [restaurantSlug]
  );

  const tableObj = useMemo(() => {
    if (!tableToken) return restaurant.tables[0];
    return (
      restaurant.tables.find((t) => t.token === tableToken) || {
        id: "t-verified",
        code: "T-04",
        token: tableToken,
        seats: 4,
        status: "occupied" as const,
        waiterName: "Meera",
      }
    );
  }, [restaurant, tableToken]);

  const {
    activeTable,
    joinTableSession,
    participants,
    activeParticipantId,
    setActiveParticipantId,
    addParticipant,
    cart,
    favorites,
    toggleFavorite,
    openCustomizer,
    menuItems,
    menuAvailability,
    sendWaiterRequest,
    setQrModalOpen,
  } = useDineLoop();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [branchIdx, setBranchIdx] = useState(0);
  const [newFriendName, setNewFriendName] = useState("");
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    if (
      tableToken &&
      (!activeTable ||
        activeTable.token !== tableToken ||
        activeTable.restaurantId !== restaurant.id)
    ) {
      joinTableSession({
        restaurantId: restaurant.id,
        restaurantSlug: restaurant.slug,
        restaurantName: restaurant.name,
        branchName: restaurant.branches[0].name,
        tableCode: tableObj.code,
        token: tableToken,
      });
    }
  }, [tableToken, activeTable, restaurant, tableObj.code, joinTableSession]);

  const restaurantItems = useMemo(
    () => menuItems.filter((m) => m.restaurantId === restaurant.id),
    [menuItems, restaurant.id]
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(restaurantItems.map((m) => m.category)))],
    [restaurantItems]
  );

  const filteredItems = useMemo(() => {
    return restaurantItems.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [restaurantItems, vegOnly, selectedCategory, search]);

  const cartCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const cartTotal = cart.reduce((acc, c) => acc + c.unitPrice * c.quantity, 0);
  const activeBranch = restaurant.branches[branchIdx] || restaurant.branches[0];

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    addParticipant(newFriendName);
    setNewFriendName("");
    setShowInvite(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-4 pb-20 space-y-6">
      {/* Verified QR / NFC Table Header Banner */}
      <section className="dl-card overflow-hidden rounded-[28px]">
        <div className="relative h-44 sm:h-52 w-full overflow-hidden">
          <DishImage
            src={restaurant.coverImage}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white border border-white/15">
              {tableToken ? (
                <>
                  <Nfc className="h-3.5 w-3.5 text-[#C6FF42]" />
                  Verified Table {tableObj.code}
                </>
              ) : (
                <>
                  <QrCode className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Digital Browser Menu
                </>
              )}
            </span>

            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="rounded-full bg-black/55 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white border border-white/15 hover:bg-black/75"
            >
              Switch Table / QR
            </button>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
            <div>
              <div className="flex items-center gap-2.5">
                <DishImage
                  src={restaurant.logoImage}
                  alt={restaurant.name}
                  className="h-9 w-9 rounded-full object-cover border border-white/30"
                />
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {restaurant.name}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                {restaurant.tagline}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md px-2.5 py-1 font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {restaurant.rating} ({restaurant.reviewCount})
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md px-2.5 py-1 font-mono">
                <Clock className="h-3.5 w-3.5" />~{restaurant.prepTimeMins}m
              </span>
            </div>
          </div>
        </div>

        {/* Branch + Opaque Token + Shared Table Strip */}
        <div className="p-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <select
                value={branchIdx}
                onChange={(e) => setBranchIdx(Number(e.target.value))}
                aria-label="Select branch"
                className="bg-transparent font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                {restaurant.branches.map((b, idx) => (
                  <option key={b.id} value={idx} className="text-black">
                    {b.name} ({b.hours})
                  </option>
                ))}
              </select>
              <span>•</span>
              <span className="text-emerald-500 font-semibold">
                {activeBranch.isOpen ? "Open Now" : "Closed"}
              </span>
            </div>

            {tableToken && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-muted)]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Opaque Session: {tableToken}
              </div>
            )}
          </div>

          {/* Shared Table Session Participants */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Users className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>Shared Table Session ({tableObj.code})</span>
                <span className="text-[11px] font-normal text-[var(--text-muted)]">
                  Tap a diner to add items for them
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowInvite((s) => !s)}
                className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                + Simulate Friend Scan
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {participants.map((p) => {
                const selected = p.id === activeParticipantId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveParticipantId(p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                        : "dl-pill"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.avatarColor }}
                    />
                    {p.name}
                  </button>
                );
              })}
            </div>

            {showInvite && (
              <form onSubmit={handleAddFriend} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  placeholder="Friend's name (e.g., Kabir)..."
                  className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  className="dl-btn-primary rounded-full px-4 py-1.5 text-xs font-bold"
                >
                  Join Table
                </button>
              </form>
            )}
          </div>

          {/* Waiter Assistance Quick Actions */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] shrink-0 mr-1">
              Table Service:
            </span>
            <button
              type="button"
              onClick={() =>
                sendWaiterRequest("Call Waiter", tableObj.code, restaurant.name)
              }
              className="dl-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
            >
              <BellRing className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Call Waiter
            </button>
            <button
              type="button"
              onClick={() =>
                sendWaiterRequest("Request Water", tableObj.code, restaurant.name)
              }
              className="dl-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
            >
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              Water
            </button>
            <button
              type="button"
              onClick={() =>
                sendWaiterRequest("Extra Cutlery", tableObj.code, restaurant.name)
              }
              className="dl-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
            >
              <Utensils className="h-3.5 w-3.5 text-amber-400" />
              Cutlery
            </button>
            <button
              type="button"
              onClick={() =>
                sendWaiterRequest("Request Bill", tableObj.code, restaurant.name)
              }
              className="dl-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
            >
              <Receipt className="h-3.5 w-3.5 text-emerald-500" />
              Request Bill
            </button>
          </div>
        </div>
      </section>

      {/* Search + Veg Toggle + Sticky Categories */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="dl-card flex flex-1 items-center gap-3 rounded-2xl px-4 py-2.5">
            <Search className="h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${restaurant.name} menu...`}
              className="w-full bg-transparent text-sm placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold border transition ${
              vegOnly
                ? "bg-emerald-600 text-white border-transparent"
                : "dl-card text-[var(--text-secondary)]"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Veg Only
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                    : "dl-pill hover:border-[var(--border-strong)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map((item) => {
          const available = menuAvailability[item.id] ?? item.isAvailable;
          const isFav = favorites.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => available && openCustomizer(item)}
              className={`dl-card flex gap-3.5 rounded-3xl p-3.5 transition ${
                available
                  ? "cursor-pointer hover:border-[var(--border-strong)]"
                  : "opacity-60 cursor-not-allowed"
              }`}
            >
              <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-2xl">
                <DishImage
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
                {!available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/65 text-[11px] font-bold text-white">
                    Unavailable
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded border bg-white ${
                          item.isVeg ? "border-emerald-600" : "border-rose-600"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            item.isVeg ? "bg-emerald-600" : "bg-rose-600"
                          }`}
                        />
                      </span>
                      {item.isSpicy && (
                        <span className="rounded-full bg-[#FF6B4A]/20 px-2 py-0.5 text-[10px] font-bold text-[#FF6B4A]">
                          Spicy
                        </span>
                      )}
                      {item.isBestseller && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-primary)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                          <Sparkles className="h-2.5 w-2.5" />
                          Bestseller
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item.id);
                      }}
                      className="text-[var(--text-muted)] hover:text-[#FF6B4A]"
                      aria-label="Favorite"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav ? "fill-[#FF6B4A] text-[#FF6B4A]" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <h3 className="mt-1.5 text-base font-extrabold leading-snug truncate">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-base font-extrabold">
                      {formatINR(item.price)}
                    </span>
                    <span className="ml-2 text-[11px] text-[var(--text-muted)]">
                      • {item.prepMins}m
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!available}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (available) openCustomizer(item);
                    }}
                    className="dl-btn-primary inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {item.modifierGroups.length > 0 ? "Customize" : "Add"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Floating View Cart Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 z-30 pointer-events-none">
          <div className="mx-auto max-w-xl pointer-events-auto">
            <Link
              href="/cart"
              className="dl-btn-primary flex items-center justify-between rounded-full px-5 py-3.5 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div className="text-left">
                  <div className="text-xs font-bold">
                    {cartCount} {cartCount === 1 ? "item" : "items"} in Shared Cart
                  </div>
                  <div className="text-[11px] opacity-85 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Table {tableObj.code} • Split or pay together
                  </div>
                </div>
              </div>
              <div className="font-mono text-sm font-extrabold">
                {formatINR(cartTotal)} →
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

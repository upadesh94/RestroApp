"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Plus,
  QrCode,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import {
  CITIES_AND_AREAS,
  DISCOVERY_CATEGORIES,
  RESTAURANTS,
} from "@/data/mockRestaurantData";
import { formatINR } from "@/lib/formatting";
import { DishImage } from "@/components/DishImage";

export function DiscoveryHomeScreen() {
  const {
    user,
    area,
    setArea,
    activeTable,
    favorites,
    toggleFavorite,
    openCustomizer,
    setQrModalOpen,
    menuItems,
    menuAvailability,
    orders,
    theme,
  } = useDineLoop();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const liveOrder = useMemo(
    () =>
      orders.find(
        (o) => o.status !== "completed" && o.status !== "cancelled"
      ),
    [orders]
  );

  const filteredDishes = useMemo(() => {
    return menuItems.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const rest = RESTAURANTS.find((r) => r.id === item.restaurantId);
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (rest?.name.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [menuItems, selectedCategory, searchQuery, vegOnly]);

  const filteredRestaurants = useMemo(() => {
    if (!searchQuery.trim() && selectedCategory === "All") return RESTAURANTS;
    return RESTAURANTS.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchesCat =
        selectedCategory === "All" ||
        r.cuisine.some((c) =>
          c.toLowerCase().includes(selectedCategory.toLowerCase())
        ) ||
        menuItems.some(
          (m) => m.restaurantId === r.id && m.category === selectedCategory
        );
      const matchesQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.some((c) => c.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [menuItems, searchQuery, selectedCategory]);

  const featuredCombo =
    menuItems.find((i) => i.id === "item-spicy-combo") || menuItems[0];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-7 animate-fade-up">
      {/* Active Table Banner / Live Order Tracker Pill */}
      {(activeTable || liveOrder) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeTable && (
            <Link
              href={`/r/${activeTable.restaurantSlug}/t/${activeTable.token}`}
              className="dl-card flex items-center justify-between rounded-2xl px-4 py-3 hover:border-[var(--accent-primary)] transition"
            >
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
                  <QrCode className="h-5 w-5" />
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse-ring" />
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-surface)]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[var(--accent-primary)] flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    Active Shared Table • {activeTable.tableCode}
                  </div>
                  <div className="text-sm font-bold">
                    {activeTable.restaurantName} ({activeTable.branchName})
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1">
                Menu <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          )}

          {liveOrder && (
            <Link
              href={`/orders/${liveOrder.id}`}
              className="dl-card flex items-center justify-between rounded-2xl px-4 py-3 hover:border-[var(--accent-primary)] transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wide">
                    Live Order {liveOrder.orderNumber} •{" "}
                    {liveOrder.status.replaceAll("_", " ")}
                  </div>
                  <div className="text-sm font-bold">
                    {liveOrder.restaurantName} • {formatINR(liveOrder.total)}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1">
                Track <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          )}
        </div>
      )}

      {/* Greeting + Location Row */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1 font-medium">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                aria-label="Select neighborhood"
                className="bg-transparent font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                {CITIES_AND_AREAS.map((cityArea) => (
                  <option key={cityArea} value={cityArea} className="text-black">
                    {cityArea}
                  </option>
                ))}
              </select>
            </span>
            <span>•</span>
            <span>
              {theme === "dark"
                ? "Hi, " + user.name.split(" ")[0]
                : "Good morning, " + user.name.split(" ")[0]}
            </span>
          </div>

          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
            {theme === "dark" ? (
              <>
                Good Food <br className="sm:hidden" />
                Good{" "}
                <span className="text-[var(--accent-primary)]">Mood!</span>
              </>
            ) : (
              <>
                What would you <br className="sm:hidden" />
                like{" "}
                <span className="text-[var(--accent-coral)]">today?</span>
              </>
            )}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="dl-pill rounded-full px-3.5 py-2 text-xs font-semibold hover:border-[var(--border-strong)] transition"
          >
            Preview Onboarding
          </Link>
          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="dl-btn-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
          >
            <QrCode className="h-4 w-4" />
            Scan Table QR
          </button>
        </div>
      </section>

      {/* Search Bar & Filter */}
      <section className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="dl-card flex flex-1 items-center gap-3 rounded-2xl px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your favorite food, cafe or dish..."
              className="w-full bg-transparent text-sm placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Clear
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`dl-card flex h-12 w-12 items-center justify-center rounded-2xl transition ${
              showFilters || vegOnly
                ? "border-[var(--accent-primary)] text-[var(--accent-primary)]"
                : "text-[var(--text-secondary)]"
            }`}
            aria-label="Toggle dietary filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {showFilters && (
          <div className="dl-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                  vegOnly
                    ? "bg-emerald-600 text-white border-transparent"
                    : "dl-pill"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                Pure Veg Only
              </button>
              <Link
                href="/rewards"
                className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Has Active Offers
              </Link>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              Showing {filteredDishes.length} dishes across{" "}
              {filteredRestaurants.length} spots
            </span>
          </div>
        )}
      </section>

      {/* Category Strip */}
      <section className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {DISCOVERY_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2.5 min-w-[78px] border transition ${
                active
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent shadow-md"
                  : "dl-card text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              }`}
            >
              <DishImage
                src={cat.image}
                alt={cat.label}
                className="h-9 w-9 rounded-full object-cover border border-white/20"
              />
              <span className="text-xs font-semibold">{cat.label}</span>
            </button>
          );
        })}
      </section>

      {/* Limited Time Offer Banner (Inspired by Image 1 Hero Promo Card) */}
      <section className="dl-card relative overflow-hidden rounded-[28px] p-5 sm:p-7">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 space-y-3 z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-bold text-[var(--accent-primary)]">
              <Flame className="h-3.5 w-3.5" />
              Limited Time Offer • Code BURGER20
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Spicy Burger{" "}
              <span className="text-[var(--accent-primary)]">Combo</span>
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md">
              Crispy Spicy Chicken Burger paired with golden truffle fries and
              smoked lime craft fizz. Fresh off the Ember & Bun grill.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openCustomizer(featuredCombo)}
                className="dl-btn-primary rounded-full px-6 py-2.5 text-sm font-bold"
              >
                Order Now • {formatINR(featuredCombo.price)}
              </button>
              <span className="rounded-2xl border border-[var(--border-strong)] px-3.5 py-2 text-xs font-extrabold tracking-wider">
                20% OFF
              </span>
            </div>
          </div>

          <div className="md:col-span-5 relative h-48 sm:h-56 rounded-2xl overflow-hidden">
            <DishImage
              src={featuredCombo.image}
              alt="Spicy Burger Combo"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute bottom-3 right-3 rounded-full bg-black/65 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white">
              Ember & Bun • 16 mins
            </div>
          </div>
        </div>
      </section>

      {/* Popular Now Dishes Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">
              Popular Now
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Tap any dish to customize size, toppings, milk or spice level
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
              setVegOnly(false);
            }}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            View All
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredDishes.map((item) => {
            const isFav = favorites.includes(item.id);
            const available = menuAvailability[item.id] ?? item.isAvailable;
            const rest = RESTAURANTS.find((r) => r.id === item.restaurantId);

            return (
              <div
                key={item.id}
                onClick={() => available && openCustomizer(item)}
                className={`dl-card group relative flex flex-col overflow-hidden rounded-3xl p-2.5 transition ${
                  available
                    ? "cursor-pointer hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                    : "opacity-60 cursor-not-allowed"
                }`}
              >
                <div className="relative h-36 sm:h-40 w-full overflow-hidden rounded-2xl">
                  <DishImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                  {/* Top Badges */}
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                    {item.isSpicy ? (
                      <span className="rounded-full bg-[#FF6B4A] px-2 py-0.5 text-[10px] font-bold text-white">
                        Spicy
                      </span>
                    ) : (
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded bg-white/95 border ${
                          item.isVeg ? "border-emerald-600" : "border-rose-600"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            item.isVeg ? "bg-emerald-600" : "bg-rose-600"
                          }`}
                        />
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item.id);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 backdrop-blur-md text-white hover:bg-black/65"
                      aria-label={`Save ${item.name}`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isFav ? "fill-[#FF6B4A] text-[#FF6B4A]" : "text-white"
                        }`}
                      />
                    </button>
                  </div>

                  {!available && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-bold text-white">
                      Sold Out
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between px-1 pt-2.5 pb-1">
                  <div>
                    <div className="text-[11px] font-medium text-[var(--text-muted)] truncate">
                      {rest?.name}
                    </div>
                    <h3 className="text-sm font-bold leading-snug line-clamp-2 mt-0.5">
                      {item.name}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-mono text-sm font-extrabold">
                      {formatINR(item.price)}
                    </span>
                    <button
                      type="button"
                      disabled={!available}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (available) openCustomizer(item);
                      }}
                      className="dl-btn-primary flex h-8 w-8 items-center justify-center rounded-full disabled:opacity-40"
                      aria-label={`Customize and add ${item.name}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trending Cafes & Restaurants */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">
              Trending Near {area.split(",")[0]}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Multi-branch storefronts with instant QR/NFC table ordering
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredRestaurants.map((rest) => {
            const branch = rest.branches[0];
            return (
              <Link
                key={rest.id}
                href={`/restaurants/${rest.slug}`}
                className="dl-card group overflow-hidden rounded-3xl transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <DishImage
                    src={rest.coverImage}
                    alt={rest.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-white">
                    <DishImage
                      src={rest.logoImage}
                      alt={rest.name}
                      className="h-4 w-4 rounded-full object-cover"
                    />
                    {rest.cuisine[0]}
                  </div>
                  <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-white">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {rest.rating}
                  </div>
                  {rest.offerBanner && (
                    <div className="absolute bottom-3 left-3 rounded-full bg-[var(--accent-primary)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-primary-text)]">
                      {rest.offerBanner.discountLabel} • {rest.offerBanner.promoCode}
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold">{rest.name}</h3>
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      ₹{rest.priceForTwo} for two
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                    {rest.tagline}
                  </p>
                  <div className="pt-1 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>
                      {branch.area} • {branch.distanceKm} km
                    </span>
                    <span className="font-semibold text-[var(--accent-primary)] inline-flex items-center gap-1">
                      Open Menu <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

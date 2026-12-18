"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search, Sparkles } from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { KitchenStation } from "@/types/models";
import { DishImage } from "@/components/DishImage";
import { formatINR } from "@/lib/formatting";

const SAMPLE_DISH_IMAGES = [
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85",
];

export function MenuManagementScreen() {
  const {
    activeStaffRestaurantId,
    menuItems,
    menuAvailability,
    toggleItemAvailability,
    updateMenuItemPrice,
    addMenuItem,
  } = useDineLoop();

  const restaurant =
    RESTAURANTS.find((r) => r.id === activeStaffRestaurantId) || RESTAURANTS[0];

  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});

  // New Dish Form
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Burgers");
  const [price, setPrice] = useState("299");
  const [prepMins, setPrepMins] = useState("12");
  const [station, setStation] = useState<KitchenStation>("Grill & Mains");
  const [isVeg, setIsVeg] = useState(true);
  const [isSpicy, setIsSpicy] = useState(false);
  const [description, setDescription] = useState("");

  const outletItems = useMemo(() => {
    return menuItems
      .filter((m) => m.restaurantId === restaurant.id)
      .filter(
        (m) =>
          !search.trim() ||
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.category.toLowerCase().includes(search.toLowerCase())
      );
  }, [menuItems, restaurant.id, search]);

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMenuItem({
      restaurantId: restaurant.id,
      category: category.trim() || "Specials",
      name: name.trim(),
      description:
        description.trim() || "Chef's fresh seasonal preparation crafted to order.",
      price: Math.max(20, Number(price) || 199),
      image:
        SAMPLE_DISH_IMAGES[
          Math.floor(Math.random() * SAMPLE_DISH_IMAGES.length)
        ],
      isVeg,
      isSpicy,
      isBestseller: true,
      isAvailable: true,
      prepMins: Math.max(2, Number(prepMins) || 10),
      station,
    });
    setName("");
    setDescription("");
    setShowAdd(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            Catalog & Pricing Manager • {restaurant.name}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Menu Management ({outletItems.length} Dishes)
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          {showAdd ? "Close Form" : "Add New Dish"}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddDish}
          className="dl-card rounded-3xl p-5 space-y-4 border border-[var(--accent-primary)]/40"
        >
          <div className="text-sm font-extrabold flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            Publish New Item to Live Digital Menu
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dish Name (e.g. Matcha Iced Latte)"
              className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (Burgers, Coffee...)"
              className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
            />
            <input
              type="number"
              min={20}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price (INR)"
              className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs font-mono"
            />
            <select
              value={station}
              onChange={(e) => setStation(e.target.value as KitchenStation)}
              className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
            >
              <option value="Grill & Mains" className="text-black">Grill & Mains</option>
              <option value="Coffee & Bar" className="text-black">Coffee & Bar</option>
              <option value="Bakery & Sides" className="text-black">Bakery & Sides</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="sm:col-span-6 dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
            />
            <input
              type="number"
              min={2}
              value={prepMins}
              onChange={(e) => setPrepMins(e.target.value)}
              placeholder="Prep mins"
              className="sm:col-span-2 dl-pill rounded-2xl px-3.5 py-2.5 text-xs font-mono"
            />
            <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isVeg}
                onChange={(e) => setIsVeg(e.target.checked)}
              />
              Pure Veg
            </label>
            <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isSpicy}
                onChange={(e) => setIsSpicy(e.target.checked)}
              />
              Spicy Tag
            </label>
          </div>

          <button
            type="submit"
            className="dl-btn-primary rounded-full px-6 py-2.5 text-xs font-bold"
          >
            Save & Publish Live
          </button>
        </form>
      )}

      {/* Search */}
      <div className="dl-card flex items-center gap-3 rounded-2xl px-4 py-3">
        <Search className="h-4 w-4 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${restaurant.name} catalog...`}
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </div>

      {/* Menu Items List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {outletItems.map((item) => {
          const inStock = menuAvailability[item.id] ?? item.isAvailable;
          const draftPrice = priceEdits[item.id] ?? String(item.price);

          return (
            <div
              key={item.id}
              className="dl-card rounded-3xl p-4 flex items-center gap-3.5"
            >
              <DishImage
                src={item.image}
                alt={item.name}
                className="h-20 w-20 rounded-2xl object-cover shrink-0"
              />

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {item.category} • {item.station} • ~{item.prepMins}m
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold shrink-0 ${
                      inStock
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-rose-500/15 text-rose-500"
                    }`}
                  >
                    {inStock ? "In Stock" : "Sold Out"}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--text-muted)]">₹</span>
                  <input
                    type="number"
                    value={draftPrice}
                    onChange={(e) =>
                      setPriceEdits((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="dl-pill rounded-xl px-2.5 py-1 text-xs font-mono w-20"
                  />
                  {Number(draftPrice) !== item.price && (
                    <button
                      type="button"
                      onClick={() =>
                        updateMenuItemPrice(item.id, Number(draftPrice))
                      }
                      className="dl-btn-primary rounded-full px-3 py-1 text-[11px] font-bold"
                    >
                      Save ({formatINR(Number(draftPrice) || item.price)})
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


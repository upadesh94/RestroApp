"use client";

import React, { useMemo, useState } from "react";
import { Heart, Minus, Plus, Sparkles, Star, Users, X } from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { RESTAURANTS } from "@/data/mockRestaurantData";
import { formatINR } from "@/lib/formatting";
import { MenuItem } from "@/types/models";
import { DishImage } from "./DishImage";

function getInitialPills(item: MenuItem): Record<string, string> {
  const pillsInit: Record<string, string> = {};
  for (const grp of item.modifierGroups) {
    if (grp.type === "pills") {
      const def = grp.options.find((o) => o.isDefault) || grp.options[0];
      if (def) pillsInit[grp.id] = def.id;
    }
  }
  return pillsInit;
}

function getInitialToggles(item: MenuItem): Record<string, string[]> {
  const togglesInit: Record<string, string[]> = {};
  for (const grp of item.modifierGroups) {
    if (grp.type === "toggles") {
      togglesInit[grp.id] = grp.options
        .filter((o) => o.isDefault)
        .map((o) => o.id);
    }
  }
  return togglesInit;
}

function CustomizerModalContent({ item }: { item: MenuItem }) {
  const {
    closeCustomizer,
    addToCart,
    favorites,
    toggleFavorite,
    participants,
    activeParticipantId,
    setActiveParticipantId,
    theme,
  } = useDineLoop();

  const [selectedPills, setSelectedPills] = useState<Record<string, string>>(
    () => getInitialPills(item)
  );
  const [selectedToggles, setSelectedToggles] = useState<
    Record<string, string[]>
  >(() => getInitialToggles(item));
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const restaurant = useMemo(
    () => RESTAURANTS.find((r) => r.id === item.restaurantId),
    [item.restaurantId]
  );

  const computed = useMemo(() => {
    let delta = 0;
    const summary: string[] = [];

    for (const grp of item.modifierGroups) {
      if (grp.type === "pills") {
        const chosenId = selectedPills[grp.id];
        const opt = grp.options.find((o) => o.id === chosenId);
        if (opt) {
          delta += opt.priceDelta;
          summary.push(opt.sublabel ? `${opt.label} (${opt.sublabel})` : opt.label);
        }
      } else {
        const chosenIds = selectedToggles[grp.id] || [];
        for (const opt of grp.options) {
          if (chosenIds.includes(opt.id)) {
            delta += opt.priceDelta;
            summary.push(opt.label);
          }
        }
      }
    }

    return {
      unitPrice: Math.max(0, item.price + delta),
      summary,
    };
  }, [item, selectedPills, selectedToggles]);

  const isFav = favorites.includes(item.id);
  const totalPrice = computed.unitPrice * quantity;

  const toggleOption = (groupId: string, optionId: string) => {
    setSelectedToggles((prev) => {
      const current = prev[groupId] || [];
      return {
        ...prev,
        [groupId]: current.includes(optionId)
          ? current.filter((x) => x !== optionId)
          : [...current, optionId],
      };
    });
  };

  const handleAdd = () => {
    addToCart({
      menuItemId: item.id,
      restaurantId: item.restaurantId,
      restaurantName: restaurant?.name || "DineLoop Partner",
      name: item.name,
      image: item.image,
      isVeg: item.isVeg,
      station: item.station,
      basePrice: item.price,
      unitPrice: computed.unitPrice,
      quantity,
      selectedOptionsSummary: computed.summary,
      specialInstructions: notes.trim() || undefined,
    });
    closeCustomizer();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      onClick={closeCustomizer}
    >
      <div
        className="dl-card relative w-full max-w-lg max-h-[92vh] overflow-hidden rounded-t-[28px] sm:rounded-[28px] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-64 w-full shrink-0 overflow-hidden">
          <DishImage
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <button
              onClick={closeCustomizer}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md border border-white/15 hover:bg-black/65 transition"
              aria-label="Close item customizer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              onClick={() => toggleFavorite(item.id)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md border border-white/15 hover:bg-black/65 transition"
              aria-label="Toggle favorite"
            >
              <Heart
                className={`h-5 w-5 ${
                  isFav ? "fill-[#FF6B4A] text-[#FF6B4A]" : "text-white"
                }`}
              />
            </button>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded border bg-white/95 ${
                  item.isVeg ? "border-emerald-600" : "border-rose-600"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    item.isVeg ? "bg-emerald-600" : "bg-rose-600"
                  }`}
                />
              </span>
              {item.isSpicy && (
                <span className="rounded-full bg-[#FF6B4A] px-2.5 py-0.5 text-xs font-semibold text-white">
                  Spicy
                </span>
              )}
              {item.isBestseller && (
                <span className="rounded-full bg-white/20 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-white">
                  Bestseller
                </span>
              )}
            </div>
            <span className="rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 text-xs font-mono">
              ~{item.prepMins} mins
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight">{item.name}</h2>
              <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {item.rating}
                </span>
                <span>({item.ratingCount})</span>
                <span>•</span>
                <span>{restaurant?.name}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold font-mono text-[var(--accent-primary)]">
                {formatINR(computed.unitPrice)}
              </div>
              {computed.unitPrice !== item.price && (
                <div className="text-[11px] text-[var(--text-muted)] line-through font-mono">
                  {formatINR(item.price)}
                </div>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.description}
          </p>

          {item.allergens && item.allergens.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[var(--text-muted)]">Allergens:</span>
              {item.allergens.map((alg) => (
                <span
                  key={alg}
                  className="dl-pill rounded-full px-2 py-0.5 font-medium"
                >
                  {alg}
                </span>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65 p-3">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <Users className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Adding to shared table as
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Split later in Cart
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {participants.map((p) => {
                const active = p.id === activeParticipantId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveParticipantId(p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-sm"
                        : "dl-pill hover:border-[var(--border-strong)]"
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
          </div>

          {item.modifierGroups.map((grp) => (
            <div key={grp.id} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{grp.title}</h3>
                {grp.required && (
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    Required
                  </span>
                )}
              </div>

              {grp.type === "pills" ? (
                <div className="grid grid-cols-3 gap-2">
                  {grp.options.map((opt) => {
                    const selected = selectedPills[grp.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setSelectedPills((prev) => ({
                            ...prev,
                            [grp.id]: opt.id,
                          }))
                        }
                        className={`rounded-2xl px-3 py-2.5 text-center border transition ${
                          selected
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-text)] border-transparent shadow-md"
                            : "dl-pill hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        {opt.sublabel && (
                          <div
                            className={`text-[10px] mt-0.5 ${
                              selected ? "opacity-85" : "text-[var(--text-muted)]"
                            }`}
                          >
                            {opt.sublabel}
                          </div>
                        )}
                        {opt.priceDelta !== 0 && (
                          <div
                            className={`text-[10px] mt-0.5 font-mono ${
                              selected ? "opacity-90" : "text-[var(--text-muted)]"
                            }`}
                          >
                            {opt.priceDelta > 0
                              ? `+₹${opt.priceDelta}`
                              : `-₹${Math.abs(opt.priceDelta)}`}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  {grp.options.map((opt) => {
                    const on = (selectedToggles[grp.id] || []).includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleOption(grp.id, opt.id)}
                        className="w-full flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 px-3.5 py-2.5 text-left hover:border-[var(--border-strong)] transition"
                      >
                        <div>
                          <div className="text-sm font-medium">{opt.label}</div>
                          <div className="text-xs font-mono text-[var(--text-muted)]">
                            {opt.priceDelta > 0
                              ? `+${formatINR(opt.priceDelta)}`
                              : "Included"}
                          </div>
                        </div>

                        <span
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                            on
                              ? "bg-[var(--accent-primary)]"
                              : theme === "dark"
                              ? "bg-white/15"
                              : "bg-[#D5CBC0]"
                          }`}
                        >
                          <span
                            className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${
                              on ? "translate-x-5.5" : "translate-x-1"
                            }`}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Special preparation instructions
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Less ice, extra crispy, sauce on the side..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 px-3.5 py-2.5 text-sm placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 flex items-center gap-3">
          <div className="dl-pill flex items-center gap-2 rounded-full px-2 py-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/10 transition"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center font-mono text-sm font-bold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/10 transition"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="dl-btn-primary flex-1 flex items-center justify-between rounded-full px-5 py-3.5 text-sm font-bold"
          >
            <span>Add to Cart</span>
            <span className="font-mono">{formatINR(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function DishCustomizerModal() {
  const { customizingItem } = useDineLoop();
  if (!customizingItem) return null;
  return <CustomizerModalContent key={customizingItem.id} item={customizingItem} />;
}

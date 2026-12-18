import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  MapPin,
  QrCode,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { MENU_ITEMS, RESTAURANTS } from "@/data/mockRestaurantData";
import { DishImage } from "@/components/DishImage";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { formatINR } from "@/lib/formatting";

export function RestaurantDetailsScreen({ slug }: { slug: string }) {
  const restaurant = RESTAURANTS.find((r) => r.slug === slug);
  if (!restaurant) notFound();

  const sampleItems = MENU_ITEMS.filter(
    (m) => m.restaurantId === restaurant.id
  ).slice(0, 3);
  const firstTable = restaurant.tables[0];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-5 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Discovery
        </Link>

        <Link
          href={`/r/${restaurant.slug}/t/${firstTable.token}`}
          className="dl-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
        >
          <QrCode className="h-3.5 w-3.5" />
          Open Table Menu
        </Link>
      </div>

      {/* Hero Storefront */}
      <div className="dl-card overflow-hidden rounded-[32px]">
        <div className="relative h-56 sm:h-72 w-full">
          <DishImage
            src={restaurant.coverImage}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <DishImage
                  src={restaurant.logoImage}
                  alt={restaurant.name}
                  className="h-10 w-10 rounded-full object-cover border border-white/30"
                />
                <h1 className="text-3xl font-extrabold">{restaurant.name}</h1>
              </div>
              <p className="mt-1 text-sm text-white/80">{restaurant.tagline}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                {restaurant.cuisine.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-white/15 backdrop-blur-md px-2.5 py-0.5 font-medium"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md px-3 py-1.5 text-xs font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {restaurant.rating} ({restaurant.reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Available Branches
            </h2>
            <div className="space-y-2.5">
              {restaurant.branches.map((branch) => (
                <div
                  key={branch.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      {branch.name}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {branch.address}
                    </p>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {branch.hours}
                      </span>
                      <span>• {branch.distanceKm} km away</span>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                    Open
                  </span>
                </div>
              ))}
            </div>

            {restaurant.offerBanner && (
              <div className="rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--accent-primary)] flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    {restaurant.offerBanner.badge}
                  </div>
                  <div className="text-base font-extrabold mt-0.5">
                    {restaurant.offerBanner.title} —{" "}
                    {restaurant.offerBanner.discountLabel}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Use code{" "}
                    <span className="font-mono font-bold">
                      {restaurant.offerBanner.promoCode}
                    </span>{" "}
                    at checkout
                  </p>
                </div>
                <Link
                  href={`/menu/${restaurant.slug}`}
                  className="dl-btn-primary rounded-full px-4 py-2 text-xs font-bold shrink-0"
                >
                  Browse Menu
                </Link>
              </div>
            )}
          </div>

          {/* Instant QR Preview Card */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 p-4 flex flex-col items-center text-center justify-between space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Instant Table QR ({firstTable.code})
            </div>
            <QrCodeSvg
              value={`https://dineloop.in/r/${restaurant.slug}/t/${firstTable.token}`}
              size={112}
            />
            <Link
              href={`/r/${restaurant.slug}/t/${firstTable.token}`}
              className="dl-btn-primary w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Simulate Table Scan
            </Link>
          </div>
        </div>
      </div>

      {/* Signature Dishes Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Signature Dishes</h2>
          <Link
            href={`/menu/${restaurant.slug}`}
            className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
          >
            Full Menu →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {sampleItems.map((item) => (
            <Link
              key={item.id}
              href={`/menu/${restaurant.slug}`}
              className="dl-card rounded-3xl p-3 flex items-center gap-3 hover:border-[var(--border-strong)] transition"
            >
              <DishImage
                src={item.image}
                alt={item.name}
                className="h-16 w-16 rounded-2xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{item.name}</div>
                <div className="text-xs font-mono font-semibold text-[var(--accent-primary)] mt-0.5">
                  {formatINR(item.price)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="dl-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold">Guest Reviews</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {restaurant.reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/45 p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">{rev.author}</span>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-400">
                  <Star className="h-3 w-3 fill-amber-400" />
                  {rev.rating}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {rev.comment}
              </p>
              <div className="text-[10px] text-[var(--text-muted)]">{rev.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

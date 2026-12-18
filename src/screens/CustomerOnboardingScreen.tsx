"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Moon, QrCode, Sparkles, Sun, Users } from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { DishImage } from "@/components/DishImage";

const SLIDES = [
  {
    eyebrow: "DINELOOP • YOUR TABLE. YOUR WAY.",
    title: "Great food brings people together.",
    subtitle:
      "Discover curated cafes & smash burger bars, customize every order, and share a live table cart with friends.",
    image:
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1000&q=85",
    badge: "Cream & Espresso Ready",
  },
  {
    eyebrow: "SCAN QR OR TAP NFC • ZERO APP INSTALL",
    title: "Good food, zero waiting.",
    subtitle:
      "Scan your table QR code to open the digital menu in seconds, fire orders straight to the kitchen KDS, and track every step live.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=85",
    badge: "Ember Dark Ready",
  },
  {
    eyebrow: "SHARED TABLE ORDERING & SPLIT BILLING",
    title: "Split the bill, keep the vibe.",
    subtitle:
      "Everyone at the table adds to one shared session, sees who ordered what, and settles via UPI or at the counter.",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=85",
    badge: "UPI • Loyalty • Coupons",
  },
];

export function CustomerOnboardingScreen() {
  const [slideIdx, setSlideIdx] = useState(0);
  const { theme, toggleTheme, setQrModalOpen } = useDineLoop();
  const current = SLIDES[slideIdx];

  return (
    <div className="min-h-screen flex flex-col justify-between px-5 py-6 sm:py-10 mx-auto max-w-5xl">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-black">
            D
          </span>
          <div>
            <div className="text-sm font-extrabold tracking-tight">DineLoop</div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Your table. Your way.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                Cream Mode
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Ember Dark
              </>
            )}
          </button>
          <Link
            href="/auth"
            className="text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2"
          >
            Skip
          </Link>
        </div>
      </div>

      {/* Main Split Editorial Layout */}
      <div className="my-auto py-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-6 space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            {current.eyebrow}
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
            {current.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-md">
            {current.subtitle}
          </p>

          {/* Feature Highlights */}
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
              <QrCode className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Instant QR/NFC Menu
            </span>
            <span className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
              <Users className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Shared Table Cart
            </span>
            <span className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {current.badge}
            </span>
          </div>

          {/* Primary CTA + Dots */}
          <div className="pt-4 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              {slideIdx < SLIDES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => i + 1)}
                  className="dl-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  href="/auth"
                  className="dl-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="dl-pill inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold hover:border-[var(--border-strong)]"
              >
                <QrCode className="h-4 w-4 text-[var(--accent-primary)]" />
                Scan Table QR
              </button>
            </div>

            <div className="flex items-center gap-2">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === slideIdx
                      ? "w-7 bg-[var(--accent-primary)]"
                      : "w-2 bg-[var(--border-strong)]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Hero Image Card */}
        <div className="md:col-span-6">
          <div className="dl-card relative overflow-hidden rounded-[36px] p-3">
            <div className="relative h-[340px] sm:h-[440px] w-full overflow-hidden rounded-[28px]">
              <DishImage
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white">
                <div>
                  <div className="text-xs font-semibold opacity-80">
                    Bengaluru • Mumbai • Gurugram
                  </div>
                  <div className="text-base font-bold">
                    Multi-Restaurant SaaS Platform
                  </div>
                </div>
                <Link
                  href="/"
                  className="rounded-full bg-white/20 backdrop-blur-md px-4 py-2 text-xs font-bold hover:bg-white/30 transition"
                >
                  Explore →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-[var(--text-muted)]">
        Web PWA Prototype (Next.js) • Production Mobile: Kotlin Multiplatform (Jetpack Compose & SwiftUI)
      </div>
    </div>
  );
}

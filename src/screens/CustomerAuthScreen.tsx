"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";

export function CustomerAuthScreen() {
  const router = useRouter();
  const { loginWithOtp, loginWithGoogle, continueAsGuest } = useDineLoop();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [name, setName] = useState("Alex Sharma");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [otp, setOtp] = useState("1234");
  const [error, setError] = useState("");

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setStep("otp");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      setError("Enter the 4-digit OTP (demo code: 1234).");
      return;
    }
    loginWithOtp(name, phone);
    router.push("/");
  };

  const handleGoogle = () => {
    loginWithGoogle();
    router.push("/");
  };

  const handleGuest = () => {
    continueAsGuest();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/onboarding"
            className="dl-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Onboarding
          </Link>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            DineLoop Auth
          </span>
        </div>

        <div className="dl-card rounded-[32px] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
              <Smartphone className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {step === "phone" ? "Welcome to DineLoop" : "Verify Mobile OTP"}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {step === "phone"
                ? "Sign in with mobile OTP to earn loyalty points, unlock birthday coupons, and sync orders across web & mobile."
                : `We sent a 4-digit OTP to ${phone}. Use demo code 1234.`}
            </p>
          </div>

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Sharma"
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Mobile Number (India)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 px-4 py-3 text-sm font-mono focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              {error && <p className="text-xs text-rose-500">{error}</p>}

              <button
                type="submit"
                className="dl-btn-primary w-full flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold"
              >
                Send OTP <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  4-Digit Verification Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full text-center tracking-[0.5em] font-mono text-xl font-bold rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 px-4 py-3.5 focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              {error && <p className="text-xs text-rose-500">{error}</p>}

              <button
                type="submit"
                className="dl-btn-primary w-full flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold"
              >
                <CheckCircle2 className="h-4 w-4" />
                Verify & Continue
              </button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="w-full text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Change mobile number
              </button>
            </form>
          )}

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[var(--border-subtle)] w-full" />
            <span className="bg-[var(--bg-surface)] px-3 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Or
            </span>
            <div className="border-t border-[var(--border-subtle)] w-full" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogle}
              className="dl-pill w-full flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold hover:border-[var(--border-strong)] transition"
            >
              <span className="font-bold text-[var(--accent-primary)]">G</span>
              Continue with Google
            </button>

            <button
              type="button"
              onClick={handleGuest}
              className="w-full flex items-center justify-center gap-2 rounded-full border border-dashed border-[var(--border-strong)] py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
            >
              <UserCheck className="h-4 w-4" />
              Continue as Guest
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-[var(--bg-surface-elevated)]/55 px-3.5 py-2.5 text-[11px] text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              BR-003: Customers can browse & order via table QR without login.
              Guest sessions convert seamlessly to registered accounts.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

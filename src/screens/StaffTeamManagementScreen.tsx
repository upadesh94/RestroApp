"use client";

import React, { useState } from "react";
import { Plus, Shield, UserCheck, Users } from "lucide-react";
import { useDineLoop } from "@/context/DineLoopContext";
import { StaffRole } from "@/types/models";

const ROLES: StaffRole[] = [
  "Restaurant Owner",
  "Branch Manager",
  "Kitchen Staff",
  "Waiter",
  "Cashier",
  "Coupon Operator",
];

export function StaffTeamManagementScreen() {
  const { staffMembers, addStaffMember, toggleStaffShift, updateStaffRole } =
    useDineLoop();

  const [name, setName] = useState("");
  const [role, setRole] = useState<StaffRole>("Waiter");
  const [branchName, setBranchName] = useState("Indiranagar 100ft Rd");
  const [phone, setPhone] = useState("+91 98459 00112");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStaffMember({
      name: name.trim(),
      role,
      branchName,
      phone,
      onShift: true,
    });
    setName("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            HR, RBAC & Attendance
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Staff Team & Shift Control ({staffMembers.filter((s) => s.onShift).length}{" "}
            On Shift)
          </h1>
        </div>
      </div>

      {/* Add Employee Form */}
      <form
        onSubmit={handleAdd}
        className="dl-card rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Employee Name..."
          className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as StaffRole)}
          className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
        >
          {ROLES.map((r) => (
            <option key={r} value={r} className="text-black">
              {r}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={branchName}
          onChange={(e) => setBranchName(e.target.value)}
          placeholder="Branch"
          className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Mobile"
          className="dl-pill rounded-2xl px-3.5 py-2.5 text-xs font-mono"
        />
        <button
          type="submit"
          className="dl-btn-primary inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 px-4 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          Add Staff
        </button>
      </form>

      {/* Staff Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staffMembers.map((member) => (
          <div
            key={member.id}
            className="dl-card rounded-3xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] font-extrabold text-xs">
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <div>
                  <div className="text-sm font-extrabold">{member.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {member.branchName} • {member.phone}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleStaffShift(member.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  member.onShift
                    ? "bg-emerald-500/15 text-emerald-500"
                    : "bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]"
                }`}
              >
                {member.onShift ? "On Shift" : "Off Duty"}
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
              <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Role:
              </span>
              <select
                value={member.role}
                onChange={(e) =>
                  updateStaffRole(member.id, e.target.value as StaffRole)
                }
                className="dl-pill rounded-full px-3 py-1 text-xs font-semibold cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r} className="text-black">
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <UserCheck className="h-3.5 w-3.5" />
                Orders/tasks today
              </span>
              <span className="font-mono font-bold text-[var(--text-primary)] inline-flex items-center gap-1">
                <Users className="h-3 w-3" />
                {member.ordersHandledToday}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


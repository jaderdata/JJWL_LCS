"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

interface EventOption {
  id: string;
  name: string;
  state: string;
}

interface FilterParams {
  event_id?: string;
  state?: string;
  period?: string;
  status?: string;
}

interface Props {
  events: EventOption[];
  states: string[];
  currentParams: FilterParams;
}

const ITEM_STATUSES = [
  "Requested",
  "Ordered",
  "Shipped",
  "In Transit",
  "Delivered",
  "Partially Received",
  "Received",
  "Received & Verified",
  "Delayed",
  "Damaged",
  "Missing",
  "Wrong Item",
  "Wrong Quantity",
];

const PERIODS = [
  { label: "All periods", value: "all" },
  { label: "Next 30 days", value: "30" },
  { label: "Next 90 days", value: "90" },
];

export function DashboardFilterBar({ events, states, currentParams }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === "" || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      const qs = params.toString();
      router.push(`/dashboard${qs ? `?${qs}` : ""}`);
    },
    [router, searchParams]
  );

  const clearAll = () => router.push("/dashboard");

  const hasFilters = !!(
    currentParams.event_id ||
    currentParams.state ||
    (currentParams.period && currentParams.period !== "all") ||
    currentParams.status
  );

  const selectClass =
    "w-full bg-neutral-900 border border-neutral-800 text-white text-xs py-2 px-3 focus:outline-none focus:border-neutral-600 transition-colors cursor-pointer";

  return (
    <div className="bg-neutral-950 border border-neutral-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[9px] font-bold text-neutral-500 tracking-[0.2em] uppercase">
          [ Filters ]
        </p>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-[9px] text-neutral-500 hover:text-white transition-colors tracking-widest uppercase"
          >
            Clear all ×
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Event */}
        <div>
          <label className="text-[9px] text-neutral-600 tracking-[0.15em] uppercase block mb-1">
            Event
          </label>
          <select
            id="filter-event"
            value={currentParams.event_id || ""}
            onChange={(e) => updateParam("event_id", e.target.value)}
            className={selectClass}
          >
            <option value="">All events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name}
              </option>
            ))}
          </select>
        </div>

        {/* State */}
        <div>
          <label className="text-[9px] text-neutral-600 tracking-[0.15em] uppercase block mb-1">
            State (UF)
          </label>
          <select
            id="filter-state"
            value={currentParams.state || ""}
            onChange={(e) => updateParam("state", e.target.value)}
            className={selectClass}
          >
            <option value="">All states</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Period */}
        <div>
          <label className="text-[9px] text-neutral-600 tracking-[0.15em] uppercase block mb-1">
            Event Period
          </label>
          <select
            id="filter-period"
            value={currentParams.period || "all"}
            onChange={(e) => updateParam("period", e.target.value)}
            className={selectClass}
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Item Status */}
        <div>
          <label className="text-[9px] text-neutral-600 tracking-[0.15em] uppercase block mb-1">
            Item Status
          </label>
          <select
            id="filter-status"
            value={currentParams.status || ""}
            onChange={(e) => updateParam("status", e.target.value)}
            className={selectClass}
          >
            <option value="">All statuses</option>
            {ITEM_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

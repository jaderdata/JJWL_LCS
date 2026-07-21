"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";
import { MaterialInspectionModal, ItemData } from "@/components/MaterialInspectionModal";

interface ReceiverClientViewProps {
  eventId: string;
  eventName: string;
  eventCode: string;
  items: ItemData[];
  onUpdateStatusAction: (formData: FormData) => Promise<void>;
}

export function ReceiverClientView({
  eventId,
  eventName,
  eventCode,
  items,
  onUpdateStatusAction,
}: ReceiverClientViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "VERIFIED" | "ISSUES">("ALL");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedItemForInspection, setSelectedItemForInspection] = useState<ItemData | null>(null);

  // Auto search & lookup by tracking number
  const handleScanResult = (decodedText: string) => {
    const cleanScan = decodedText.trim();
    setSearchQuery(cleanScan);

    // Look for matching item by tracking_number, order_number, or id
    const match = items.find(
      (item) =>
        (item.tracking_number && item.tracking_number.toLowerCase() === cleanScan.toLowerCase()) ||
        (item.order_number && item.order_number.toLowerCase() === cleanScan.toLowerCase()) ||
        item.id === cleanScan
    );

    if (match) {
      setSelectedItemForInspection(match);
    }
  };

  // Filter items based on tab & search query
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.tracking_number && item.tracking_number.toLowerCase().includes(q)) ||
        (item.order_number && item.order_number.toLowerCase().includes(q)) ||
        (item.supplier && item.supplier.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (activeTab === "PENDING") {
        return ["Requested", "Ordered", "Shipped", "In Transit"].includes(item.status);
      }
      if (activeTab === "VERIFIED") {
        return ["Received", "Received & Verified"].includes(item.status);
      }
      if (activeTab === "ISSUES") {
        return ["Damaged", "Missing", "Wrong Item", "Wrong Quantity", "Delayed"].includes(
          item.status
        );
      }
      return true;
    });
  }, [items, searchQuery, activeTab]);

  // Metrics
  const totalItems = items.length;
  const verifiedCount = items.filter((i) => i.status === "Received & Verified").length;
  const pendingCount = items.filter((i) =>
    ["Requested", "Ordered", "Shipped", "In Transit"].includes(i.status)
  ).length;
  const issuesCount = items.filter((i) =>
    ["Damaged", "Missing", "Wrong Item", "Wrong Quantity"].includes(i.status)
  ).length;
  const readinessPct = totalItems > 0 ? Math.round((verifiedCount / totalItems) * 100) : 0;

  const tabCounts = {
    ALL: totalItems,
    PENDING: pendingCount,
    VERIFIED: verifiedCount,
    ISSUES: issuesCount,
  };

  return (
    <div className="space-y-6 pb-28 sm:pb-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="border-b border-neutral-800 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] bg-red-900 text-white px-2 py-0.5 tracking-[0.2em]">
              CHECKER WORKSTATION
            </span>
            <span className="text-[9px] border border-neutral-800 text-neutral-400 px-2 py-0.5 tracking-[0.2em]">
              CODE: {eventCode}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-[0.15em] text-white mt-2 uppercase">
            {eventName}
          </h1>
        </div>

        <Link
          href="/dashboard/my-events"
          className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150 border border-neutral-800 px-4 py-3 min-h-11 flex items-center justify-center text-center"
        >
          [ BACK TO ASSIGNMENTS ]
        </Link>
      </div>

      {/* ── Readiness Progress & Scanner Launch ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Readiness Metric Box */}
        <div className="bg-neutral-950 border border-neutral-800 p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
              EVENT VERIFICATION READINESS
            </span>
            <span className="text-xs font-bold text-white font-mono">{readinessPct}%</span>
          </div>
          <div className="h-2 bg-black border border-neutral-800 w-full mb-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                readinessPct === 100
                  ? "bg-green-500"
                  : readinessPct >= 50
                  ? "bg-amber-500"
                  : "bg-red-500"
              }`}
              style={{ width: `${readinessPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-neutral-500">
            <span>VERIFIED: {verifiedCount}/{totalItems}</span>
            <span className={issuesCount > 0 ? "text-red-400 font-bold" : ""}>
              ISSUES: {issuesCount}
            </span>
          </div>
        </div>

        {/* Camera Scan Button (Desktop & Tablet prominent banner) */}
        <div className="lg:col-span-2 bg-neutral-950 border border-neutral-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-sm font-bold tracking-widest text-white uppercase flex items-center justify-center sm:justify-start gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
              MOBILE CAMERA SCANNER
            </h3>
            <p className="text-[10px] text-neutral-400 uppercase">
              SCAN SHIPPING BARCODE OR TRACKING NUMBER TO INSTANTLY OPEN MATERIAL CHECK-IN
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            className="w-full sm:w-auto bg-white text-black hover:bg-neutral-200 font-bold px-6 py-3.5 min-h-12 text-xs tracking-[0.2em] uppercase transition-colors shrink-0 flex items-center justify-center gap-2.5 shadow-lg active:scale-95"
          >
            <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            OPEN CAMERA SCANNER
          </button>
        </div>
      </div>

      {/* ── Search & Filter Controls ──────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          {/* Tracking / Search Input */}
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH BY TRACKING #, ORDER #, ITEM NAME, CARRIER..."
              className="w-full bg-black border border-neutral-800 text-white font-mono px-4 py-3.5 min-h-12 text-xs uppercase outline-none focus:border-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white text-xs font-mono px-2 py-1 bg-neutral-900 border border-neutral-800"
              >
                ✕ CLEAR
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs (Horizontal Scroll on Mobile) */}
        <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 overflow-x-auto touch-pan-x no-scrollbar">
          {(["ALL", "PENDING", "VERIFIED", "ISSUES"] as const).map((tab) => {
            const isActive = activeTab === tab;
            const count = tabCounts[tab];
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 min-h-12 text-xs font-bold tracking-[0.15em] transition-all uppercase shrink-0 flex items-center gap-2 ${
                  isActive
                    ? "bg-neutral-800 text-white border-b-2 border-white"
                    : "text-neutral-500 hover:text-neutral-300 bg-neutral-950/60"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-mono rounded-none ${
                    isActive
                      ? "bg-white text-black font-bold"
                      : "bg-neutral-900 text-neutral-400 border border-neutral-800"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Material Items List ────────────────────────────────────────────── */}
      <div className="space-y-3">
        {filteredItems.map((item) => {
          const isVerified = item.status === "Received & Verified";
          const isIssue = ["Damaged", "Missing", "Wrong Item", "Wrong Quantity"].includes(
            item.status
          );

          return (
            <div
              key={item.id}
              className={`border p-4 bg-neutral-950 transition-all duration-150 hover:border-neutral-700 ${
                isVerified
                  ? "border-green-900/60"
                  : isIssue
                  ? "border-red-900/60"
                  : "border-neutral-800"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold tracking-widest text-white uppercase leading-snug">
                      {item.name}
                    </h3>
                    <span className="text-xs text-white font-mono bg-neutral-900 border border-neutral-800 px-2 py-0.5 font-bold">
                      x{item.quantity}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`text-[9px] font-mono px-2 py-1 tracking-wider uppercase font-bold ${
                        isVerified
                          ? "bg-green-950 text-green-400 border border-green-800"
                          : isIssue
                          ? "bg-red-950 text-red-400 border border-red-800"
                          : "bg-neutral-900 text-neutral-300 border border-neutral-800"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-mono text-neutral-400 uppercase">
                    <span>CAT: {item.category}</span>
                    <span>SUPPLIER: {item.supplier || "N/A"}</span>
                    {item.tracking_number && (
                      <span className="text-green-400 font-bold bg-green-950/40 border border-green-900/50 px-1.5 py-0.5">
                        TRACKING: {item.tracking_number}
                      </span>
                    )}
                    {item.carrier && <span>CARRIER: {item.carrier}</span>}
                  </div>
                </div>

                {/* Actions (Stacked full-width touch targets on mobile) */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 border-t sm:border-t-0 border-neutral-800 pt-3 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => setSelectedItemForInspection(item)}
                    className="w-full sm:w-auto bg-neutral-800 hover:bg-neutral-700 active:bg-white active:text-black text-white font-bold px-5 py-3.5 min-h-12 text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 text-center"
                  >
                    <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    [ CHECK-IN / INSPECT ]
                  </button>

                  <Link
                    href={`/dashboard/my-events/${eventId}/tickets/new?item_id=${item.id}`}
                    className="w-full sm:w-auto text-red-400 hover:text-red-300 border border-red-950 bg-red-950/20 hover:bg-red-950/50 px-4 py-3 min-h-11 text-[10px] font-bold tracking-widest uppercase transition-colors flex items-center justify-center text-center"
                  >
                    REPORT INCIDENT
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="p-8 border border-neutral-800 bg-neutral-950 text-center space-y-2">
            <p className="text-xs font-mono text-neutral-500 uppercase">
              NO ITEMS MATCH THE SELECTED FILTERS OR SEARCH QUERY.
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-white underline tracking-widest uppercase py-2 min-h-11"
              >
                RESET SEARCH FILTER
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Floating Sticky Bottom Action Dock (Mobile Only) ──────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-md border-t-2 border-green-500 p-3 sm:hidden shadow-[0_-8px_25px_rgba(0,0,0,0.8)]">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-mono text-neutral-400 uppercase truncate">
              READINESS: <strong className="text-green-400">{readinessPct}%</strong>
            </span>
            <span className="text-[10px] font-bold text-white font-mono truncate">
              {verifiedCount}/{totalItems} ITEMS VERIFIED
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            className="flex-1 bg-white text-black font-extrabold py-3.5 px-4 min-h-13 text-xs tracking-wider uppercase transition-transform active:scale-95 flex items-center justify-center gap-2 shadow-lg"
          >
            <svg className="w-5 h-5 text-black animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            📷 SCAN BARCODE
          </button>
        </div>
      </div>

      {/* ── Camera Scanner Modal ─────────────────────────────────────────── */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleScanResult}
      />

      {/* ── Material Inspection Form Modal ───────────────────────────────── */}
      <MaterialInspectionModal
        item={selectedItemForInspection}
        eventId={eventId}
        isOpen={!!selectedItemForInspection}
        onClose={() => setSelectedItemForInspection(null)}
        onUpdateStatus={onUpdateStatusAction}
      />
    </div>
  );
}

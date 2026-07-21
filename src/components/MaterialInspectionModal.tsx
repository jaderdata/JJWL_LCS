"use client";

import { useState } from "react";
import Link from "next/link";

export interface ItemData {
  id: string;
  event_id: string;
  name: string;
  category: string;
  description?: string | null;
  quantity: number;
  supplier?: string | null;
  order_number?: string | null;
  tracking_number?: string | null;
  carrier?: string | null;
  status: string;
  priority?: string | null;
  expected_date?: string | null;
  received_date?: string | null;
}

interface MaterialInspectionModalProps {
  item: ItemData | null;
  eventId: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (formData: FormData) => Promise<void>;
}

export function MaterialInspectionModal({
  item,
  eventId,
  isOpen,
  onClose,
  onUpdateStatus,
}: MaterialInspectionModalProps) {
  const [receivedQty, setReceivedQty] = useState<number>(item?.quantity || 1);
  const [status, setStatus] = useState<string>(item?.status || "Received & Verified");
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !item) return null;

  const isIssueStatus = ["Damaged", "Missing", "Wrong Item", "Wrong Quantity"].includes(status);

  const statusOptions = [
    { value: "Received & Verified", label: "RECEIVED & VERIFIED", icon: "✅", desc: "Full intact & verified" },
    { value: "Received", label: "RECEIVED (PENDING)", icon: "📦", desc: "Unopened / Pending check" },
    { value: "Damaged", label: "DAMAGED PRODUCT", icon: "🚨", desc: "Physical box/item damage" },
    { value: "Wrong Quantity", label: "WRONG QUANTITY", icon: "⚖️", desc: "Less or more received" },
    { value: "Wrong Item", label: "WRONG ITEM", icon: "✖️", desc: "Item mismatch" },
    { value: "Missing", label: "MISSING", icon: "❓", desc: "Package empty/lost item" },
  ];

  const handleQtyChange = (delta: number) => {
    setReceivedQty((prev) => Math.max(0, prev + delta));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      formData.set("id", item.id);
      formData.set("event_id", eventId);
      formData.set("status", status);
      formData.set("notes", notes);
      formData.set("received_quantity", receivedQty.toString());

      await onUpdateStatus(formData);
      onClose();
    } catch (err) {
      console.error("Check-in error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="bg-neutral-950 border-t sm:border border-green-500/30 w-full max-w-2xl p-5 sm:p-8 space-y-5 shadow-2xl relative max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-none">
        {/* Mobile handle indicator */}
        <div className="w-12 h-1.5 bg-neutral-700 rounded-full mx-auto sm:hidden mb-2" />

        {/* Header */}
        <div className="flex justify-between items-start border-b border-neutral-800 pb-3">
          <div>
            <span className="text-[9px] bg-red-950 border border-red-900 text-red-400 px-2 py-0.5 tracking-[0.2em] font-mono uppercase font-bold">
              INSPECTION WORKSTATION
            </span>
            <h2 className="text-lg sm:text-xl font-bold tracking-[0.15em] text-white mt-1.5 uppercase leading-tight">
              {item.name}
            </h2>
            <p className="text-[10px] text-neutral-400 mt-1 uppercase font-mono">
              CAT: {item.category} {"//"} SUPPLIER: {item.supplier || "N/A"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs tracking-widest uppercase transition-colors min-h-11 min-w-11 flex items-center justify-center shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Item Metadata Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-black p-3 border border-neutral-900 font-mono">
          <div>
            <span className="text-[9px] text-neutral-500 block uppercase">ORDERED QTY</span>
            <span className="text-sm font-bold text-white">{item.quantity} units</span>
          </div>
          <div>
            <span className="text-[9px] text-neutral-500 block uppercase">TRACKING #</span>
            <span className="text-xs font-bold text-green-400 truncate block">
              {item.tracking_number || "NONE"}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-neutral-500 block uppercase">CARRIER</span>
            <span className="text-xs font-bold text-neutral-300">
              {item.carrier || "STANDARD"}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-neutral-500 block uppercase">ORDER #</span>
            <span className="text-xs font-bold text-neutral-300">
              {item.order_number || "N/A"}
            </span>
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Stepper Quantity Control */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase font-mono">
                [ PHYSICAL QTY RECEIVED ]
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReceivedQty(item.quantity)}
                  className="text-[9px] font-mono bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2 py-1 border border-neutral-800 uppercase"
                >
                  FULL ({item.quantity})
                </button>
                <button
                  type="button"
                  onClick={() => setReceivedQty(0)}
                  className="text-[9px] font-mono bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2 py-1 border border-neutral-800 uppercase"
                >
                  ZERO (0)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleQtyChange(-1)}
                className="bg-neutral-900 hover:bg-neutral-800 active:bg-neutral-700 text-white font-bold w-12 h-12 text-xl border border-neutral-800 flex items-center justify-center shrink-0 transition-colors select-none"
              >
                −
              </button>

              <input
                type="number"
                min={0}
                required
                value={receivedQty}
                onChange={(e) => setReceivedQty(parseInt(e.target.value) || 0)}
                className="w-full bg-black border border-neutral-800 text-white font-mono text-center h-12 text-lg font-bold outline-none focus:border-white"
              />

              <button
                type="button"
                onClick={() => handleQtyChange(1)}
                className="bg-neutral-900 hover:bg-neutral-800 active:bg-neutral-700 text-white font-bold w-12 h-12 text-xl border border-neutral-800 flex items-center justify-center shrink-0 transition-colors select-none"
              >
                +
              </button>
            </div>

            {receivedQty !== item.quantity && (
              <p className="text-[10px] text-amber-400 font-mono bg-amber-950/40 p-2 border border-amber-900/60">
                ⚠️ DISCREPANCY DETECTED: Ordered {item.quantity}, receiving {receivedQty}.
              </p>
            )}
          </div>

          {/* Condition / Status Touch Selection Grid */}
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase font-mono">
              [ SELECT MATERIAL CONDITION ]
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {statusOptions.map((opt) => {
                const isSelected = status === opt.value;
                const isErr = ["Damaged", "Wrong Quantity", "Wrong Item", "Missing"].includes(opt.value);

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`p-3 text-left border transition-all min-h-14 flex flex-col justify-between ${
                      isSelected
                        ? isErr
                          ? "bg-red-950/80 border-red-500 text-white ring-1 ring-red-500"
                          : "bg-green-950/80 border-green-500 text-white ring-1 ring-green-500"
                        : "bg-black border-neutral-800 text-neutral-400 hover:border-neutral-700"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{opt.icon}</span>
                      <span className="text-[10px] font-bold tracking-wider uppercase font-mono truncate">
                        {opt.label}
                      </span>
                    </div>
                    <span className="text-[8px] text-neutral-500 font-mono mt-1 block truncate">
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Receiver Observations / Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase font-mono">
              [ INSPECTION NOTES ]
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="BOX DAMAGE DETAILS, PACKAGING STATUS..."
              className="w-full bg-black border border-neutral-800 text-white font-mono p-3 text-xs outline-none focus:border-white resize-none uppercase"
            />
          </div>

          {/* Alert banner if issue */}
          {isIssueStatus && (
            <div className="p-3 bg-red-950/60 border border-red-900 space-y-1 font-mono">
              <p className="text-xs text-red-400 font-bold uppercase tracking-wider">
                🚨 INCIDENT ALERT
              </p>
              <p className="text-[10px] text-neutral-300">
                You marked this item as <span className="font-bold text-red-400">{status}</span>.
                You can save check-in and immediately open a formal Incident Ticket with photo proof.
              </p>
            </div>
          )}

          {/* Sticky Bottom Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-3 border-t border-neutral-800 sticky bottom-0 bg-neutral-950 pb-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:flex-1 bg-white text-black hover:bg-neutral-200 active:scale-95 font-extrabold py-4 px-6 min-h-12.5 text-xs tracking-[0.2em] uppercase transition-all shadow-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? "PROCESSING..." : "CONFIRM CHECK-IN"}
            </button>

            <Link
              href={`/dashboard/my-events/${eventId}/tickets/new?item_id=${item.id}`}
              className="w-full sm:w-auto border border-red-900 bg-red-950/40 hover:bg-red-900 text-red-400 hover:text-white font-bold py-3.5 px-6 min-h-12 text-xs tracking-[0.15em] uppercase transition-colors text-center flex items-center justify-center"
            >
              [ OPEN TICKET ]
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

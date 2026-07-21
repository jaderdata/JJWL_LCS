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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-2xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-neutral-800 pb-4">
          <div>
            <span className="text-[9px] bg-neutral-800 text-neutral-300 px-2 py-1 tracking-[0.2em] font-mono">
              INSPECTION WORKSTATION
            </span>
            <h2 className="text-xl font-bold tracking-[0.15em] text-white mt-2 uppercase">
              {item.name}
            </h2>
            <p className="text-xs text-neutral-400 mt-1 uppercase">
              CAT: {item.category} {"//"} SUPPLIER: {item.supplier || "N/A"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white border border-neutral-800 px-3 py-1 text-xs tracking-widest uppercase transition-colors"
          >
            [ CLOSE ✕ ]
          </button>
        </div>

        {/* Item Metadata Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-black p-4 border border-neutral-900 font-mono">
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
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Received Quantity Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase">
                [ PHYSICAL QTY RECEIVED ]
              </label>
              <input
                type="number"
                min={0}
                required
                value={receivedQty}
                onChange={(e) => setReceivedQty(parseInt(e.target.value) || 0)}
                className="w-full bg-black border border-neutral-800 text-white font-mono px-4 py-3 outline-none focus:border-white text-sm"
              />
              {receivedQty !== item.quantity && (
                <p className="text-[10px] text-amber-400 font-mono">
                  ⚠️ DISCREPANCY: Ordered {item.quantity}, receiving {receivedQty}.
                </p>
              )}
            </div>

            {/* Material Condition & Status */}
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase">
                [ MATERIAL CONDITION / STATUS ]
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`w-full bg-black border ${
                  status.includes("Received")
                    ? "border-green-900 text-green-400"
                    : isIssueStatus
                    ? "border-red-900 text-red-400"
                    : "border-neutral-800 text-white"
                } rounded-none px-4 py-3 outline-none focus:border-white text-xs font-mono uppercase`}
              >
                <optgroup label="VERIFIED & INTACT">
                  <option value="Received & Verified">RECEIVED & VERIFIED (FULL INTACT)</option>
                  <option value="Received">RECEIVED (PENDING FULL VERIFICATION)</option>
                </optgroup>
                <optgroup label="DISCREPANCIES & ISSUES">
                  <option value="Damaged">DAMAGED PRODUCT</option>
                  <option value="Wrong Quantity">WRONG QUANTITY (LESS / MORE)</option>
                  <option value="Wrong Item">WRONG ITEM DELIVERED</option>
                  <option value="Missing">MISSING IN PACKAGE</option>
                  <option value="Delayed">DELAYED SHIPMENT</option>
                </optgroup>
              </select>
            </div>
          </div>

          {/* Receiver Observations / Notes */}
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase">
              [ RECEIVER INSPECTION NOTES ]
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="ENTER PHYSICAL CONDITION DETAILS, BOX DAMAGE, RECEIVER INITIALS..."
              className="w-full bg-black border border-neutral-800 text-white font-mono p-3 text-xs outline-none focus:border-white resize-none uppercase"
            />
          </div>

          {/* Alert banner if issue */}
          {isIssueStatus && (
            <div className="p-4 bg-red-950/40 border border-red-900/80 space-y-2">
              <p className="text-xs text-red-400 font-bold uppercase tracking-wider">
                🚨 ISSUE DETECTED ON MATERIAL INSPECTION
              </p>
              <p className="text-[11px] text-neutral-300">
                You marked this material as <span className="font-bold text-red-400">{status}</span>.
                You can complete check-in and immediately open a formal Incident Ticket for resolution.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-neutral-800">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-white text-black hover:bg-neutral-200 font-bold py-3 px-6 text-xs tracking-[0.2em] uppercase transition-colors"
            >
              {isSubmitting ? "PROCESSING CHECK-IN..." : "CONFIRM CHECK-IN"}
            </button>

            <Link
              href={`/dashboard/my-events/${eventId}/tickets/new?item_id=${item.id}`}
              className="border border-red-900 bg-red-950/30 text-red-400 hover:bg-red-900 hover:text-white font-bold py-3 px-6 text-xs tracking-[0.2em] uppercase transition-colors text-center"
            >
              [ OPEN INCIDENT TICKET ]
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

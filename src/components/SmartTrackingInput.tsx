"use client";

import { useState } from "react";

function detectCarrier(trackingNumber: string): string {
  const cleanNumber = trackingNumber.replace(/\s+/g, "").toUpperCase();
  
  if (!cleanNumber) return "";

  // UPS: Starts with 1Z followed by 16 characters
  if (/^1Z[0-9A-Z]{16}$/.test(cleanNumber)) {
    return "UPS";
  }

  // USPS: 20-22 digits usually starting with 9, or 13 chars ending in US
  if (/^(91|92|93|94|95)\d{18,20}$/.test(cleanNumber) || /^[A-Z]{2}\d{9}US$/.test(cleanNumber)) {
    return "USPS";
  }

  // FedEx: 12, 15, or 20 digits
  if (/^\d{12}$/.test(cleanNumber) || /^\d{15}$/.test(cleanNumber) || /^\d{20}$/.test(cleanNumber)) {
    // Note: 20 digits can overlap with USPS sometimes, but FedEx is common for 12/15
    return "FEDEX";
  }

  // DHL: Typically 10 digits
  if (/^\d{10}$/.test(cleanNumber)) {
    return "DHL";
  }

  return "";
}

export function SmartTrackingInput({
  initialTracking = "",
  initialCarrier = "",
}: {
  initialTracking?: string;
  initialCarrier?: string;
}) {
  const [tracking, setTracking] = useState(initialTracking || "");
  const [carrier, setCarrier] = useState(initialCarrier || "");

  const handleTrackingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTracking(val);
    
    const detected = detectCarrier(val);
    if (detected) {
      setCarrier(detected);
    }
  };

  return (
    <>
      <div className="space-y-2">
        <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 flex items-center justify-between">
          <span>[ TRACKING NUMBER ]</span>
          <span className="text-green-500 text-[8px] animate-pulse">AUTO-DETECT ENABLED</span>
        </label>
        <input
          type="text"
          name="tracking_number"
          value={tracking}
          onChange={handleTrackingChange}
          className="form-input uppercase"
          placeholder="e.g. 1Z9999999999999999"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
          [ CARRIER ]
        </label>
        <select
          name="carrier"
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
          className={`w-full bg-black border ${carrier ? 'border-green-900/50 text-green-400' : 'border-neutral-800 text-white'} rounded-none px-4 py-3 outline-none focus:border-white focus:bg-neutral-900 transition-colors duration-150 text-sm font-mono uppercase`}
        >
          <option value="">NO CARRIER / UNKNOWN</option>
          <option value="FEDEX">FEDEX</option>
          <option value="UPS">UPS</option>
          <option value="DHL">DHL</option>
          <option value="USPS">USPS</option>
          <option value="AMAZON">AMAZON</option>
          <option value="PRIVATE">PRIVATE CARRIER</option>
        </select>
      </div>
    </>
  );
}

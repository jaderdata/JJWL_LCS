"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("System Error Caught:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-black text-white font-mono uppercase tracking-widest p-6">
      <div className="w-full max-w-md border border-red-900 bg-red-950/20 p-8 flex flex-col items-center text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-6" />
        <h2 className="text-xl font-bold tracking-[0.3em] text-red-500 mb-2">
          SYSTEM FAILURE
        </h2>
        <p className="text-xs text-red-400/70 mb-8 max-w-62.5 leading-relaxed">
          CRITICAL ERROR ENCOUNTERED DURING OPERATION. PLEASE RETRY OR CONTACT SYSADMIN.
        </p>
        
        <button
          onClick={() => reset()}
          className="w-full bg-red-950 border border-red-900 text-red-500 font-bold py-4 hover:bg-red-900 hover:text-white transition-colors duration-150 text-sm tracking-[0.2em]"
        >
          [ RETRY OPERATION ]
        </button>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  pendingText?: string;
  requireConfirmation?: boolean;
  confirmationMessage?: string;
}

export function SubmitButton({
  children,
  pendingText = "PROCESSING...",
  className = "",
  disabled,
  requireConfirmation = false,
  confirmationMessage = "THIS ACTION WILL ALTER THE DATABASE. PROCEED?",
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleMainClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (requireConfirmation && !showConfirm) {
      e.preventDefault();
      setShowConfirm(true);
    } else if (props.onClick) {
      props.onClick(e);
    }
  };

  return (
    <>
      <button
        {...props}
        type={requireConfirmation ? "button" : "submit"}
        disabled={pending || disabled}
        onClick={handleMainClick}
        className={`${className} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
      >
        {pending && !showConfirm ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-current" />
            <span>{pendingText}</span>
          </>
        ) : (
          children
        )}
      </button>

      {showConfirm && (
        <div className="fixed inset-0 z-9999 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-950 border border-neutral-800 p-8 max-w-md w-full shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-center gap-3 text-white border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-bold tracking-[0.2em] uppercase text-center">CONFIRMATION</h2>
            </div>
            
            <p className="text-sm font-mono text-neutral-300 uppercase leading-relaxed">
              {confirmationMessage}
            </p>

            <div className="flex gap-4 pt-4 border-t border-neutral-800">
              <button
                type="button"
                disabled={pending}
                onClick={() => setShowConfirm(false)}
                className="flex-1 bg-neutral-900 text-white font-bold py-3 hover:bg-neutral-800 transition-colors duration-150 text-xs tracking-[0.2em] uppercase border border-neutral-800 disabled:opacity-50"
              >
                [ CANCEL ]
              </button>
              <button
                type="submit"
                disabled={pending}
                onClick={() => {
                  // Allow form submission, `pending` state from useFormStatus will kick in
                }}
                className="flex-1 bg-white text-black font-bold py-3 hover:bg-neutral-300 transition-colors duration-150 text-xs tracking-[0.2em] uppercase flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {pending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{pendingText}</span>
                  </>
                ) : (
                  "[ PROCEED ]"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

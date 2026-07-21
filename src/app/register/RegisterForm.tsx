"use client";

import { useActionState, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { validateToken, registerUser } from "./actions";
import { PasswordStrengthBar } from "@/components/PasswordStrengthBar";
import { getRoleDisplay } from "@/utils/roles";
import { Loader2, Eye, EyeOff, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";

type InviteState = 
  | { status: "loading" }
  | { status: "valid"; email: string; role: string }
  | { status: "invalid"; error: string }
  | { status: "no-token" };

export function RegisterForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [invite, setInvite] = useState<InviteState>(
    token ? { status: "loading" } : { status: "no-token" }
  );
  const [state, formAction, isPending] = useActionState(registerUser, null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");

  // Validate token on mount (only runs when there IS a token)
  useEffect(() => {
    if (!token) return;

    validateToken(token).then((result) => {
      if (result.valid) {
        setInvite({ status: "valid", email: result.email!, role: result.role! });
      } else {
        setInvite({ status: "invalid", error: result.error || "Invalid invite" });
      }
    });
  }, [token]);

  const passwordsMatch = password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const formValid = name.trim().length >= 2 && password.length >= 6 && passwordsMatch;

  // Success state
  if (state?.success) {
    return (
      <div className="w-full space-y-6">
        <div className="flex flex-col items-center gap-4 py-4">
          <CheckCircle className="w-12 h-12 text-green-400" />
          <h2 className="text-lg font-bold tracking-[0.2em] uppercase text-center">
            ACCOUNT CREATED SUCCESSFULLY
          </h2>
          <p className="text-xs text-neutral-400 uppercase tracking-wider text-center">
            You can now sign in with your credentials
          </p>
        </div>
        <Link
          href="/"
          className="w-full bg-white text-black font-black py-4 rounded-none text-base uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors duration-150"
        >
          GO TO LOGIN
        </Link>
      </div>
    );
  }

  // Loading state
  if (invite.status === "loading") {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
        <p className="text-xs text-neutral-500 uppercase tracking-[0.2em]">Validating invite...</p>
      </div>
    );
  }

  // No token state
  if (invite.status === "no-token") {
    return (
      <div className="w-full space-y-6">
        <div className="flex flex-col items-center gap-4 py-4">
          <AlertTriangle className="w-10 h-10 text-amber-400" />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-center">
            NO INVITE LINK DETECTED
          </h2>
          <p className="text-xs text-neutral-400 uppercase tracking-wider text-center leading-relaxed">
            Please use the invite link provided by your supervisor to register
          </p>
        </div>
        <Link
          href="/"
          className="w-full bg-neutral-900 border border-neutral-700 text-white font-bold py-3 rounded-none text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:border-neutral-500 transition-colors duration-150"
        >
          BACK TO LOGIN
        </Link>
      </div>
    );
  }

  // Invalid/expired token state
  if (invite.status === "invalid") {
    return (
      <div className="w-full space-y-6">
        <div className="flex flex-col items-center gap-4 py-4">
          <XCircle className="w-10 h-10 text-red-400" />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-center">
            INVALID INVITE
          </h2>
          <p className="text-xs text-neutral-400 uppercase tracking-wider text-center leading-relaxed">
            {invite.error}
          </p>
        </div>
        <Link
          href="/"
          className="w-full bg-neutral-900 border border-neutral-700 text-white font-bold py-3 rounded-none text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:border-neutral-500 transition-colors duration-150"
        >
          BACK TO LOGIN
        </Link>
      </div>
    );
  }

  // Valid token — show registration form
  return (
    <form action={formAction} className="w-full space-y-5">
      {/* Hidden token */}
      <input type="hidden" name="token" value={token || ""} />

      {state?.error && (
        <div className="bg-jjwl-darkred border border-red-500 text-white text-sm p-4 font-bold uppercase">
          ERROR: {state.error}
        </div>
      )}

      {/* Role badge */}
      <div className="flex items-center justify-center gap-2 py-2">
        <span className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">
          Registering as
        </span>
        <span className={`text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 ${
          invite.role === "supervisor"
            ? "bg-jjwl-gold/20 text-jjwl-gold border border-jjwl-gold/30"
            : "bg-neutral-800 text-white border border-neutral-700"
        }`}>
          {getRoleDisplay(invite.role)}
        </span>
      </div>

      {/* Email (read-only) */}
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase text-neutral-400 block">
          Email Address
        </label>
        <input
          type="email"
          value={invite.email}
          disabled
          className="w-full bg-neutral-900 border border-neutral-800 text-neutral-500 rounded-none px-4 py-4 text-base cursor-not-allowed"
        />
      </div>

      {/* Full Name */}
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase text-neutral-400 block">
          Full Name
        </label>
        <input
          type="text"
          name="name"
          required
          disabled={isPending}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="jjwl-input"
          placeholder="John Doe"
        />
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase text-neutral-400 block">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            required
            disabled={isPending}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            className="jjwl-input pr-12"
            placeholder="Min. 6 characters"
          />
          <button
            type="button"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors focus:outline-none"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        <PasswordStrengthBar password={password} />
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase text-neutral-400 block">
          Confirm Password
        </label>
        <div className="relative">
          <input
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            required
            disabled={isPending}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`jjwl-input pr-12 ${
              passwordsMismatch
                ? "jjwl-input-error"
                : passwordsMatch
                ? "jjwl-input-success"
                : ""
            }`}
            placeholder="Repeat your password"
          />
          <button
            type="button"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors focus:outline-none"
            onClick={() => setShowConfirm(!showConfirm)}
            tabIndex={-1}
          >
            {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {passwordsMismatch && (
          <p className="text-[10px] font-bold tracking-[0.2em] text-red-400 uppercase">
            Passwords do not match
          </p>
        )}
        {passwordsMatch && (
          <p className="text-[10px] font-bold tracking-[0.2em] text-green-400 uppercase">
            Passwords match
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending || !formValid}
        className="w-full bg-jjwl-red text-white font-black py-4 mt-4 rounded-none hover:bg-jjwl-red-hover transition-colors duration-150 text-base uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isPending ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            CREATING ACCOUNT...
          </>
        ) : (
          "REGISTER"
        )}
      </button>

      {/* Back to login */}
      <div className="text-center">
        <Link
          href="/"
          className="text-xs text-neutral-500 hover:text-white transition-colors duration-150 uppercase tracking-wider"
        >
          Already have an account? <span className="font-bold text-neutral-300">SIGN IN</span>
        </Link>
      </div>
    </form>
  );
}

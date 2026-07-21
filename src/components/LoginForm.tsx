"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/actions";
import { Loader2, Eye, EyeOff } from "lucide-react";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="w-full space-y-6">
      {state?.error && (
        <div className="bg-jjwl-darkred border border-red-500 text-white text-sm p-4 font-bold uppercase">
          ERROR: {state.error}
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-bold uppercase text-neutral-400 block">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          required
          disabled={isPending}
          className="w-full bg-jjwl-dark border border-neutral-700 text-white rounded-none px-4 py-4 outline-none focus:border-jjwl-gold focus:bg-jjwl-black transition-colors duration-150 placeholder:text-neutral-600 text-base disabled:opacity-50"
          placeholder="email@jjworldleague.com"
        />
      </div>
      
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
            className="w-full bg-jjwl-dark border border-neutral-700 text-white rounded-none px-4 py-4 outline-none focus:border-jjwl-gold focus:bg-jjwl-black transition-colors duration-150 placeholder:text-neutral-600 text-base disabled:opacity-50 pr-12"
            placeholder="********"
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
      </div>
      
      <button 
        type="submit" 
        disabled={isPending}
        className="w-full bg-jjwl-red text-white font-black py-4 mt-8 rounded-none hover:bg-jjwl-red-hover transition-colors duration-150 text-base uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isPending ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            SIGNING IN...
          </>
        ) : (
          "SIGN IN"
        )}
      </button>
    </form>
  );
}

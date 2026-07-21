"use client";

import { useMemo } from "react";

interface PasswordStrengthBarProps {
  password: string;
}

function calculateStrength(password: string): {
  score: number;
  label: string;
  color: string;
  barColor: string;
} {
  if (!password) {
    return { score: 0, label: "", color: "text-neutral-600", barColor: "bg-neutral-800" };
  }

  let score = 0;

  // +1: at least 6 characters
  if (password.length >= 6) score++;
  // +1: has uppercase AND lowercase
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  // +1: has numbers
  if (/\d/.test(password)) score++;
  // +1: has special characters
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  // +1: 10+ characters
  if (password.length >= 10) score++;

  if (score <= 1) {
    return { score, label: "WEAK", color: "text-red-400", barColor: "bg-red-500" };
  }
  if (score <= 2) {
    return { score, label: "FAIR", color: "text-orange-400", barColor: "bg-orange-500" };
  }
  if (score <= 3) {
    return { score, label: "GOOD", color: "text-amber-400", barColor: "bg-amber-500" };
  }
  return { score, label: "STRONG", color: "text-green-400", barColor: "bg-green-500" };
}

export function PasswordStrengthBar({ password }: PasswordStrengthBarProps) {
  const strength = useMemo(() => calculateStrength(password), [password]);

  if (!password) return null;

  const segments = 4;
  const filled = Math.min(
    segments,
    strength.score <= 1 ? 1 : strength.score <= 2 ? 2 : strength.score <= 3 ? 3 : 4
  );

  return (
    <div className="space-y-1.5 mt-2">
      <div className="flex gap-1">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 transition-all duration-300 ${
              i < filled ? strength.barColor : "bg-neutral-800"
            }`}
          />
        ))}
      </div>
      <p className={`text-[10px] font-bold tracking-[0.2em] ${strength.color} transition-colors duration-300`}>
        {strength.label}
      </p>
    </div>
  );
}

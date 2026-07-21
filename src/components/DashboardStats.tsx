import React from "react";

type StatVariant = "default" | "green" | "red" | "amber" | "blue";

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  variant?: StatVariant;
  icon?: React.ReactNode;
}

const variantStyles: Record<StatVariant, string> = {
  default: "text-white",
  green: "text-green-400",
  red: "text-red-400",
  amber: "text-amber-400",
  blue: "text-blue-400",
};

const borderAccent: Record<StatVariant, string> = {
  default: "border-neutral-800",
  green: "border-green-800",
  red: "border-red-900",
  amber: "border-amber-800",
  blue: "border-blue-900",
};

export function StatCard({
  label,
  value,
  sublabel,
  variant = "default",
  icon,
}: StatCardProps) {
  return (
    <div
      className={`bg-neutral-950 border ${borderAccent[variant]} p-5 flex flex-col justify-between hover:opacity-90 transition-opacity duration-200`}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-[9px] font-bold text-neutral-500 tracking-[0.15em] uppercase leading-tight">
          {label}
        </p>
        {icon && <span className="text-neutral-600 opacity-60">{icon}</span>}
      </div>
      <div>
        <span className={`text-3xl font-black tabular-nums ${variantStyles[variant]}`}>
          {value}
        </span>
        {sublabel && (
          <p className="text-[9px] text-neutral-500 mt-2 uppercase tracking-widest">
            {sublabel}
          </p>
        )}
      </div>
    </div>
  );
}

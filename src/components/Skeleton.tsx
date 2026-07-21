import React from "react";

// ─── Pulse Base ──────────────────────────────────────────────────────────────
function Pulse({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-neutral-800 rounded-none ${className}`}
    />
  );
}

// ─── Card Skeleton ────────────────────────────────────────────────────────────
export function CardSkeleton() {
  return (
    <div className="border border-neutral-800 bg-neutral-950 p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex justify-between items-start mb-4">
          <Pulse className="h-5 w-16" />
          <Pulse className="h-4 w-20" />
        </div>
        <Pulse className="h-5 w-3/4 mt-2" />
        <Pulse className="h-3 w-1/2 mt-3" />
      </div>
      <div className="mt-8 border-t border-neutral-800 pt-4 flex justify-between items-center">
        <Pulse className="h-3 w-24" />
        <Pulse className="h-3 w-20" />
      </div>
    </div>
  );
}

// ─── Cards Grid Skeleton ──────────────────────────────────────────────────────
export function CardsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

// ─── Page Header Skeleton ─────────────────────────────────────────────────────
export function PageHeaderSkeleton() {
  return (
    <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
      <div className="space-y-2">
        <Pulse className="h-8 w-64" />
        <Pulse className="h-3 w-48" />
      </div>
      <Pulse className="h-8 w-32" />
    </div>
  );
}

// ─── Form Skeleton ────────────────────────────────────────────────────────────
export function FormSkeleton({ fields = 6 }: { fields?: number }) {
  return (
    <div className="space-y-6 bg-neutral-950 border border-neutral-800 p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Pulse className="h-3 w-32" />
            <Pulse className="h-12 w-full" />
          </div>
        ))}
      </div>
      <Pulse className="h-14 w-full mt-8" />
    </div>
  );
}

// ─── Table Row Skeleton ───────────────────────────────────────────────────────
export function TableRowSkeleton() {
  return (
    <div className="flex justify-between items-center bg-black border border-neutral-800 p-4">
      <div className="flex items-center gap-4">
        <Pulse className="h-4 w-4" />
        <Pulse className="h-4 w-40" />
      </div>
      <div className="flex items-center gap-4">
        <Pulse className="h-4 w-20" />
        <Pulse className="h-6 w-16" />
      </div>
    </div>
  );
}

// ─── Table Skeleton ───────────────────────────────────────────────────────────
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} />
      ))}
    </div>
  );
}

// ─── Detail Panel Skeleton ────────────────────────────────────────────────────
export function DetailPanelSkeleton() {
  return (
    <div className="bg-neutral-950 border border-neutral-800 p-6">
      <Pulse className="h-4 w-40 mb-6 pb-2" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <Pulse className="h-2 w-20 mb-2" />
            <Pulse className="h-5 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Full Page Spinner ────────────────────────────────────────────────────────
export function FullPageSpinner({ label = "LOADING..." }: { label?: string }) {
  return (
    <div className="w-full h-[60vh] flex flex-col items-center justify-center text-white font-mono uppercase tracking-widest">
      <div className="flex flex-col items-center gap-6 text-neutral-500">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 border-2 border-neutral-700 rounded-full" />
          <div className="absolute inset-0 border-2 border-t-white rounded-full animate-spin" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="text-sm font-bold tracking-[0.3em] text-white">{label}</span>
          <span className="text-[9px] text-neutral-600">SYS.STATUS: PROCESSING REQUEST</span>
        </div>
      </div>
    </div>
  );
}

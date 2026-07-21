"use client";

import { useRouter, usePathname } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  const pathname = usePathname();

  // Hide the back button on the root dashboard page
  if (pathname === "/dashboard") {
    return null;
  }

  return (
    <button
      onClick={() => router.back()}
      className="flex items-center justify-center p-2 border border-neutral-800 hover:border-neutral-600 bg-neutral-950 text-neutral-400 hover:text-white transition-all duration-200 group cursor-pointer"
      title="Voltar para a tela anterior"
      aria-label="Voltar para a tela anterior"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2.5}
        stroke="currentColor"
        className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
        />
      </svg>
    </button>
  );
}

import Image from "next/image";
import Link from "next/link";

import { LoginForm } from "@/components/LoginForm";

export default function Home() {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-jjwl-dark text-white p-4">
      
      <div className="w-full max-w-sm flex flex-col items-start bg-jjwl-black rounded-none shadow-heavy p-8 border border-neutral-900">
        
        {/* Logo Container */}
        <div className="relative w-full h-16 mb-8 flex justify-center items-center pointer-events-none">
          <Image
            src="/logo.png"
            alt="JJWL-LCS Logo"
            fill
            className="object-contain"
            priority
          />
        </div>

        {/* Title */}
        <div className="mb-8 w-full text-center">
          <h1 className="text-2xl font-black uppercase text-white mb-1">
            JJWL-LCS
          </h1>
          <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">
            Logistics Control System
          </p>
        </div>

        {/* Login Form */}
        <div className="w-full">
          <LoginForm />
        </div>

        {/* Register Link */}
        <div className="w-full text-center mt-6">
          <Link
            href="/register"
            className="text-xs text-neutral-500 hover:text-white transition-colors duration-150 uppercase tracking-wider"
          >
            Received an invite? <span className="font-bold text-neutral-300">REGISTER HERE</span>
          </Link>
        </div>

      </div>
    </main>
  );
}

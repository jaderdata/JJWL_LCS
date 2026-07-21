import Image from "next/image";
import { Suspense } from "react";
import { RegisterForm } from "./RegisterForm";

export default function RegisterPage() {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-jjwl-dark text-white p-4">
      
      <div className="w-full max-w-sm flex flex-col items-start bg-jjwl-black rounded-none shadow-heavy p-8 border border-neutral-900">
        
        {/* Logo Container */}
        <div className="relative w-full h-16 mb-8 flex justify-center items-center">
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
            CREATE ACCOUNT
          </h1>
          <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">
            Logistics Control System
          </p>
        </div>

        {/* Register Form */}
        <div className="w-full">
          <Suspense fallback={
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-neutral-700 border-t-white rounded-full animate-spin" />
            </div>
          }>
            <RegisterForm />
          </Suspense>
        </div>

      </div>
    </main>
  );
}

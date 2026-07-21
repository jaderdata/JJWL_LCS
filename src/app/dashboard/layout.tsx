import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { logout } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { BackButton } from "@/components/BackButton";
import { getRoleDisplay } from "@/utils/roles";
import Link from "next/link";
import Image from "next/image";
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen w-full bg-jjwl-dark flex flex-col">
      {/* Top Navigation */}
      <header className="w-full border-b-4 border-jjwl-red bg-jjwl-black px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <BackButton />
          <Link href="/dashboard" className="flex flex-col items-center justify-center hover:opacity-80 transition-opacity">
            <div className="relative w-8 h-8 mb-1">
              <Image src="/logo.png" alt="JJWL-LCS Logo" fill className="object-contain" priority />
            </div>
            <span className="text-[10px] font-normal text-neutral-300 tracking-[0.2em] uppercase">JJWL-LCS</span>
          </Link>
          <div className="h-6 w-px bg-neutral-800" />
          <div className="flex flex-col">
            <span className="text-sm font-bold text-neutral-400 uppercase">
              {getRoleDisplay(profile?.role || "unknown")}
            </span>
            <span className="text-base font-semibold text-white">
              {profile?.name || user.email}
            </span>
          </div>
        </div>
        
        <form action={logout}>
          <SubmitButton 
            pendingText="LOGGING OUT..."
            requireConfirmation={true}
            confirmationMessage="ARE YOU SURE YOU WANT TO LOGOUT?"
            className="text-sm font-bold text-neutral-400 hover:text-white transition-colors duration-150 uppercase tracking-wider bg-transparent border-0 p-0 cursor-pointer"
          >
            LOGOUT
          </SubmitButton>
        </form>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

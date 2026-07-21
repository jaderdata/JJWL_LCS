import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ExportButtons } from "@/components/ExportButtons";

export const dynamic = "force-dynamic";

export default async function LogisticsKPIPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  const [
    { data: profile },
    { data: items },
    { data: tickets }
  ] = await Promise.all([
    supabase.from("profiles").select("name").eq("id", user?.id).single(),
    supabase.from("items").select("id, name, category, quantity, status, priority, carrier, events(name)"),
    supabase.from("tickets").select("status, type")
  ]);
  
  const exportData = items?.map(item => ({
    id: item.id,
    eventName: (item.events as unknown as { name: string })?.name || "N/A",
    name: item.name,
    category: item.category,
    quantity: item.quantity,
    status: item.status,
    priority: item.priority || "NORMAL",
    carrier: item.carrier || ""
  })) || [];

  // Calculate Metrics
  const totalItems = items?.length || 0;
  const receivedItems = items?.filter(i => i.status.includes("Received")).length || 0;
  const missingDamaged = items?.filter(i => i.status === "Missing" || i.status === "Damaged").length || 0;
  const criticalItems = items?.filter(i => i.priority === "CRITICAL").length || 0;

  const completionRate = totalItems > 0 ? Math.round((receivedItems / totalItems) * 100) : 0;

  const openTickets = tickets?.filter(t => t.status === "Open").length || 0;
  const resolvedTickets = tickets?.filter(t => t.status === "Closed").length || 0;

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">GLOBAL LOGISTICS</h1>
          <p className="text-xs text-neutral-500 mt-2 uppercase">
            REAL-TIME KPI METRICS // COMMAND CENTER
          </p>
        </div>
        
        {/* Export Action Buttons */}
        <ExportButtons itemsData={exportData} userName={profile?.name || "SUPERVISOR"} />
        
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Fulfillment Rate */}
        <div className="bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between">
          <p className="text-xs text-neutral-500 tracking-[0.2em] mb-4">GLOBAL FULFILLMENT</p>
          <div>
            <span className={`text-4xl font-bold ${completionRate === 100 ? 'text-green-500' : 'text-white'}`}>
              {completionRate}%
            </span>
            <p className="text-[9px] text-neutral-400 mt-2 uppercase tracking-widest">
              {receivedItems} OF {totalItems} ITEMS SECURED
            </p>
          </div>
        </div>

        {/* Open Incidents */}
        <div className="bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between">
          <p className="text-xs text-neutral-500 tracking-[0.2em] mb-4">ACTIVE INCIDENTS</p>
          <div>
            <span className={`text-4xl font-bold ${openTickets > 0 ? 'text-red-500' : 'text-neutral-700'}`}>
              {openTickets}
            </span>
            <p className="text-[9px] text-neutral-400 mt-2 uppercase tracking-widest">
              {resolvedTickets} TICKETS RESOLVED
            </p>
          </div>
        </div>

        {/* Critical Cargo */}
        <div className="bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between">
          <p className="text-xs text-neutral-500 tracking-[0.2em] mb-4">CRITICAL CARGO</p>
          <div>
            <span className={`text-4xl font-bold ${criticalItems > 0 ? 'text-orange-500' : 'text-neutral-700'}`}>
              {criticalItems}
            </span>
            <p className="text-[9px] text-neutral-400 mt-2 uppercase tracking-widest">
              ITEMS REQUIRING MONITORING
            </p>
          </div>
        </div>

        {/* Casualties (Missing/Damaged) */}
        <div className="bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between">
          <p className="text-xs text-neutral-500 tracking-[0.2em] mb-4">CARGO CASUALTIES</p>
          <div>
            <span className={`text-4xl font-bold ${missingDamaged > 0 ? 'text-red-500' : 'text-neutral-700'}`}>
              {missingDamaged}
            </span>
            <p className="text-[9px] text-neutral-400 mt-2 uppercase tracking-widest">
              ITEMS LOST OR DESTROYED
            </p>
          </div>
        </div>

      </div>

      <div className="bg-neutral-950 border border-neutral-800 p-6 mt-8">
        <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-2">
          [ QUICK ACTIONS ]
        </h2>
        <div className="flex gap-4">
          <Link href="/dashboard/events" className="border border-neutral-800 bg-white text-black px-6 py-3 text-xs font-bold tracking-[0.2em] hover:bg-neutral-300 transition-colors">
            ACCESS EVENTS
          </Link>
          <Link href="/dashboard/tickets" className="border border-neutral-800 bg-black text-white px-6 py-3 text-xs font-bold tracking-[0.2em] hover:bg-neutral-900 transition-colors">
            REVIEW INCIDENTS
          </Link>
        </div>
      </div>
    </div>
  );
}

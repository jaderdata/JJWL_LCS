import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TicketsPage() {
  const supabase = await createClient();

  // Fetch all tickets with related event and item data
  const { data: tickets } = await supabase
    .from("tickets")
    .select(`
      *,
      events (name, code),
      items (name, tracking_number)
    `)
    .order("status", { ascending: false }) // Opens first
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">SYSTEM TICKETS</h1>
          <p className="text-xs text-neutral-500 mt-2 uppercase">
            GLOBAL LOGISTICS // INCIDENT COMMAND CENTER
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(!tickets || tickets.length === 0) ? (
          <p className="text-sm text-neutral-500">NO TICKETS FOUND IN THE SYSTEM.</p>
        ) : (
          tickets?.map((ticket) => (
            <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`}>
              <div className={`border p-6 hover:bg-neutral-900 transition-colors duration-150 h-full flex flex-col justify-between ${ticket.status === 'Open' ? 'border-red-900 bg-red-950/10' : 'border-neutral-800 bg-neutral-950 opacity-70'}`}>
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] bg-neutral-800 text-white px-2 py-1 tracking-[0.2em] uppercase">
                      {ticket.type}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-1 tracking-[0.2em] uppercase ${ticket.status === 'Open' ? 'bg-red-900 text-white' : 'bg-green-900 text-white'}`}>
                      {ticket.status}
                    </span>
                  </div>
                  
                  <h2 className="text-base font-bold tracking-[0.2em] text-white truncate uppercase mb-2">
                    EVENT: {ticket.events?.name} [{ticket.events?.code}]
                  </h2>
                  <p className="text-xs text-neutral-400 mt-2 uppercase truncate">
                    ITEM: {ticket.items?.name} 
                  </p>
                </div>
                
                <div className="mt-6 border-t border-neutral-800 pt-4 flex justify-between items-center">
                  <span className="text-[9px] text-neutral-500">
                    REPORTED: {new Date(ticket.created_at).toLocaleDateString()}
                  </span>
                  <span className="text-[9px] text-white flex items-center gap-2 tracking-widest">
                    [ REVIEW INCIDENT ]
                  </span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

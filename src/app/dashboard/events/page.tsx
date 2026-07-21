import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const supabase = await createClient();

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: true });

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">EVENTS MANAGEMENT</h1>
          <p className="text-xs text-neutral-500 mt-2">
            GLOBAL LOGISTICS // EVENT DIRECTORY
          </p>
        </div>
        <Link
          href="/dashboard/events/new"
          className="border border-neutral-800 bg-white text-black px-4 py-2 text-xs font-bold tracking-[0.2em] hover:bg-neutral-300 transition-colors duration-150"
        >
          [+] INITIALIZE NEW
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events?.length === 0 ? (
          <p className="text-sm text-neutral-500">NO ACTIVE EVENTS IN DATABASE.</p>
        ) : (
          events?.map((event) => (
            <Link key={event.id} href={`/dashboard/events/${event.id}`}>
              <div className="border border-neutral-800 bg-neutral-950 p-6 hover:bg-neutral-900 transition-colors duration-150 group h-full flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] bg-neutral-800 text-white px-2 py-1 tracking-[0.2em]">
                      {event.code}
                    </span>
                    <span className="text-[9px] text-neutral-500">
                      {event.event_date}
                    </span>
                  </div>
                  <h2 className="text-base font-bold tracking-[0.2em] text-white truncate">
                    {event.name}
                  </h2>
                  <p className="text-xs text-neutral-400 mt-2 uppercase">
                    LOC: {event.city}, {event.state}
                  </p>
                </div>
                
                <div className="mt-8 border-t border-neutral-800 pt-4 flex justify-between items-center">
                  <span className="text-[9px] text-neutral-500">DUE: {event.receiving_deadline}</span>
                  <span className="text-[9px] text-white group-hover:text-green-500 transition-colors duration-150 flex items-center gap-2">
                    ACCESS LOGISTICS 
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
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

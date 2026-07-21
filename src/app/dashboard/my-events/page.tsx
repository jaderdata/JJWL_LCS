import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface EventItem {
  id: string;
  status: string;
}

interface EventWithItems {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  event_date: string;
  receiving_deadline: string;
  items?: EventItem[];
}

export default async function MyEventsPage() {
  const supabase = await createClient();

  const { data: events } = await supabase
    .from("events")
    .select("*, items(id, status)")
    .order("event_date", { ascending: true });

  const typedEvents = (events as unknown as EventWithItems[]) || [];

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <span className="text-[9px] bg-red-900 text-white px-2 py-0.5 tracking-[0.2em] font-mono">
            CHECKER OPERATIONS
          </span>
          <h1 className="text-2xl font-bold tracking-[0.2em] text-white mt-1 uppercase">
            MY ASSIGNMENTS
          </h1>
          <p className="text-xs text-neutral-500 mt-1 uppercase">
            OPERATIONAL QUEUE // AUTHORIZED EVENT STATIONS ONLY
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {typedEvents.length === 0 ? (
          <p className="text-sm text-neutral-500 col-span-full border border-neutral-800 p-8 text-center uppercase">
            NO ASSIGNMENTS FOUND FOR YOUR CLEARANCE LEVEL.
          </p>
        ) : (
          typedEvents.map((event) => {
            const eventItems = event.items || [];
            const totalItems = eventItems.length;
            const verifiedItems = eventItems.filter(
              (i) => i.status === "Received & Verified"
            ).length;
            const readinessPct = totalItems > 0 ? Math.round((verifiedItems / totalItems) * 100) : 0;

            return (
              <Link key={event.id} href={`/dashboard/my-events/${event.id}`}>
                <div className="border border-neutral-800 bg-neutral-950 p-6 hover:border-neutral-700 transition-colors duration-150 group h-full flex flex-col justify-between shadow-lg">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[9px] bg-neutral-800 text-white px-2 py-1 tracking-[0.2em]">
                        {event.code}
                      </span>
                      <span className="text-[9px] text-neutral-500 font-mono">
                        DATE: {event.event_date}
                      </span>
                    </div>

                    <h2 className="text-base font-bold tracking-[0.15em] text-white truncate uppercase">
                      {event.name}
                    </h2>
                    <p className="text-xs text-neutral-400 mt-2 uppercase">
                      LOC: {event.city}, {event.state}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-4 space-y-1">
                      <div className="flex justify-between text-[9px] font-mono text-neutral-400">
                        <span>CHECK-IN READINESS</span>
                        <span className="text-white font-bold">{readinessPct}% ({verifiedItems}/{totalItems})</span>
                      </div>
                      <div className="h-1 bg-black border border-neutral-900 w-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            readinessPct === 100
                              ? "bg-green-500"
                              : readinessPct >= 50
                              ? "bg-amber-500"
                              : "bg-red-500"
                          }`}
                          style={{ width: `${readinessPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-neutral-800 pt-4 flex justify-between items-center">
                    <span className="text-[9px] text-neutral-500 font-mono">
                      DEADLINE: {event.receiving_deadline}
                    </span>
                    <span className="text-[9px] text-white group-hover:text-green-400 transition-colors duration-150 flex items-center gap-1 font-bold tracking-widest uppercase">
                      OPEN WORKSTATION
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}

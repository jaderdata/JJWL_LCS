import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { assignReceiver, removeReceiver } from "./actions";
import { SubmitButton } from "@/components/SubmitButton";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createClient();

  // Fetch Event Details, Receivers, Assignments, and Items in parallel
  const [
    { data: event },
    { data: allReceivers },
    { data: assignments },
    { data: items }
  ] = await Promise.all([
    supabase.from("events").select("*").eq("id", resolvedParams.id).single(),
    supabase.from("profiles").select("id, name").eq("role", "receiver"),
    supabase.from("event_receivers").select("user_id, profiles(name)").eq("event_id", resolvedParams.id),
    supabase.from("items").select("*").eq("event_id", resolvedParams.id).order("created_at", { ascending: false })
  ]);

  if (!event) {
    return <div className="text-white font-mono p-8 text-sm">EVENT NOT FOUND IN DATABASE.</div>;
  }

  const assignedUserIds = assignments?.map((a) => a.user_id) || [];
  const availableReceivers = allReceivers?.filter((r) => !assignedUserIds.includes(r.id)) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">{event.name}</h1>
          <p className="text-xs text-neutral-500 mt-2 uppercase">
            EVENT CODE: {event.code} {"//"} LOC: {event.location}, {event.city}
          </p>
        </div>
        <Link
          href="/dashboard/events"
          className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150"
        >
          [ RETURN ]
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Event Specs */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-neutral-950 border border-neutral-800 p-6">
            <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-2">
              [ LOGISTICS SPECS ]
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">EVENT DATE</p>
                <p className="text-sm mt-1">{event.event_date}</p>
              </div>
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">DEADLINE</p>
                <p className="text-sm mt-1 text-white">{event.receiving_deadline}</p>
              </div>
              <div className="col-span-2 mt-4">
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">OBSERVATIONS</p>
                <p className="text-sm mt-1 text-neutral-300">
                  {event.observations || "NO CRITICAL DATA"}
                </p>
              </div>
            </div>
          </div>

          {/* Bill of Materials Summary */}
          <div className="bg-neutral-950 border border-neutral-800 p-6">
            <div className="flex justify-between items-center mb-6 border-b border-neutral-800 pb-2">
              <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400">
                [ BILL OF MATERIALS ]
              </h2>
              <Link href={`/dashboard/events/${event.id}/items`} className="text-xs text-white hover:text-neutral-400">
                [ MANAGE ITEMS ]
              </Link>
            </div>
            {items?.length === 0 ? (
              <p className="text-sm text-neutral-600 uppercase font-mono tracking-wider">
                NO ITEMS REGISTERED FOR THIS EVENT.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-900">
                      <th className="pb-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">ITEM</th>
                      <th className="pb-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">QTY</th>
                      <th className="pb-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">STATUS</th>
                      <th className="pb-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">PRIORITY</th>
                      <th className="pb-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase">ARRIVING</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-900/60 font-mono">
                    {items?.map((item) => (
                      <tr key={item.id} className="hover:bg-neutral-900/30 transition-colors duration-150">
                        <td className="py-3 text-sm font-semibold text-white uppercase">{item.name}</td>
                        <td className="py-3 text-sm text-neutral-300">{item.quantity}</td>
                        <td className="py-3">
                          <span className={`text-[9px] px-2 py-0.5 tracking-widest uppercase border ${
                            item.status === 'Received & Verified'
                              ? 'text-green-400 bg-green-950/30 border-green-900/50 font-bold'
                              : 'bg-neutral-900 text-neutral-300 border-neutral-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`text-[9px] font-bold px-2 py-0.5 tracking-widest uppercase ${
                            item.priority === 'CRITICAL' ? 'text-red-500 bg-red-950/20 border border-red-900/30' :
                            item.priority === 'HIGH' ? 'text-orange-500 bg-orange-950/20 border border-orange-900/30' :
                            'text-neutral-400 bg-neutral-900/30 border border-neutral-800/30'
                          }`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-neutral-400">{item.expected_date || "TBD"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Personnel Assignment */}
        <div className="space-y-8">
          <div className="bg-neutral-950 border border-neutral-800 p-6">
            <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-2">
              [ ASSIGNED RECEIVERS ]
            </h2>

            {/* List of assigned */}
            <div className="space-y-2 mb-8">
              {assignments?.length === 0 ? (
                <p className="text-xs text-red-500/80 tracking-widest">WARNING: NO RECEIVERS ASSIGNED</p>
              ) : (
                assignments?.map((a) => (
                  <div key={a.user_id} className="flex justify-between items-center bg-black border border-neutral-800 p-3">
                    <span className="text-sm text-white truncate max-w-37.5">
                      {/* @ts-expect-error - Supabase nested type issue */}
                      {a.profiles?.name || "UNKNOWN"}
                    </span>
                    <form action={removeReceiver}>
                      <input type="hidden" name="event_id" value={resolvedParams.id} />
                      <input type="hidden" name="user_id" value={a.user_id} />
                      <SubmitButton 
                        pendingText="[ REMOVING... ]"
                        className="text-[9px] text-red-500/80 hover:text-red-400 tracking-[0.2em] bg-transparent border-0 p-0 cursor-pointer"
                      >
                        [ REMOVE ]
                      </SubmitButton>
                    </form>
                  </div>
                ))
              )}
            </div>

            {/* Assign new */}
            <h3 className="text-xs font-bold tracking-[0.2em] text-neutral-500 mb-4">
              [ ASSIGN PERSONNEL ]
            </h3>
            <form action={assignReceiver} className="flex flex-col gap-2">
              <input type="hidden" name="event_id" value={resolvedParams.id} />
              <select 
                name="user_id" 
                required
                defaultValue=""
                className="form-input"
              >
                <option value="" disabled>SELECT RECEIVER...</option>
                {availableReceivers.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <SubmitButton 
                pendingText="AUTHORIZING..."
                className="w-full bg-neutral-800 text-white hover:bg-neutral-700 font-bold py-2 mt-2 rounded-none transition-colors duration-150 text-xs tracking-[0.2em]"
              >
                AUTHORIZE CLEARANCE
              </SubmitButton>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}

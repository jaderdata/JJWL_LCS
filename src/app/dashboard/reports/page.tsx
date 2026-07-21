import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ExportButtons } from "@/components/ExportButtons";

export const dynamic = "force-dynamic";

interface SearchParams {
  event_id?: string;
  status?: string;
  priority?: string;
  category?: string;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "supervisor") {
    redirect("/dashboard");
  }

  // Prepare items query based on filters
  let itemsQuery = supabase
    .from("items")
    .select("id, event_id, name, category, quantity, status, priority, carrier, events(name)");

  if (params.event_id && params.event_id !== "all") {
    itemsQuery = itemsQuery.eq("event_id", params.event_id);
  }
  if (params.status && params.status !== "all") {
    itemsQuery = itemsQuery.eq("status", params.status);
  }
  if (params.priority && params.priority !== "all") {
    itemsQuery = itemsQuery.eq("priority", params.priority);
  }
  if (params.category && params.category !== "all") {
    itemsQuery = itemsQuery.eq("category", params.category);
  }

  // Fetch all events, categories, and filtered items in parallel
  const [
    { data: events },
    { data: allItems },
    { data: items }
  ] = await Promise.all([
    supabase.from("events").select("id, name, code").order("event_date", { ascending: true }),
    supabase.from("items").select("category"),
    itemsQuery
  ]);

  const categories = [...new Set(allItems?.map(i => i.category))].sort();

  // Format items for ExportButtons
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em] uppercase">Functional Reports</h1>
          <p className="text-xs text-neutral-500 mt-1 uppercase">
            Filter, View and Export Logistics Data
          </p>
        </div>
        <ExportButtons itemsData={exportData} userName={profile?.name || "SUPERVISOR"} />
      </div>

      {/* Filters (Client component or form) */}
      <div className="bg-neutral-950 border border-neutral-800 p-4">
        <form className="flex flex-wrap items-end gap-4">
          
          <div className="flex-1 min-w-50">
            <label className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase block mb-2">
              Event
            </label>
            <select
              name="event_id"
              defaultValue={params.event_id || "all"}
              className="w-full bg-black border border-neutral-800 rounded-none px-3 py-2 outline-none focus:ring-1 focus:ring-jjwl-red text-xs text-white uppercase"
            >
              <option value="all">ALL EVENTS</option>
              {events?.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.code} - {e.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-37.5">
            <label className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase block mb-2">
              Status
            </label>
            <select
              name="status"
              defaultValue={params.status || "all"}
              className="w-full bg-black border border-neutral-800 rounded-none px-3 py-2 outline-none focus:ring-1 focus:ring-jjwl-red text-xs text-white uppercase"
            >
              <option value="all">ALL STATUSES</option>
              <option value="Requested">REQUESTED</option>
              <option value="Ordered">ORDERED</option>
              <option value="Shipped">SHIPPED</option>
              <option value="In Transit">IN TRANSIT</option>
              <option value="Delivered">DELIVERED</option>
              <option value="Received">RECEIVED</option>
              <option value="Received & Verified">RECEIVED & VERIFIED</option>
              <option value="Damaged">DAMAGED</option>
              <option value="Missing">MISSING</option>
              <option value="Wrong Item">WRONG ITEM</option>
              <option value="Wrong Quantity">WRONG QUANTITY</option>
            </select>
          </div>

          <div className="flex-1 min-w-37.5">
            <label className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase block mb-2">
              Priority
            </label>
            <select
              name="priority"
              defaultValue={params.priority || "all"}
              className="w-full bg-black border border-neutral-800 rounded-none px-3 py-2 outline-none focus:ring-1 focus:ring-jjwl-red text-xs text-white uppercase"
            >
              <option value="all">ALL PRIORITIES</option>
              <option value="HIGH">HIGH</option>
              <option value="NORMAL">NORMAL</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          <div className="flex-1 min-w-37.5">
            <label className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase block mb-2">
              Category
            </label>
            <select
              name="category"
              defaultValue={params.category || "all"}
              className="w-full bg-black border border-neutral-800 rounded-none px-3 py-2 outline-none focus:ring-1 focus:ring-jjwl-red text-xs text-white uppercase"
            >
              <option value="all">ALL CATEGORIES</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="border border-jjwl-red bg-jjwl-red text-white px-5 py-2 text-xs font-bold tracking-[0.2em] hover:bg-red-700 transition-colors h-8.5"
          >
            APPLY
          </button>
          
          {(params.event_id || params.status || params.priority || params.category) && (
             <Link
              href="/dashboard/reports"
              className="border border-neutral-600 text-neutral-400 px-5 py-2 text-xs font-bold tracking-[0.2em] hover:text-white transition-colors h-8.5 flex items-center justify-center"
            >
              CLEAR
            </Link>
          )}

        </form>
      </div>

      {/* Data Table */}
      <div className="border border-neutral-800 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-900 border-b border-neutral-800">
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Event</th>
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Item</th>
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Category</th>
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Qty</th>
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Status</th>
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Priority</th>
              <th className="p-3 text-[10px] font-bold tracking-[0.2em] text-neutral-500 uppercase whitespace-nowrap">Carrier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900/60 font-mono text-sm">
            {items && items.length > 0 ? (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-900/30 transition-colors duration-150">
                  <td className="p-3 text-neutral-400 uppercase">
                    {item.event_id ? (
                      <Link 
                        href={`/dashboard/events/${item.event_id}`}
                        className="hover:text-white hover:underline transition-colors"
                      >
                        {(item.events as unknown as { name: string })?.name || "N/A"}
                      </Link>
                    ) : (
                      (item.events as unknown as { name: string })?.name || "N/A"
                    )}
                  </td>
                  <td className="p-3 font-semibold text-white uppercase">{item.name}</td>
                  <td className="p-3 text-neutral-400 uppercase">{item.category}</td>
                  <td className="p-3 text-neutral-300">{item.quantity}</td>
                  <td className="p-3">
                    <span className={`text-[9px] px-2 py-0.5 tracking-widest uppercase border ${
                      item.status === 'Received & Verified' ? 'text-green-400 bg-green-950/30 border-green-900/50 font-bold' : 'bg-neutral-900 text-neutral-300 border-neutral-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`text-[9px] font-bold px-2 py-0.5 tracking-widest uppercase ${
                      item.priority === 'HIGH' ? 'text-orange-500 bg-orange-950/20 border border-orange-900/30' :
                      item.priority === 'NORMAL' ? 'text-neutral-400 bg-neutral-900/30 border border-neutral-800/30' :
                      'text-neutral-500 bg-neutral-900/10 border border-neutral-800/10'
                    }`}>
                      {item.priority || "NORMAL"}
                    </span>
                  </td>
                  <td className="p-3 text-neutral-300 uppercase font-semibold text-[10px] tracking-widest">{item.carrier || "N/A"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-8 text-center text-neutral-500 text-xs uppercase tracking-widest">
                  No items found matching the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

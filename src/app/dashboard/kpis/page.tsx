import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

// ── CSS Bar Chart Component ───────────────────────────────────────────────────
interface BarItem {
  label: string;
  value: number;
  sublabel?: string;
}

function BarChart({
  data,
  maxValue,
  colorClass,
  unit = "",
}: {
  data: BarItem[];
  maxValue: number;
  colorClass: string;
  unit?: string;
}) {
  if (data.length === 0) {
    return (
      <p className="text-xs text-neutral-600 italic">No data available.</p>
    );
  }
  return (
    <div className="space-y-4">
      {data.map((item, i) => {
        const pct = maxValue > 0 ? Math.round((item.value / maxValue) * 100) : 0;
        return (
          <div key={i}>
            <div className="flex justify-between items-center mb-1.5">
              <span
                className="text-xs text-neutral-300 font-medium truncate max-w-[55%]"
                title={item.label}
              >
                {item.label}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {item.sublabel && (
                  <span className="text-[9px] text-neutral-600 tracking-wider">
                    {item.sublabel}
                  </span>
                )}
                <span className="text-xs font-bold text-white tabular-nums">
                  {item.value}
                  {unit}
                </span>
              </div>
            </div>
            <div className="h-1.5 bg-neutral-800 w-full rounded-none">
              <div
                className={`h-1.5 ${colorClass} transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── KPI Metric Card ──────────────────────────────────────────────────────────
function KpiCard({
  label,
  value,
  sublabel,
  accentColor = "text-white",
}: {
  label: string;
  value: string;
  sublabel?: string;
  accentColor?: string;
}) {
  return (
    <div className="bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between hover:border-neutral-600 transition-colors duration-200">
      <p className="text-[9px] font-bold text-neutral-500 tracking-[0.15em] uppercase mb-4 leading-tight">
        {label}
      </p>
      <div>
        <span className={`text-4xl font-black tabular-nums ${accentColor}`}>
          {value}
        </span>
        {sublabel && (
          <p className="text-[9px] text-neutral-500 mt-2 uppercase tracking-widest leading-relaxed">
            {sublabel}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default async function KpisPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "supervisor") {
    redirect("/dashboard");
  }

  // ── Data fetching ──────────────────────────────────────────────────────────
  const [
    { data: items },
    { data: tickets },
    { data: events },
    { data: eventItems },
  ] = await Promise.all([
    supabase
      .from("items")
      .select("id, status, expected_date, received_date, created_at, supplier, carrier"),
    supabase
      .from("tickets")
      .select("id, status, created_at, resolved_at"),
    supabase
      .from("events")
      .select("id, receiving_deadline"),
    supabase
      .from("items")
      .select("event_id, status, received_date, expected_date"),
  ]);

  const today = new Date().toISOString().split("T")[0];
  const totalItems = items?.length ?? 0;

  // ── KPI 1: % Received & Verified ──────────────────────────────────────────
  const receivedVerified =
    items?.filter((i) => i.status === "Received & Verified").length ?? 0;
  const pctReceivedVerified =
    totalItems > 0 ? Math.round((receivedVerified / totalItems) * 100) : 0;

  // ── KPI 2: % Events ready before assembly ─────────────────────────────────
  const totalEvents = events?.length ?? 0;
  let eventsReady = 0;
  if (events && eventItems) {
    for (const event of events) {
      const evItems = eventItems.filter((i) => i.event_id === event.id);
      if (evItems.length === 0) continue;
      if (evItems.every((i) => i.status === "Received & Verified")) {
        eventsReady++;
      }
    }
  }
  const pctEventsReady =
    totalEvents > 0 ? Math.round((eventsReady / totalEvents) * 100) : 0;

  // ── KPI 3: Avg order-to-receipt time ─────────────────────────────────────
  const receivedItems =
    items?.filter((i) => i.received_date && i.created_at) ?? [];
  let avgOrderToReceipt = 0;
  if (receivedItems.length > 0) {
    const totalDays = receivedItems.reduce((sum, item) => {
      const created = new Date(item.created_at);
      const received = new Date(item.received_date!);
      return (
        sum +
        Math.max(
          0,
          (received.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)
        )
      );
    }, 0);
    avgOrderToReceipt = Math.round(totalDays / receivedItems.length);
  }

  // ── KPI 4: Late deliveries ────────────────────────────────────────────────
  const lateDeliveries =
    items?.filter((i) => {
      if (!i.expected_date) return false;
      if (i.received_date) return i.received_date > i.expected_date;
      return (
        !["Received", "Received & Verified"].includes(i.status) &&
        i.expected_date < today
      );
    }).length ?? 0;

  // ── KPI 5: Damaged items ──────────────────────────────────────────────────
  const damagedItems =
    items?.filter((i) => i.status === "Damaged").length ?? 0;

  // ── KPI 6: Avg ticket resolution time ────────────────────────────────────
  const closedTickets =
    tickets?.filter((t) => t.status === "Closed" && t.resolved_at) ?? [];
  let avgResolutionDays = 0;
  if (closedTickets.length > 0) {
    const totalDays = closedTickets.reduce((sum, t) => {
      const created = new Date(t.created_at);
      const resolved = new Date(t.resolved_at!);
      return (
        sum +
        Math.max(
          0,
          (resolved.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)
        )
      );
    }, 0);
    avgResolutionDays = Math.round(totalDays / closedTickets.length);
  }

  // ── KPI 7: Performance by supplier ───────────────────────────────────────
  const supplierMap: Record<string, { total: number; ok: number }> = {};
  for (const item of items ?? []) {
    const key = item.supplier?.trim() || "—";
    if (!supplierMap[key]) supplierMap[key] = { total: 0, ok: 0 };
    supplierMap[key].total++;
    if (["Received", "Received & Verified"].includes(item.status)) {
      supplierMap[key].ok++;
    }
  }
  const supplierData = Object.entries(supplierMap)
    .map(([label, { total, ok }]) => ({
      label,
      value: total > 0 ? Math.round((ok / total) * 100) : 0,
      sublabel: `${ok}/${total} delivered`,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  // ── KPI 8: Performance by carrier ────────────────────────────────────────
  const carrierMap: Record<string, { total: number; ok: number; late: number }> = {};
  for (const item of items ?? []) {
    const key = item.carrier?.trim() || "—";
    if (!carrierMap[key]) carrierMap[key] = { total: 0, ok: 0, late: 0 };
    carrierMap[key].total++;
    if (["Received", "Received & Verified"].includes(item.status)) {
      carrierMap[key].ok++;
    }
    if (
      item.received_date &&
      item.expected_date &&
      item.received_date > item.expected_date
    ) {
      carrierMap[key].late++;
    }
  }
  const carrierData = Object.entries(carrierMap)
    .map(([label, { total, ok, late }]) => ({
      label,
      value: total > 0 ? Math.round((ok / total) * 100) : 0,
      sublabel: `${late} delay${late !== 1 ? "s" : ""}`,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const openTickets = tickets?.filter((t) => t.status === "Open").length ?? 0;

  return (
    <div className="space-y-8">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="border-b border-neutral-800 pb-4 flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">KPIs</h1>
          <p className="text-xs text-neutral-500 mt-1 uppercase">
            PERFORMANCE INDICATORS // SUPERVISOR VIEW
          </p>
        </div>
        <Link
          href="/dashboard"
          className="text-xs text-neutral-500 hover:text-white transition-colors tracking-widest uppercase"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {/* ── KPI Cards 2×3 ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="% Received & Verified"
          value={`${pctReceivedVerified}%`}
          sublabel={`${receivedVerified} of ${totalItems} items verified`}
          accentColor={
            pctReceivedVerified === 100
              ? "text-green-400"
              : pctReceivedVerified >= 50
              ? "text-amber-400"
              : "text-white"
          }
        />
        <KpiCard
          label="Events ready before setup"
          value={`${pctEventsReady}%`}
          sublabel={`${eventsReady} of ${totalEvents} events with all items R&V`}
          accentColor={
            pctEventsReady === 100
              ? "text-green-400"
              : pctEventsReady >= 50
              ? "text-amber-400"
              : "text-white"
          }
        />
        <KpiCard
          label="Avg order-to-receipt time"
          value={`${avgOrderToReceipt}d`}
          sublabel={`Based on: ${receivedItems.length} received items`}
        />
        <KpiCard
          label="Late deliveries"
          value={String(lateDeliveries)}
          sublabel="items with delivery delay"
          accentColor={lateDeliveries > 0 ? "text-amber-400" : "text-white"}
        />
        <KpiCard
          label="Damaged items"
          value={String(damagedItems)}
          sublabel="status: Damaged"
          accentColor={damagedItems > 0 ? "text-red-400" : "text-white"}
        />
        <KpiCard
          label="Avg ticket resolution time"
          value={`${avgResolutionDays}d`}
          sublabel={`${closedTickets.length} closed · ${openTickets} open`}
        />
      </div>

      {/* ── Bar Charts side-by-side ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Supplier performance */}
        <div className="bg-neutral-950 border border-neutral-800 p-6">
          <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-3 uppercase">
            [ Supplier Performance ] — % delivered
          </h2>
          <BarChart
            data={supplierData}
            maxValue={100}
            colorClass="bg-blue-500"
            unit="%"
          />
        </div>

        {/* Carrier performance */}
        <div className="bg-neutral-950 border border-neutral-800 p-6">
          <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-3 uppercase">
            [ Carrier Performance ] — % delivered
          </h2>
          <BarChart
            data={carrierData}
            maxValue={100}
            colorClass="bg-amber-500"
            unit="%"
          />
        </div>
      </div>

      {/* ── Footer note ──────────────────────────────────────────────────────── */}
      <p className="text-[9px] text-neutral-700 tracking-widest uppercase border-t border-neutral-900 pt-4">
        Metrics calculated in real-time from the database. Items without
        supplier or carrier are grouped as &quot;&mdash;&quot;.
      </p>
    </div>
  );
}

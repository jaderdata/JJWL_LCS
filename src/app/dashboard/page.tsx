import { createClient } from "@/utils/supabase/server";
import { StatCard } from "@/components/DashboardStats";
import { DashboardFilterBar } from "@/components/DashboardFilterBar";
import { Suspense } from "react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface SearchParams {
  event_id?: string;
  state?: string;
  period?: string;
  status?: string;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // ── Build filtered event query ────────────────────────────────────────────
  let eventsQuery = supabase
    .from("events")
    .select("id, name, code, city, state, event_date, receiving_deadline")
    .order("event_date", { ascending: true });

  if (params.event_id) {
    eventsQuery = eventsQuery.eq("id", params.event_id);
  }
  if (params.state) {
    eventsQuery = eventsQuery.eq("state", params.state);
  }
  if (params.period && params.period !== "all") {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + parseInt(params.period));
    eventsQuery = eventsQuery.lte("event_date", cutoff.toISOString().split("T")[0]);
  }

  const [
    { data: profile },
    { data: allEvents },
    { data: filteredEvents }
  ] = await Promise.all([
    supabase.from("profiles").select("role, name").eq("id", user.id).single(),
    supabase.from("events").select("id, name, state, event_date, receiving_deadline").order("event_date", { ascending: true }),
    eventsQuery
  ]);

  const isSupervisor = profile?.role === "supervisor";
  const today = new Date().toISOString().split("T")[0];

  const eventIds = filteredEvents?.map((e) => e.id) ?? [];

  // ── Fetch items for filtered events ──────────────────────────────────────
  let itemsQuery = supabase
    .from("items")
    .select("id, event_id, status, expected_date, received_date, created_at");

  if (eventIds.length > 0) {
    itemsQuery = itemsQuery.in("event_id", eventIds);
  } else if (params.event_id || params.state || params.period) {
    // Active filter, but no events match → no items
    itemsQuery = itemsQuery.eq("id", "00000000-0000-0000-0000-000000000000");
  }

  if (params.status) {
    itemsQuery = itemsQuery.eq("status", params.status);
  }

  const noEvents = eventIds.length === 0 && (params.event_id || params.state || params.period);
  const ticketEventIds = noEvents ? ["00000000-0000-0000-0000-000000000000"] : eventIds;

  const ticketsQuery =
    ticketEventIds.length > 0
      ? supabase.from("tickets").select("id, event_id, status").in("event_id", ticketEventIds)
      : supabase.from("tickets").select("id, event_id, status");

  const [
    { data: items },
    { data: tickets }
  ] = await Promise.all([
    itemsQuery,
    ticketsQuery
  ]);

  // ── Metric calculations ───────────────────────────────────────────────────
  const now = new Date();

  const activeEvents =
    filteredEvents?.filter((e) => new Date(e.event_date) >= now).length ?? 0;

  const totalItems = items?.length ?? 0;
  const verifiedItems =
    items?.filter((i) => i.status === "Received & Verified").length ?? 0;
  const readinessPct =
    totalItems > 0 ? Math.round((verifiedItems / totalItems) * 100) : 0;

  const pendingItems =
    items?.filter((i) => ["Requested", "Ordered"].includes(i.status)).length ?? 0;

  const inTransitItems =
    items?.filter((i) => ["Shipped", "In Transit"].includes(i.status)).length ?? 0;

  const delayedItems =
    items?.filter((i) => {
      if (!i.expected_date) return false;
      const notReceived = !["Received", "Received & Verified"].includes(i.status);
      return notReceived && i.expected_date < today;
    }).length ?? 0;

  const problemItems =
    items?.filter((i) =>
      ["Damaged", "Missing", "Wrong Item", "Wrong Quantity"].includes(i.status)
    ).length ?? 0;

  const openTickets = tickets?.filter((t) => t.status === "Open").length ?? 0;

  // ── Event readiness breakdown ─────────────────────────────────────────────
  const allItemsForReadiness = params.status ? null : items; // skip readiness when status-filtered

  const eventReadiness =
    filteredEvents?.map((event) => {
      const eventItems =
        allItemsForReadiness?.filter((i) => i.event_id === event.id) ?? [];
      const total = eventItems.length;
      const verified = eventItems.filter(
        (i) => i.status === "Received & Verified"
      ).length;
      const pct = total > 0 ? Math.round((verified / total) * 100) : 0;
      return { ...event, total, verified, pct };
    }) ?? [];

  // ── Unique states for filter ──────────────────────────────────────────────
  const states = [...new Set(allEvents?.map((e) => e.state) ?? [])].sort();

  // ── Readiness color helper ────────────────────────────────────────────────
  const readinessColor = (pct: number) => {
    if (pct === 100) return { bar: "bg-green-500", text: "text-green-400" };
    if (pct >= 50) return { bar: "bg-amber-500", text: "text-amber-400" };
    return { bar: "bg-red-500", text: "text-red-400" };
  };

  return (
    <div className="space-y-8">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="border-b border-neutral-800 pb-4 flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">DASHBOARD</h1>
          <p className="text-xs text-neutral-500 mt-1 uppercase">
            {isSupervisor
              ? "ACCESS LEVEL: GLOBAL SUPERVISOR"
              : "ACCESS LEVEL: CHECKER"}
          </p>
        </div>
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 mb-4 uppercase">
          [ Quick Actions ]
        </h2>
        <div className="flex flex-wrap gap-3">
          {isSupervisor ? (
            <>
              <Link
                href="/dashboard/events"
                className="border border-neutral-800 bg-white text-black px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:bg-neutral-200 transition-colors duration-150"
              >
                EVENTS
              </Link>
              <Link
                href="/dashboard/tickets"
                className="border border-neutral-800 px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:border-neutral-600 transition-colors duration-150"
              >
                {openTickets > 0 ? `TICKETS (${openTickets})` : "TICKETS"}
              </Link>
              <Link
                href="/dashboard/logistics"
                className="border border-neutral-800 px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:border-neutral-600 transition-colors duration-150"
              >
                LOGISTICS
              </Link>
              <Link
                href="/dashboard/kpis"
                className="border border-neutral-800 px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:border-neutral-600 transition-colors duration-150"
              >
                KPIs
              </Link>
              <Link
                href="/dashboard/reports"
                className="border border-neutral-800 px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:border-neutral-600 transition-colors duration-150"
              >
                REPORTS
              </Link>
              <Link
                href="/dashboard/users"
                className="border border-neutral-800 px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:border-neutral-600 transition-colors duration-150"
              >
                USERS
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/dashboard/my-events"
                className="border border-neutral-800 bg-white text-black px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:bg-neutral-200 transition-colors duration-150"
              >
                MY ASSIGNMENTS
              </Link>
              <Link
                href="/dashboard/tickets"
                className="border border-neutral-800 px-5 py-2.5 text-xs font-bold tracking-[0.2em] hover:border-neutral-600 transition-colors duration-150"
              >
                {openTickets > 0 ? `TICKETS (${openTickets})` : "TICKETS"}
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ── Filter Bar ─────────────────────────────────────────────────────── */}
      <Suspense fallback={null}>
        <DashboardFilterBar
          events={allEvents ?? []}
          states={states}
          currentParams={params}
        />
      </Suspense>

      {/* ── Stat Cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <StatCard
          label="Active Events"
          value={activeEvents}
          sublabel="upcoming date"
          variant="blue"
        />
        <StatCard
          label="Readiness"
          value={`${readinessPct}%`}
          sublabel={`${verifiedItems} of ${totalItems} items`}
          variant={
            readinessPct === 100 ? "green" : readinessPct >= 50 ? "amber" : "default"
          }
        />
        <StatCard
          label="Pending"
          value={pendingItems}
          sublabel="Requested / Ordered"
          variant="default"
        />
        <StatCard
          label="In Transit"
          value={inTransitItems}
          sublabel="Shipped / In Transit"
          variant="blue"
        />
        <StatCard
          label="Delayed"
          value={delayedItems}
          sublabel="past expected date"
          variant={delayedItems > 0 ? "amber" : "default"}
        />
        <StatCard
          label="With Issue"
          value={problemItems}
          sublabel="Damaged / Missing..."
          variant={problemItems > 0 ? "red" : "default"}
        />
        <StatCard
          label="Open Tickets"
          value={openTickets}
          sublabel="awaiting resolution"
          variant={openTickets > 0 ? "red" : "default"}
        />
      </div>

      {/* ── Event Readiness Grid (supervisor only) ──────────────────────────── */}
      {isSupervisor && (
        <div>
          <h2 className="text-[10px] font-bold tracking-[0.2em] text-neutral-500 mb-4 uppercase">
            [ Event Readiness ]
          </h2>

          {eventReadiness.length === 0 ? (
            <p className="text-xs text-neutral-600">
              No events found with the applied filters.
            </p>
          ) : (
            <div className="space-y-2">
              {eventReadiness.map((event) => {
                const colors = readinessColor(event.pct);
                return (
                  <Link
                    key={event.id}
                    href={`/dashboard/events/${event.id}`}
                    className="block group"
                  >
                    <div className="bg-neutral-950 border border-neutral-800 p-4 hover:border-neutral-600 transition-colors duration-150">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-[9px] bg-neutral-800 text-white px-2 py-1 tracking-[0.2em] shrink-0">
                            {event.code}
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {event.name}
                          </span>
                          <span className="text-[9px] text-neutral-500 hidden sm:inline shrink-0">
                            {event.city}, {event.state}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-[9px] text-neutral-500">
                            {event.verified}/{event.total} items
                          </span>
                          <span className={`text-sm font-black tabular-nums ${colors.text}`}>
                            {event.pct}%
                          </span>
                          <span className="text-[9px] text-neutral-600 group-hover:text-white transition-colors duration-150">
                            →
                          </span>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="h-1 bg-neutral-800 w-full">
                        <div
                          className={`h-1 ${colors.bar} transition-all duration-500`}
                          style={{ width: `${event.pct}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

import { createClient } from "@/utils/supabase/server";
import { openTicket } from "../actions";
import { TicketFormClient } from "./TicketFormClient";

export const dynamic = "force-dynamic";

export default async function NewTicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ item_id?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const event_id = resolvedParams.id;
  const item_id = resolvedSearchParams.item_id;

  if (!item_id) {
    return (
      <div className="text-white font-mono p-8 text-sm border border-neutral-800 bg-neutral-950 text-center uppercase">
        NO ITEM SELECTED FOR INCIDENT TICKET.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: item } = await supabase
    .from("items")
    .select("name, tracking_number")
    .eq("id", item_id)
    .single();

  return (
    <TicketFormClient
      eventId={event_id}
      itemId={item_id}
      itemName={item?.name || "UNKNOWN ITEM"}
      itemTracking={item?.tracking_number}
      onSubmitAction={openTicket}
    />
  );
}

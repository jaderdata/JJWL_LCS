import { createClient } from "@/utils/supabase/server";
import { updateItemStatus } from "./actions";
import { ReceiverClientView } from "./ReceiverClientView";

export const dynamic = "force-dynamic";

export default async function ReceiverEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("events")
    .select("name, code")
    .eq("id", resolvedParams.id)
    .single();

  if (!event) return null;

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("event_id", resolvedParams.id)
    .order("created_at", { ascending: false });

  return (
    <ReceiverClientView
      eventId={resolvedParams.id}
      eventName={event.name}
      eventCode={event.code}
      items={items || []}
      onUpdateStatusAction={updateItemStatus}
    />
  );
}

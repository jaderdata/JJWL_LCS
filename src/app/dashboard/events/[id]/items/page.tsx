import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

// Smart Tracking Link generator
function getTrackingUrl(carrier: string, trackingNumber: string): string | null {
  if (!trackingNumber || !carrier) return null;
  
  const formattedCarrier = carrier.toUpperCase();
  switch (formattedCarrier) {
    case "FEDEX":
      return `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`;
    case "UPS":
      return `https://www.ups.com/track?tracknum=${trackingNumber}`;
    case "DHL":
      return `https://www.dhl.com/global-en/home/tracking/tracking-express.html?submit=1&tracking-id=${trackingNumber}`;
    case "USPS":
      return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`;
    default:
      return null;
  }
}

export default async function ItemsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createClient();

  // Fetch Event Details
  const { data: event } = await supabase
    .from("events")
    .select("name, code")
    .eq("id", resolvedParams.id)
    .single();

  if (!event) return null;

  // Fetch Items
  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("event_id", resolvedParams.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">BILL OF MATERIALS</h1>
          <p className="text-xs text-neutral-500 mt-2 uppercase">
            EVENT: {event.name} [{event.code}]
          </p>
        </div>
        <div className="flex gap-4">
          <Link
            href={`/dashboard/events/${resolvedParams.id}`}
            className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150"
          >
            [ RETURN TO EVENT ]
          </Link>
          <Link
            href={`/dashboard/events/${resolvedParams.id}/items/new`}
            className="border border-neutral-800 bg-white text-black px-4 py-2 text-xs font-bold tracking-[0.2em] hover:bg-neutral-300 transition-colors duration-150"
          >
            [+] REGISTER ITEM
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items?.length === 0 ? (
          <p className="text-sm text-neutral-500">NO ITEMS REGISTERED FOR THIS EVENT.</p>
        ) : (
          items?.map((item) => {
            const trackingUrl = getTrackingUrl(item.carrier, item.tracking_number);

            return (
              <div key={item.id} className="border border-neutral-800 bg-neutral-950 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] bg-neutral-800 text-white px-2 py-1 tracking-[0.2em] uppercase">
                      {item.category}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-1 tracking-[0.2em] uppercase ${
                      item.priority === 'CRITICAL' ? 'bg-red-900 text-white' :
                      item.priority === 'HIGH' ? 'bg-orange-900 text-white' :
                      'bg-neutral-800 text-neutral-400'
                    }`}>
                      PRIORITY: {item.priority}
                    </span>
                  </div>
                  
                  <h2 className="text-base font-bold tracking-[0.2em] text-white truncate uppercase">
                    {item.name}
                  </h2>
                  <p className="text-xs text-neutral-400 mt-2 uppercase">
                    QTY: {item.quantity} {"//"} STATUS:{" "}
                    <span className={item.status === 'Received & Verified' ? 'text-green-400 font-bold' : ''}>
                      {item.status}
                    </span>
                  </p>
                </div>
                
                <div className="mt-6 border-t border-neutral-800 pt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-neutral-500">CARRIER: {item.carrier || "N/A"}</span>
                    {trackingUrl ? (
                      <a href={trackingUrl} target="_blank" rel="noopener noreferrer" className="text-[9px] text-green-500 hover:text-green-400 transition-colors duration-150 flex items-center gap-1 uppercase tracking-widest">
                        [ TRACK PACKAGE ]
                      </a>
                    ) : (
                      <span className="text-[9px] text-neutral-600 uppercase tracking-widest">NO TRACKING</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-neutral-500">EXP: {item.expected_date || "TBD"}</span>
                    <Link href={`/dashboard/events/${resolvedParams.id}/items/${item.id}`} className="text-[9px] text-neutral-400 hover:text-white transition-colors duration-150 uppercase tracking-widest">
                      [ EDIT DETAILS ]
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

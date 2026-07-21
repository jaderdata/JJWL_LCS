import { createClient } from "@/utils/supabase/server";
import { updateItem } from "../actions";
import { SmartTrackingInput } from "@/components/SmartTrackingInput";
import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EditItemPage({
  params,
}: {
  params: Promise<{ id: string; itemId: string }>;
}) {
  const resolvedParams = await params;
  const eventId = resolvedParams.id;
  const itemId = resolvedParams.itemId;
  
  const supabase = await createClient();

  // Fetch Event Details
  const { data: event } = await supabase
    .from("events")
    .select("name, code")
    .eq("id", eventId)
    .single();

  if (!event) {
    return <div className="text-white font-mono p-8 text-sm">EVENT NOT FOUND IN DATABASE.</div>;
  }

  // Fetch Item Details
  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", itemId)
    .single();

  if (!item) {
    return <div className="text-white font-mono p-8 text-sm">ITEM NOT FOUND IN DATABASE.</div>;
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">EDIT ITEM DETAILS</h1>
          <p className="text-xs text-neutral-500 mt-2 uppercase">
            BILL OF MATERIALS // EVENT: {event.name} ({event.code})
          </p>
        </div>
        <Link
          href={`/dashboard/events/${eventId}/items`}
          className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150"
        >
          [ RETURN ]
        </Link>
      </div>

      <form action={updateItem} className="space-y-6 bg-neutral-950 border border-neutral-800 p-8">
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="event_id" value={eventId} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ MATERIAL NAME ]
            </label>
            <input
              type="text"
              name="name"
              required
              defaultValue={item.name}
              className="form-input uppercase"
              placeholder="e.g. GOLD MEDALS"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ CATEGORY ]
            </label>
            <select
              name="category"
              required
              defaultValue={item.category}
              className="form-input uppercase"
            >
              <option value="Medals">MEDALS</option>
              <option value="Trophies">TROPHIES</option>
              <option value="Apparel">APPAREL / SHIRTS</option>
              <option value="Print">PRINTED MATERIALS</option>
              <option value="Credentials">CREDENTIALS</option>
              <option value="Office">OFFICE SUPPLIES</option>
              <option value="Amazon">AMAZON ORDERS</option>
              <option value="Gifts">GIFTS / SWAG</option>
              <option value="Other">OTHER</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ QUANTITY ]
            </label>
            <input
              type="number"
              name="quantity"
              required
              min="1"
              defaultValue={item.quantity}
              className="form-input"
              placeholder="100"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ SUPPLIER VENDOR ]
            </label>
            <input
              type="text"
              name="supplier"
              defaultValue={item.supplier || ""}
              className="form-input uppercase"
              placeholder="e.g. CHAMPIONSHIP MEDALS INC."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ REQUESTER ]
            </label>
            <input
              type="text"
              name="requester"
              defaultValue={item.requester || ""}
              className="form-input uppercase"
              placeholder="e.g. JOHN DOE"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ PRIORITY LEVEL ]
            </label>
            <select
              name="priority"
              required
              defaultValue={item.priority || "NORMAL"}
              className="form-input uppercase"
            >
              <option value="HIGH">HIGH</option>
              <option value="NORMAL">NORMAL</option>
              <option value="LOW">LOW</option>
            </select>
          </div>
        </div>

        <div className="border-t border-neutral-800 pt-6 mt-6">
          <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-4">
            [ LOGISTICS & STATUS ]
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
                [ ORDER NUMBER ]
              </label>
              <input
                type="text"
                name="order_number"
                defaultValue={item.order_number || ""}
                className="form-input uppercase"
                placeholder="e.g. ORD-12345"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
                [ EXPECTED ARRIVAL ]
              </label>
              <input
                type="date"
                name="expected_date"
                defaultValue={item.expected_date || ""}
                className="form-input"
              />
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
                [ ITEM STATUS ]
              </label>
              <select
                name="status"
                required
                defaultValue={item.status}
                className="form-input uppercase"
              >
                <optgroup label="NORMAL FLOW">
                  <option value="Requested">REQUESTED</option>
                  <option value="Ordered">ORDERED</option>
                  <option value="Shipped">SHIPPED</option>
                  <option value="In Transit">IN TRANSIT</option>
                  <option value="Delivered">DELIVERED (AT VENUE)</option>
                  <option value="Received">RECEIVED</option>
                  <option value="Received & Verified">RECEIVED & VERIFIED</option>
                </optgroup>
                <optgroup label="ISSUES & OTHER">
                  <option value="Partially Received">PARTIALLY RECEIVED</option>
                  <option value="Delayed">DELAYED</option>
                  <option value="Missing">MISSING</option>
                  <option value="Damaged">DAMAGED</option>
                  <option value="Wrong Item">WRONG ITEM</option>
                  <option value="Wrong Quantity">WRONG QUANTITY</option>
                  <option value="Returned">RETURNED</option>
                  <option value="Replaced">REPLACED</option>
                  <option value="Canceled">CANCELED</option>
                </optgroup>
              </select>
            </div>

            <SmartTrackingInput 
              initialTracking={item.tracking_number} 
              initialCarrier={item.carrier} 
            />
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-neutral-800">
          <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
            [ MATERIAL DESCRIPTION / NOTES ]
          </label>
          <textarea
            name="description"
            rows={3}
            defaultValue={item.description || ""}
            className="form-input resize-none uppercase"
            placeholder="DETAILS ABOUT THE MATERIAL..."
          />
        </div>

        <SubmitButton 
          requireConfirmation={true}
          pendingText="COMMITTING..."
          className="w-full bg-white text-black font-bold py-4 mt-8 rounded-none hover:bg-neutral-300 transition-colors duration-150 text-sm tracking-[0.2em]"
        >
          UPDATE ITEM DATABASE
        </SubmitButton>
      </form>
    </div>
  );
}

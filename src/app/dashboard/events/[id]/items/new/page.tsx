import { createItem } from "../actions";
import { SmartTrackingInput } from "@/components/SmartTrackingInput";
import { SubmitButton } from "@/components/SubmitButton";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function NewItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  
  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">REGISTER ITEM</h1>
          <p className="text-xs text-neutral-500 mt-2">
            BILL OF MATERIALS // NEW ENTRY
          </p>
        </div>
        <Link
          href={`/dashboard/events/${resolvedParams.id}/items`}
          className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150"
        >
          [ RETURN ]
        </Link>
      </div>

      <form action={createItem} className="space-y-6 bg-neutral-950 border border-neutral-800 p-8">
        <input type="hidden" name="event_id" value={resolvedParams.id} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ MATERIAL NAME ]
            </label>
            <input
              type="text"
              name="name"
              required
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
              defaultValue="NORMAL"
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
            [ LOGISTICS & TRACKING ]
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
                [ ORDER NUMBER ]
              </label>
              <input
                type="text"
                name="order_number"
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
                className="form-input"
              />
            </div>

            <SmartTrackingInput />
            
          </div>
        </div>

        <div className="space-y-2 pt-4">
          <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
            [ MATERIAL DESCRIPTION / NOTES ]
          </label>
          <textarea
            name="description"
            rows={3}
            className="form-input resize-none uppercase"
            placeholder="DETAILS ABOUT THE MATERIAL..."
          />
        </div>

        <SubmitButton 
          requireConfirmation={true}
          pendingText="COMMITTING..."
          className="w-full bg-white text-black font-bold py-4 mt-8 rounded-none hover:bg-neutral-300 transition-colors duration-150 text-sm tracking-[0.2em]"
        >
          COMMIT ITEM TO DATABASE
        </SubmitButton>

      </form>
    </div>
  );
}

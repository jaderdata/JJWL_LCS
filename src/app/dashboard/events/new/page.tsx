import Link from "next/link";
import { createEvent } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";

export const dynamic = "force-dynamic";

export default function NewEventPage() {
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-[0.2em]">INITIALIZE EVENT</h1>
          <p className="text-xs text-neutral-500 mt-2">
            GLOBAL LOGISTICS // NEW DIRECTORY ENTRY
          </p>
        </div>
        <Link
          href="/dashboard/events"
          className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150"
        >
          [ RETURN ]
        </Link>
      </div>

      <form action={createEvent} className="space-y-6 bg-neutral-950 border border-neutral-800 p-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ EVENT NAME ]
            </label>
            <input
              type="text"
              name="name"
              required
              className="form-input uppercase"
              placeholder="e.g. WORLD CHAMPIONSHIP"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ SYSTEM CODE ]
            </label>
            <input
              type="text"
              name="code"
              required
              className="form-input uppercase"
              placeholder="e.g. WC-2026"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ CITY ]
            </label>
            <input
              type="text"
              name="city"
              required
              className="form-input uppercase"
              placeholder="LAS VEGAS"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ STATE / REGION ]
            </label>
            <input
              type="text"
              name="state"
              required
              className="form-input uppercase"
              placeholder="NV"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ LOCATION FACILITY ]
            </label>
            <input
              type="text"
              name="location"
              required
              className="form-input uppercase"
              placeholder="CONVENTION CENTER"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ EVENT START DATE ]
            </label>
            <input
              type="date"
              name="event_date"
              required
              className="form-input"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
              [ LOGISTICS DEADLINE ]
            </label>
            <input
              type="date"
              name="receiving_deadline"
              required
              className="form-input"
            />
          </div>
        </div>

        <div className="space-y-2 pt-4">
          <label className="text-xs font-bold tracking-[0.2em] text-neutral-400 block">
            [ OPERATIONAL OBSERVATIONS ]
          </label>
          <textarea
            name="observations"
            rows={4}
            className="form-input resize-none"
            placeholder="ANY CRITICAL OPERATIONAL DATA..."
          />
        </div>

        <SubmitButton 
          requireConfirmation={true}
          pendingText="COMMITTING..."
          className="w-full bg-white text-black font-bold py-4 mt-8 rounded-none hover:bg-neutral-300 transition-colors duration-150 text-sm tracking-[0.2em]"
        >
          COMMIT NEW EVENT TO DATABASE
        </SubmitButton>

      </form>
    </div>
  );
}

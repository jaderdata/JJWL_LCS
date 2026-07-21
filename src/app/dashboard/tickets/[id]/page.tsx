import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { resolveTicket } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { TicketEvidenceViewer } from "./TicketEvidenceViewer";

export const dynamic = "force-dynamic";

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createClient();

  const { data: ticket } = await supabase
    .from("tickets")
    .select(`
      *,
      events (name, code, location, city),
      items (name, quantity, status, tracking_number),
      resolver:profiles!tickets_resolved_by_fkey (name, role)
    `)
    .eq("id", resolvedParams.id)
    .single();

  if (!ticket) return null;

  // Fetch Attachments
  const { data: attachments } = await supabase
    .from("attachments")
    .select("*")
    .eq("ticket_id", ticket.id);

  // Get public URLs for attachments
  const files = attachments?.map((att) => {
    const { data: urlData } = supabase.storage
      .from("attachments")
      .getPublicUrl(att.bucket_path);
    return urlData.publicUrl;
  }) || [];

  const isClosed = ticket.status === "Closed";

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-neutral-800 pb-4 flex justify-between items-end">
        <div>
          <span className="text-[9px] bg-red-950 text-red-400 border border-red-900 px-2 py-0.5 tracking-[0.2em] font-mono uppercase">
            LOGISTICS INCIDENT AUDIT
          </span>
          <h1 className="text-2xl font-bold tracking-[0.2em] uppercase text-red-500 mt-2">
            INCIDENT: {ticket.type}
          </h1>
          <p className="text-xs text-neutral-500 mt-1 uppercase font-mono">
            TICKET REF: {ticket.id}
          </p>
        </div>
        <Link
          href="/dashboard/tickets"
          className="text-xs font-bold tracking-[0.2em] text-neutral-400 hover:text-white transition-colors duration-150 border border-neutral-800 px-4 py-2"
        >
          [ CANCEL & RETURN ]
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          {/* Incident Details Card */}
          <div className="bg-neutral-950 border border-neutral-800 p-6">
            <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-2">
              [ INCIDENT DETAILS ]
            </h2>
            <div className="space-y-4 font-mono">
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">STATUS</p>
                <p className={`text-sm mt-1 font-bold ${isClosed ? 'text-green-400' : 'text-red-500'}`}>
                  {ticket.status.toUpperCase()}
                </p>
              </div>
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">REPORTED DATE</p>
                <p className="text-sm mt-1 text-white">{new Date(ticket.created_at).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">DESCRIPTION</p>
                <p className="text-sm mt-1 text-white uppercase">{ticket.description}</p>
              </div>
            </div>
          </div>

          {/* Context Data Card */}
          <div className="bg-neutral-950 border border-neutral-800 p-6">
            <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-2">
              [ CONTEXT DATA ]
            </h2>
            <div className="space-y-4 font-mono">
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">AFFECTED EVENT</p>
                <p className="text-sm mt-1 text-white">{ticket.events?.name} [{ticket.events?.code}]</p>
              </div>
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">AFFECTED ITEM</p>
                <p className="text-sm mt-1 text-white">{ticket.items?.name} (QTY: {ticket.items?.quantity})</p>
              </div>
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em]">CURRENT ITEM STATUS</p>
                <p className="text-sm mt-1 text-red-400 font-bold">{ticket.items?.status?.toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Resolution Audit Details (If Closed) */}
          {isClosed && (
            <div className="bg-green-950/20 border border-green-900/60 p-6 space-y-4 font-mono">
              <h2 className="text-sm font-bold tracking-[0.2em] text-green-400 border-b border-green-900/50 pb-2 uppercase">
                [ RESOLUTION AUDIT REPORT ]
              </h2>
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em] uppercase">RESOLVED BY</p>
                <p className="text-sm mt-1 font-bold text-white uppercase">
                  {ticket.resolver?.name ? (
                    <>
                      {ticket.resolver.name}{" "}
                      <span className="text-[10px] text-green-400 border border-green-900 px-1.5 py-0.5 ml-2">
                        {ticket.resolver.role?.toUpperCase()}
                      </span>
                    </>
                  ) : (
                    "SUPERVISOR SYSTEM AUDITOR"
                  )}
                </p>
              </div>
              {ticket.resolved_at && (
                <div>
                  <p className="text-[9px] text-neutral-500 tracking-[0.2em] uppercase">RESOLVED DATE & TIME</p>
                  <p className="text-sm mt-1 text-white">
                    {new Date(ticket.resolved_at).toLocaleString()}
                  </p>
                </div>
              )}
              <div>
                <p className="text-[9px] text-neutral-500 tracking-[0.2em] uppercase">MANDATORY RESOLUTION AUDIT NOTES</p>
                <div className="mt-2 bg-black border border-neutral-800 p-3 text-xs text-neutral-200 uppercase whitespace-pre-wrap">
                  {ticket.resolution_notes || "NO AUDIT NOTES PROVIDED."}
                </div>
              </div>
            </div>
          )}

          {/* Resolution Action Form (If Open) */}
          {!isClosed && (
            <form action={resolveTicket} className="bg-neutral-950 border border-neutral-800 p-6 space-y-4 shadow-xl">
              <input type="hidden" name="ticket_id" value={ticket.id} />
              
              <div className="space-y-2">
                <label className="text-xs font-bold tracking-[0.2em] text-neutral-300 block uppercase">
                  [ MANDATORY AUDIT RESOLUTION EXPLANATION ] <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="resolution_notes"
                  required
                  rows={4}
                  className="w-full bg-black border border-neutral-800 text-white font-mono p-3 text-xs outline-none focus:border-green-500 resize-none uppercase"
                  placeholder="EXPLAIN HOW THIS INCIDENT WAS RESOLVED (E.G. VENDOR REPLACED PRODUCT, CARRIER LOCATED BOX, DAMAGED ITEM CREDITED)..."
                />
                <p className="text-[9px] text-neutral-500 font-mono">
                  REQUIRED FOR SYSTEM LOGISTICS AUDIT LOG & COMPLIANCE.
                </p>
              </div>

              <SubmitButton 
                requireConfirmation={true}
                pendingText="RESOLVING INCIDENT..."
                className="w-full bg-green-900 text-white hover:bg-green-800 font-bold py-4 rounded-none transition-colors duration-150 text-sm tracking-[0.2em] uppercase"
              >
                MARK INCIDENT AS RESOLVED
              </SubmitButton>
            </form>
          )}
        </div>

        {/* Evidence Images */}
        <div>
          <div className="bg-neutral-950 border border-neutral-800 p-6 h-full">
            <h2 className="text-sm font-bold tracking-[0.2em] text-neutral-400 mb-6 border-b border-neutral-800 pb-2">
              [ PHOTOGRAPHIC EVIDENCE ]
            </h2>
            
            <TicketEvidenceViewer files={files} />
          </div>
        </div>
      </div>
    </div>
  );
}

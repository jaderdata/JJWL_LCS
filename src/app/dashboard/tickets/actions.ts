"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function resolveTicket(formData: FormData): Promise<void> {
  const supabase = await createClient();

  const ticket_id = formData.get("ticket_id") as string;
  const resolution_notes = formData.get("resolution_notes") as string;

  if (!ticket_id || !resolution_notes || resolution_notes.trim().length === 0) {
    throw new Error("Resolution explanation is required for audit purposes.");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized user session.");
  }

  const { error } = await supabase
    .from("tickets")
    .update({
      status: "Closed",
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
      resolution_notes: resolution_notes.trim(),
    })
    .eq("id", ticket_id);

  if (error) {
    console.error("Error resolving ticket:", error);
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/tickets");
  revalidatePath(`/dashboard/tickets/${ticket_id}`);
}

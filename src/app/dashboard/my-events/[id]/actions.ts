"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateItemStatus(formData: FormData): Promise<void> {
  const supabase = await createClient();

  const id = formData.get("id") as string;
  const status = formData.get("status") as string;
  const event_id = formData.get("event_id") as string;
  const notes = formData.get("notes") as string | null;

  if (!id || !status || !event_id) return;

  const isReceived = ["Received", "Received & Verified"].includes(status);
  const today = new Date().toISOString().split("T")[0];

  const updateData: Record<string, string | null> = {
    status,
    updated_at: new Date().toISOString(),
  };

  if (isReceived) {
    updateData.received_date = today;
  }

  if (notes) {
    updateData.description = notes;
  }

  const { error } = await supabase
    .from("items")
    .update(updateData)
    .eq("id", id);

  if (error) {
    console.error("Error updating item status:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/dashboard/my-events/${event_id}`);
  revalidatePath(`/dashboard`);
  revalidatePath(`/dashboard/events/${event_id}`);
}

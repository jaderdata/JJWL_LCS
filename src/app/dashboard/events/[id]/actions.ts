"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function assignReceiver(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const event_id = formData.get("event_id") as string;
  const user_id = formData.get("user_id") as string;

  if (!event_id || !user_id) return;

  const { error } = await supabase.from("event_receivers").insert({
    event_id,
    user_id,
  });

  if (error) {
    console.error("Error assigning receiver:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/dashboard/events/${event_id}`);
}

export async function removeReceiver(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const event_id = formData.get("event_id") as string;
  const user_id = formData.get("user_id") as string;

  if (!event_id || !user_id) return;

  const { error } = await supabase
    .from("event_receivers")
    .delete()
    .match({ event_id, user_id });

  if (error) {
    console.error("Error removing receiver:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/dashboard/events/${event_id}`);
}


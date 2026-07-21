"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createEvent(formData: FormData): Promise<void> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name") as string;
  const code = formData.get("code") as string;
  const city = formData.get("city") as string;
  const state = formData.get("state") as string;
  const location = formData.get("location") as string;
  const event_date = formData.get("event_date") as string;
  const receiving_deadline = formData.get("receiving_deadline") as string;
  const observations = formData.get("observations") as string;

  const { error } = await supabase.from("events").insert({
    name,
    code,
    city,
    state,
    location,
    event_date,
    receiving_deadline,
    supervisor_id: user.id,
    observations,
  });

  if (error) {
    console.error("Error creating event:", error);
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/events");
  redirect("/dashboard/events");
}


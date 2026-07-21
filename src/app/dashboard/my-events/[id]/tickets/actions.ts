"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function openTicket(formData: FormData): Promise<void> {
  const supabase = await createClient();

  const event_id = formData.get("event_id") as string;
  const item_id = formData.get("item_id") as string;
  const type = formData.get("type") as string;
  const description = formData.get("description") as string;

  if (!event_id || !item_id || !type || !description) {
    return;
  }

  // 1. Create Ticket
  const { data: ticket, error: ticketError } = await supabase
    .from("tickets")
    .insert({
      event_id,
      item_id,
      type,
      description,
      status: "Open",
    })
    .select("id")
    .single();

  if (ticketError || !ticket) {
    console.error("Ticket Error:", ticketError);
    throw new Error(ticketError?.message || "Failed to create ticket");
  }

  // 2. Handle Multiple Files Upload (up to 5)
  const rawFiles = formData.getAll("files") as File[];
  const singleFile = formData.get("file") as File | null;
  
  const filesToUpload: File[] = [];
  if (rawFiles && rawFiles.length > 0) {
    filesToUpload.push(...rawFiles.filter((f) => f && f.size > 0));
  } else if (singleFile && singleFile.size > 0) {
    filesToUpload.push(singleFile);
  }

  for (const file of filesToUpload.slice(0, 5)) {
    const fileExt = file.name.split(".").pop() || "jpg";
    const fileName = `${ticket.id}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `tickets/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("attachments")
      .upload(filePath, file);

    if (!uploadError) {
      await supabase.from("attachments").insert({
        bucket_path: filePath,
        ticket_id: ticket.id,
        item_id: item_id,
      });
    } else {
      console.error("Upload Error:", uploadError);
    }
  }

  // 3. Update item status automatically based on ticket type
  let newStatus = "Delayed";
  if (type === "Damaged Product") newStatus = "Damaged";
  if (type === "Missing Product" || type === "Lost") newStatus = "Missing";
  if (type === "Wrong Product") newStatus = "Wrong Item";
  if (type === "Wrong Quantity") newStatus = "Wrong Quantity";

  await supabase.from("items").update({ status: newStatus }).eq("id", item_id);

  revalidatePath(`/dashboard/my-events/${event_id}`);
  revalidatePath(`/dashboard/tickets`);
  redirect(`/dashboard/my-events/${event_id}`);
}

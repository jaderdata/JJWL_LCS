"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createItem(formData: FormData) {
  const supabase = await createClient();

  const event_id = formData.get("event_id") as string;
  const name = formData.get("name") as string;
  const category = formData.get("category") as string;
  const description = formData.get("description") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const supplier = formData.get("supplier") as string;
  const requester = formData.get("requester") as string;
  const order_number = formData.get("order_number") as string;
  const tracking_number = formData.get("tracking_number") as string;
  const carrier = formData.get("carrier") as string;
  const expected_date = formData.get("expected_date") as string;
  const priority = formData.get("priority") as string;
  
  // Default status
  const status = tracking_number ? "Shipped" : "Requested";

  const { error } = await supabase.from("items").insert({
    event_id,
    name,
    category,
    description,
    quantity,
    supplier,
    requester,
    order_number,
    tracking_number,
    carrier,
    expected_date: expected_date || null,
    priority,
    status
  });

  if (error) {
    console.error("Error creating item:", error);
    return;
  }

  revalidatePath(`/dashboard/events/${event_id}/items`);
  redirect(`/dashboard/events/${event_id}/items`);
}

export async function updateItem(formData: FormData) {
  const supabase = await createClient();

  const id = formData.get("id") as string;
  const event_id = formData.get("event_id") as string;
  const name = formData.get("name") as string;
  const category = formData.get("category") as string;
  const description = formData.get("description") as string;
  const quantity = parseInt(formData.get("quantity") as string, 10);
  const supplier = formData.get("supplier") as string;
  const requester = formData.get("requester") as string;
  const order_number = formData.get("order_number") as string;
  const tracking_number = formData.get("tracking_number") as string;
  const carrier = formData.get("carrier") as string;
  const expected_date = formData.get("expected_date") as string;
  const priority = formData.get("priority") as string;
  const status = formData.get("status") as string;

  const { error } = await supabase
    .from("items")
    .update({
      name,
      category,
      description,
      quantity,
      supplier,
      requester,
      order_number,
      tracking_number,
      carrier,
      expected_date: expected_date || null,
      priority,
      status
    })
    .eq("id", id);

  if (error) {
    console.error("Error updating item:", error);
    return;
  }

  revalidatePath(`/dashboard/events/${event_id}/items`);
  redirect(`/dashboard/events/${event_id}/items`);
}


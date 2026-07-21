"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// Helper: verify the current user is a supervisor
async function requireSupervisor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "supervisor") throw new Error("Access denied");

  return { supabase, user };
}

// ── Invite a new user ──────────────────────────────────────
interface InviteResult {
  success?: boolean;
  token?: string;
  error?: string;
}

export async function inviteUser(
  prevState: InviteResult | null,
  formData: FormData
): Promise<InviteResult> {
  try {
    const { supabase, user } = await requireSupervisor();
    
    const email = (formData.get("email") as string)?.trim().toLowerCase();
    const role = formData.get("role") as string;

    if (!email) {
      return { error: "Email is required" };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { error: "Invalid email format" };
    }

    if (!role || !["supervisor", "receiver"].includes(role)) {
      return { error: "Invalid role" };
    }

    // Check for existing pending invite
    const { data: existing } = await supabase
      .from("invited_users")
      .select("id, status")
      .eq("email", email)
      .eq("status", "pending")
      .single();

    if (existing) {
      return { error: "A pending invite already exists for this email" };
    }

    // Create invite
    const { data: invite, error } = await supabase
      .from("invited_users")
      .insert({
        email,
        role,
        invited_by: user.id,
      })
      .select("token")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { error: "A pending invite already exists for this email" };
      }
      return { error: error.message };
    }

    revalidatePath("/dashboard/users");
    return { success: true, token: invite.token };
  } catch (err) {
    return { error: (err as Error).message };
  }
}

// ── Update user role ───────────────────────────────────────
interface UpdateRoleResult {
  success?: boolean;
  error?: string;
}

export async function updateUserRole(
  userId: string,
  newRole: string
): Promise<UpdateRoleResult> {
  try {
    const { supabase } = await requireSupervisor();

    if (!["supervisor", "receiver"].includes(newRole)) {
      return { error: "Invalid role" };
    }

    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId);

    if (error) {
      // The trigger will raise an exception if trying to demote last supervisor
      if (error.message.includes("Cannot demote the last supervisor")) {
        return { error: "Cannot demote the last supervisor" };
      }
      return { error: error.message };
    }

    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (err) {
    return { error: (err as Error).message };
  }
}

// ── Revoke invite ──────────────────────────────────────────
export async function revokeInvite(inviteId: string): Promise<{ success?: boolean; error?: string }> {
  try {
    const { supabase } = await requireSupervisor();

    const { error } = await supabase
      .from("invited_users")
      .delete()
      .eq("id", inviteId)
      .eq("status", "pending");

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (err) {
    return { error: (err as Error).message };
  }
}

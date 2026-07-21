"use server";

import { createClient } from "@/utils/supabase/server";

interface ValidateTokenResult {
  valid: boolean;
  email?: string;
  role?: string;
  error?: string;
}

export async function validateToken(token: string): Promise<ValidateTokenResult> {
  if (!token) {
    return { valid: false, error: "No invite token provided" };
  }

  const supabase = await createClient();

  const { data: invite, error } = await supabase
    .from("invited_users")
    .select("email, role, status, expires_at")
    .eq("token", token)
    .single();

  if (error || !invite) {
    return { valid: false, error: "Invalid invite link" };
  }

  if (invite.status === "registered") {
    return { valid: false, error: "This invite has already been used" };
  }

  if (invite.status === "expired") {
    return { valid: false, error: "This invite has expired" };
  }

  const now = new Date();
  const expiresAt = new Date(invite.expires_at);
  if (expiresAt <= now) {
    // Update status to expired
    await supabase
      .from("invited_users")
      .update({ status: "expired" })
      .eq("token", token);
    return { valid: false, error: "This invite has expired" };
  }

  return {
    valid: true,
    email: invite.email,
    role: invite.role,
  };
}

interface RegisterResult {
  success?: boolean;
  error?: string;
}

export async function registerUser(
  prevState: RegisterResult | null,
  formData: FormData
): Promise<RegisterResult> {
  const token = formData.get("token") as string;
  const name = formData.get("name") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  // Validate inputs
  if (!token || !name || !password || !confirmPassword) {
    return { error: "All fields are required" };
  }

  if (name.trim().length < 2) {
    return { error: "Name must be at least 2 characters" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match" };
  }

  // Validate token
  const tokenResult = await validateToken(token);
  if (!tokenResult.valid) {
    return { error: tokenResult.error };
  }

  // Create user via Supabase Auth
  const supabase = await createClient();

  const { error: signUpError } = await supabase.auth.signUp({
    email: tokenResult.email!,
    password,
    options: {
      data: {
        name: name.trim(),
      },
    },
  });

  if (signUpError) {
    return { error: signUpError.message };
  }

  // Sign out immediately (the trigger already created the profile)
  // We don't want the user to be logged in after registration
  await supabase.auth.signOut();

  return { success: true };
}

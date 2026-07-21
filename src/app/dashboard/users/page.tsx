import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { UsersClient } from "./UsersClient";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  // Verify supervisor access
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "supervisor") {
    redirect("/dashboard");
  }

  // Fetch all profiles with emails using the database function
  const { data: profilesWithEmail } = await supabase.rpc("get_profiles_with_email");

  // Fetch pending and expired invites
  const { data: invites } = await supabase
    .from("invited_users")
    .select("id, email, role, token, status, expires_at, created_at")
    .in("status", ["pending", "expired"])
    .order("created_at", { ascending: false });

  // Get the origin for link generation
  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = headersList.get("x-forwarded-proto") || "http";
  const origin = `${protocol}://${host}`;

  // Count supervisors
  const supervisorCount =
    profilesWithEmail?.filter((p: { role: string }) => p.role === "supervisor").length ?? 0;

  // Build active users list
  const activeUsers = (profilesWithEmail ?? []).map((p: { id: string; name: string; email: string; role: string }) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    role: p.role,
  }));

  return (
    <UsersClient
      activeUsers={activeUsers}
      pendingInvites={invites ?? []}
      supervisorCount={supervisorCount}
      origin={origin}
    />
  );
}

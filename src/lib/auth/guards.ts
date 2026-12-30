import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole, AuthenticatedSession, UserProfile } from "./types";

/**
 * Fetches the authenticated user, profile, and server-verified roles from user_roles.
 * Never trusts client-supplied role metadata or JWT custom claims directly.
 */
export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const [{ data: profileData }, { data: rolesData }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
  ]);

  const roles: AppRole[] = (rolesData ?? [])
    .map((r) => r.role as AppRole)
    .filter((r): r is AppRole =>
      r === "customer" || r === "vendor" || r === "admin"
    );

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profileData as UserProfile | null) ?? null,
    roles,
  };
}

export async function requireUser(nextPath?: string): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    const query = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${query}`);
  }
  return session;
}

export async function requireRole(
  role: AppRole,
  nextPath?: string
): Promise<AuthenticatedSession> {
  const session = await requireUser(nextPath);
  if (!session.roles.includes(role)) {
    redirect(`/dashboard?error=unauthorized&required=${role}`);
  }
  return session;
}

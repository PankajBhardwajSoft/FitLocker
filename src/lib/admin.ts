import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";

/** Is this signed-in user an admin? Read from profiles on the server (RLS lets a user read their own row). */
async function adminCheck() {
  const { supabase, user } = await getUser();
  if (!user) return { supabase, user: null, isAdmin: false };
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return { supabase, user, isAdmin: data?.role === "admin" };
}

/** For admin pages: logged-out visitors go to /login, everyone who is not an admin gets a 404. */
export async function requireAdmin(next: string) {
  const r = await adminCheck();
  if (!r.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!r.isAdmin) notFound();
  return { supabase: r.supabase, user: r.user };
}

/** For admin server actions: returns null unless the caller is an admin. */
export async function adminOrNull() {
  const r = await adminCheck();
  return r.isAdmin && r.user ? { supabase: r.supabase, user: r.user } : null;
}

export { adminCheck };

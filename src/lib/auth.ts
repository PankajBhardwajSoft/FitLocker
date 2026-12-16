import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user (checked with Supabase on the server), or null. */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

/** Same as getUser, but sends visitors who are not signed in to /login. */
export async function requireUser(next: string) {
  const { supabase, user } = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { supabase, user };
}

/** Only allow redirects back to a page on this site ("/cart", not "//evil.com"). */
export function safeNext(next: unknown, fallback = "/shop") {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Server-side Supabase client. Uses the public (publishable) key; row-level security
// in the database decides what each visitor may read or write.
export async function createClient() {
  // The Supabase client reads the clock as soon as it starts (session expiry), which
  // Cache Components forbids while prerendering a page or prefetch shell. Wait for
  // the real request first.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          try {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component, where cookies are read-only. Safe to ignore.
          }
        },
      },
    },
  );
}

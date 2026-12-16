"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";

export type AuthState = { error?: string; email?: string; fullName?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function logIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email) || !password) return { error: "Enter your email and password.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "That email and password don't match an account.", email };

  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const fullName = String(form.get("full_name") ?? "").trim().slice(0, 80);
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!fullName) return { error: "Enter your name.", email, fullName };
  if (!EMAIL.test(email)) return { error: "Enter a valid email address.", email, fullName };
  if (password.length < 8) return { error: "Use a password of at least 8 characters.", email, fullName };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) {
    const taken = /already/i.test(error.message);
    return { error: taken ? "An account with this email already exists. Log in instead." : error.message, email, fullName };
  }
  if (!data.session) return { error: "Account created. Please log in.", email, fullName };

  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

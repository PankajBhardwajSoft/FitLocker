"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, signUp, type AuthState } from "@/app/login/actions";

const field =
  "mt-1 w-full border-b-2 border-graphite/20 bg-transparent py-2 outline-none focus:border-signal";

export default function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? logIn : signUp, {});
  const other = mode === "login" ? "/signup" : "/login";

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="next" value={next} />
      {mode === "signup" && (
        <label className="block text-sm font-medium">
          Full name
          <input name="full_name" required autoComplete="name" defaultValue={state.fullName} className={field} />
        </label>
      )}
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 8 : undefined}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className={field}
        />
      </label>

      {state.error && (
        <p role="alert" className="border-l-4 border-signal bg-signal/10 p-3 text-sm">
          {state.error}
        </p>
      )}

      <button
        disabled={pending}
        className="w-full bg-graphite py-4 text-sm font-semibold uppercase tracking-widest text-chalk hover:bg-iron disabled:opacity-50"
      >
        {pending ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
      </button>

      <p className="text-sm text-graphite/60">
        {mode === "login" ? "New to FitLocker? " : "Already have an account? "}
        <Link href={`${other}?next=${encodeURIComponent(next)}`} className="font-semibold text-graphite underline">
          {mode === "login" ? "Create an account" : "Log in"}
        </Link>
      </p>
    </form>
  );
}

import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Create account — FitLocker" };

export default async function Page({ searchParams }: PageProps<"/signup">) {
  const next = safeNext((await searchParams).next);
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-signal">Account</p>
      <h1 className="mt-2 mb-10 font-display text-6xl font-black uppercase leading-[0.9]">Create account</h1>
      <AuthForm mode="signup" next={next} />
    </div>
  );
}

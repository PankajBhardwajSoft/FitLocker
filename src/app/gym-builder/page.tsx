import type { Metadata } from "next";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import GymBuilderForm from "./GymBuilderForm";

export const metadata: Metadata = { title: "AI home gym builder — FitLocker" };

export default async function GymBuilderPage() {
  const { user } = await getUser();
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-signal">AI home gym builder</p>
      <h1 className="font-display text-6xl font-black uppercase leading-[0.9] lg:text-7xl">Build my gym</h1>
      <p className="mt-4 max-w-2xl text-graphite/70">Tell us your budget, space and goal. AI picks a set of FitLocker products, and we check every price and the total.</p>
      <div className="mt-10">
        {user ? (
          <GymBuilderForm />
        ) : (
          <p>
            <Link href="/login?next=/gym-builder" className="font-semibold underline">Log in</Link> to use the gym builder.
          </p>
        )}
      </div>
    </div>
  );
}

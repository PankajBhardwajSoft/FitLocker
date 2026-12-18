"use client";

import { useActionState, useRef, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/checkout/actions";

const field = "mt-1 w-full border-b-2 border-graphite/20 bg-transparent py-2 outline-none focus:border-signal";

export default function CheckoutForm({ totalLabel, defaultName }: { totalLabel: string; defaultName: string }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const v = state.values;
  const cityRef = useRef<HTMLInputElement>(null);
  const pinRef = useRef<HTMLInputElement>(null);
  const [locating, setLocating] = useState(false);
  const [locMsg, setLocMsg] = useState("");

  // "Use my location": the browser asks for permission, then BigDataCloud's free client-side API
  // turns the coordinates into a city and PIN code. Called from the browser only, as its fair-use
  // policy requires; nothing is sent to our server until the shopper places the order.
  function fillFromLocation() {
    if (!("geolocation" in navigator)) {
      setLocMsg("Your browser can't share a location. Please type your city and PIN code.");
      return;
    }
    setLocating(true);
    setLocMsg("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=en`;
          const res = await fetch(url);
          if (!res.ok) throw new Error();
          const d = (await res.json()) as { countryCode?: string; city?: string; locality?: string; postcode?: string };
          if (d.countryCode && d.countryCode !== "IN") {
            setLocMsg("You seem to be outside India. We only deliver in India, so please type your address.");
            return;
          }
          const city = String(d.city || d.locality || "").trim().slice(0, 60);
          const pin = String(d.postcode ?? "").trim();
          if (city && cityRef.current) cityRef.current.value = city;
          if (/^[1-9][0-9]{5}$/.test(pin) && pinRef.current) pinRef.current.value = pin;
          setLocMsg(
            city && /^[1-9][0-9]{5}$/.test(pin)
              ? "Filled from your location. Please check them, they can be a little off."
              : city
                ? "City filled from your location. Please type your PIN code."
                : "Couldn't work out your city. Please type it.",
          );
        } catch {
          setLocMsg("Couldn't look up your location right now. Please type your city and PIN code.");
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        setLocMsg(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was blocked. Allow it in the browser, or type your city and PIN code."
            : "Couldn't get your location. Please type your city and PIN code.",
        );
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  return (
    <form action={action} className="space-y-6">
      <label className="block text-sm font-medium">
        Full name
        <input name="ship_name" required autoComplete="name" defaultValue={v?.ship_name ?? defaultName} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Address
        <textarea name="ship_address" required rows={2} autoComplete="street-address" defaultValue={v?.ship_address} className={field} />
      </label>
      <div>
        <button
          type="button"
          onClick={fillFromLocation}
          disabled={locating}
          className="border-2 border-graphite/20 px-4 py-2 text-xs font-semibold uppercase tracking-widest hover:border-graphite disabled:opacity-50"
        >
          {locating ? "Finding you…" : "Use my location"}
        </button>
        <p aria-live="polite" className="mt-2 text-sm text-graphite/70">{locMsg}</p>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <label className="block text-sm font-medium">
          City
          <input ref={cityRef} name="city" required autoComplete="address-level2" defaultValue={v?.city} className={field} />
        </label>
        <label className="block text-sm font-medium">
          PIN code
          <input ref={pinRef} name="pincode" required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" defaultValue={v?.pincode} className={field} />
        </label>
      </div>

      <div className="border border-dashed border-graphite/25 bg-white/50 p-4 text-sm">
        <p className="font-semibold">Payment (demo)</p>
        <p className="mt-1 text-graphite/60">This is a fake payment. No card details are asked for and no money is taken.</p>
      </div>

      {state.error && (
        <p role="alert" className="border-l-4 border-signal bg-signal/10 p-3 text-sm">{state.error}</p>
      )}

      <button
        disabled={pending}
        className="w-full bg-signal py-4 text-sm font-semibold uppercase tracking-widest text-white hover:brightness-95 disabled:opacity-50"
      >
        {pending ? "Processing…" : `Pay ${totalLabel} (demo)`}
      </button>
    </form>
  );
}

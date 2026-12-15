"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import CssDumbbell from "./CssDumbbell";

// three.js is only downloaded on large screens with motion allowed and WebGL available.
const Dumbbell3D = dynamic(() => import("./Dumbbell3D"), { ssr: false, loading: () => <CssDumbbell /> });

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroVisual() {
  const [use3D, setUse3D] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const update = () => setUse3D(mq.matches && canUseWebGL());
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div className="relative h-72 w-full lg:h-[34rem]">
      {use3D ? <Dumbbell3D /> : <div className="flex h-full items-center"><CssDumbbell /></div>}
    </div>
  );
}

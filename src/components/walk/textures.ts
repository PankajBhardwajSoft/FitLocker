"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";

// Text drawn on a canvas in the site's display font (waits for the font so it never draws in a fallback).
export function useTextTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, font: string) => void) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let alive = true;
    let made: THREE.CanvasTexture | null = null;
    document.fonts.ready.then(() => {
      if (!alive) return;
      const probe = document.createElement("span");
      probe.className = "font-display";
      document.body.appendChild(probe);
      const font = getComputedStyle(probe).fontFamily;
      probe.remove();
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      draw(ctx, font);
      made = new THREE.CanvasTexture(c);
      made.colorSpace = THREE.SRGBColorSpace;
      made.anisotropy = 4;
      setTex(made);
    });
    return () => {
      alive = false;
      made?.dispose();
    };
    // draw is static per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);
  return tex;
}


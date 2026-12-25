"use client";

import { useLayoutEffect } from "react";
import dynamic from "next/dynamic";
import { initDisplay } from "@/lib/display";
import { useDisplay } from "@/store/display";

const Snow = dynamic(() => import("./Snow"), { ssr: false });

/** Applies the saved theme and season, and loads the snow only when it is wanted. */
export default function DisplayHost() {
  useLayoutEffect(() => {
    initDisplay();
  }, []);
  const snowing = useDisplay((s) => s.ready && s.festive && s.snow);
  return snowing ? <Snow /> : null;
}

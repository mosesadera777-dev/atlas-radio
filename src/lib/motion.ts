"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);
gsap.defaults({ ease: "power3.out", duration: 0.5 });

export { gsap, ScrollTrigger, useGSAP };

/** Media query for gsap.matchMedia(): animations inside it never run for people who asked for less motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export const motionAllowed = () => typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;

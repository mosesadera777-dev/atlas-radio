"use client";

import { useEffect, useRef } from "react";
import { sampleLevels } from "@/lib/audio-levels";
import { usePlayer } from "@/store/player";
import { useDisplay } from "@/store/display";

/**
 * A magic eye: the glowing tube old receivers used to show how well a station
 * was tuned in. The dark wedge closes as the sound gets louder.
 */
export default function TuningEye({ size = 40 }: { size?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const status = usePlayer((s) => s.status);
  const still = useDisplay((s) => s.reducedMotion);
  const playing = status === "playing";

  useEffect(() => {
    const eye = ref.current;
    if (!eye) return;
    const paint = (gap: number) => eye.style.setProperty("--gap", `${gap.toFixed(1)}deg`);
    if (!playing || still) {
      paint(playing ? 40 : 130);
      return;
    }
    let frame = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (eye.offsetParent === null) return; // hidden on small screens
      paint(118 - Math.min(1, sampleLevels(now).level * 2.1) * 112);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [playing, still]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`eye ${status === "idle" || status === "paused" || status === "error" ? "eye-off" : ""}`}
      style={{ width: size, height: size }}
    />
  );
}

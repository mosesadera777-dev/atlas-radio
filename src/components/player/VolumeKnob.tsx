"use client";

import { useEffect, useRef } from "react";
import { setVolume } from "@/lib/audio-engine";
import { usePlayer } from "@/store/player";

const SWEEP = 270; // degrees from silent to full
const TICKS = Array.from({ length: 11 }, (_, i) => -SWEEP / 2 + (SWEEP / 10) * i);
const DRAG_PX = 170; // distance for the full range

/** Rotary volume control. Drag, scroll, or use the arrow keys. */
export default function VolumeKnob() {
  const volume = usePlayer((s) => s.volume);
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; from: number } | null>(null);

  // React attaches wheel listeners as passive, so the page would scroll too.
  useEffect(() => {
    const el = knob.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setVolume(usePlayer.getState().volume - Math.sign(e.deltaY) * 0.04);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function onKeyDown(e: React.KeyboardEvent) {
    const step: Record<string, number> = {
      ArrowUp: volume + 0.05,
      ArrowRight: volume + 0.05,
      ArrowDown: volume - 0.05,
      ArrowLeft: volume - 0.05,
      PageUp: volume + 0.2,
      PageDown: volume - 0.2,
      Home: 0,
      End: 1,
    };
    if (step[e.key] === undefined) return;
    e.preventDefault();
    setVolume(step[e.key]);
  }

  const angle = -SWEEP / 2 + volume * SWEEP;
  const percent = Math.round(volume * 100);

  return (
    <div
      ref={knob}
      role="slider"
      tabIndex={0}
      aria-label="Volume"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}%`}
      title={`Volume ${percent}%`}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, from: volume };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d) setVolume(d.from + (e.clientX - d.x - (e.clientY - d.y)) / DRAG_PX);
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      className="relative size-14 shrink-0 cursor-grab touch-none select-none rounded-full active:cursor-grabbing"
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0" aria-hidden="true">
        {TICKS.map((deg) => (
          <line
            key={deg}
            x1="28"
            y1="1.5"
            x2="28"
            y2="5"
            strokeWidth="1.5"
            transform={`rotate(${deg} 28 28)`}
            className={deg <= angle + 0.5 && volume > 0 ? "stroke-needle" : "stroke-line-strong"}
          />
        ))}
      </svg>
      <div className="knob absolute inset-[9px] rounded-full" style={{ transform: `rotate(${angle}deg)` }}>
        <span className="absolute left-1/2 top-[3px] h-[9px] w-[2.5px] -translate-x-1/2 rounded-full bg-needle" />
      </div>
    </div>
  );
}

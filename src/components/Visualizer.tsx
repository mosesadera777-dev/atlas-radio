"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "@/store/player";
import { getFrequencyData, visualizerSupported } from "@/lib/visualizer";

const W = 112;
const H = 28;
const BARS = 20;

type Mode = "idle" | "real" | "fallback";

export default function Visualizer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.scale(dpr, dpr);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supported = visualizerSupported();
    const levels = new Array<number>(BARS).fill(0.08);

    let lastSignal = performance.now();
    let wasPlaying = false;
    let mode: Mode = "idle";
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);

      // Skip all work while the canvas is hidden (small screens).
      if (canvas.offsetParent === null) return;

      const playing = usePlayer.getState().status === "playing";
      if (playing && !wasPlaying) lastSignal = now;
      wasPlaying = playing;

      const target = new Array<number>(BARS).fill(0.08);
      let nextMode: Mode = "idle";

      if (playing) {
        const freq = supported ? getFrequencyData() : null;
        let hasSignal = false;

        if (freq) {
          const usable = Math.floor(freq.length * 0.6);
          for (let i = 0; i < BARS; i++) {
            const from = Math.floor((i * usable) / BARS);
            const to = Math.max(from + 1, Math.floor(((i + 1) * usable) / BARS));
            let sum = 0;
            for (let j = from; j < to; j++) sum += freq[j];
            const v = sum / (to - from) / 255;
            if (v > 0) hasSignal = true;
            target[i] = Math.max(0.08, Math.min(1, v * 1.25));
          }
        }

        if (hasSignal) {
          lastSignal = now;
          nextMode = "real";
        } else if (!supported || !freq || now - lastSignal > 4000) {
          // No usable audio data: show a gentle animated wave instead.
          nextMode = "fallback";
          for (let i = 0; i < BARS; i++) {
            target[i] = reduceMotion
              ? 0.4
              : 0.3 +
                0.2 * Math.sin(now / 320 + i * 0.55) +
                0.1 * Math.sin(now / 170 + i * 1.3);
          }
        } else {
          nextMode = "real"; // brief quiet moment: keep waiting for signal
        }
      }

      if (nextMode !== mode) {
        mode = nextMode;
        console.info("[visualizer] mode:", mode);
      }

      g.clearRect(0, 0, W, H);
      const gap = 2;
      const bw = (W - gap * (BARS - 1)) / BARS;
      g.fillStyle =
        mode === "real"
          ? "#6366f1"
          : mode === "fallback"
            ? "rgba(99,102,241,0.55)"
            : "rgba(99,102,241,0.3)";

      for (let i = 0; i < BARS; i++) {
        levels[i] += (target[i] - levels[i]) * 0.35;
        const h = Math.max(2, levels[i] * H);
        const x = i * (bw + gap);
        g.beginPath();
        if (typeof g.roundRect === "function") g.roundRect(x, H - h, bw, h, 1.5);
        else g.rect(x, H - h, bw, h);
        g.fill();
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{ width: W, height: H }}
      aria-hidden="true"
      className="hidden shrink-0 md:block"
    />
  );
}

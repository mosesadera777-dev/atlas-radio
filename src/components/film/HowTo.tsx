"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import TeleportButton from "@/components/TeleportButton";
import { FILM, STEPS } from "@/content/how-to";
import { holdPlayback } from "@/lib/audio-engine";
import { markKnown } from "@/lib/guest";
import { usePlayer } from "@/store/player";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
/** The opening belongs to the first step, the ending to the last. */
const from = (i: number) => (i === 0 ? 0 : STEPS[i].at);
const until = (i: number) => (i === STEPS.length - 1 ? FILM.seconds : STEPS[i + 1].at);

/** A place in the film named in the address: #save for a step, ?t=17 for a second. */
function placeInAddress(): number | null {
  const step = STEPS.find((s) => `#${s.id}` === window.location.hash);
  if (step) return step.at;
  const second = Number(new URLSearchParams(window.location.search).get("t") ?? NaN);
  return second > 0 && second < FILM.seconds ? second : null;
}

/** The film and, beside it, the same six steps to read. Each one leads to its place in the film and in the app. */
export default function HowTo({ texts }: { texts: Record<string, ReactNode> }) {
  const video = useRef<HTMLVideoElement>(null);
  const wanted = useRef(false); // whether the film should run when it is in view
  const target = useRef<number | null>(null); // a place to jump to as soon as the film is there
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [waiting, setWaiting] = useState(false); // the film has not run yet and needs a press to start
  const [voice, setVoice] = useState(false);
  const step = Math.max(0, STEPS.findLastIndex((s) => time >= s.at));

  function seek(seconds: number) {
    const film = video.current;
    if (!film) return;
    if (film.readyState > 0) film.currentTime = seconds;
    else target.current = seconds;
    setTime(seconds);
  }
  /** Phones that save power refuse to start a film by themselves. */
  function start() {
    video.current?.play().catch((e: Error) => {
      if (e.name === "NotAllowedError") setWaiting(true);
    });
  }
  function play() {
    wanted.current = true;
    start();
  }
  function toggle() {
    if (!running) return play();
    wanted.current = false;
    video.current?.pause();
  }
  function toggleVoice() {
    const film = video.current!;
    film.muted = voice;
    if (voice) return;
    seek(film.ended ? 0 : from(step)); // so that it does not begin in the middle of a sentence
    play();
  }
  function show(i: number) {
    seek(STEPS[i].at);
    play();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { top, bottom } = video.current!.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) video.current!.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }

  useEffect(() => {
    const film = video.current!;
    film.muted = true; // React does not write the attribute, and phones start only muted films by themselves
    markKnown();
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    wanted.current = !saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches;

    const goTo = () => {
      const place = placeInAddress();
      if (place !== null) seek(place);
    };
    goTo();
    window.addEventListener("hashchange", goTo);
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) film.pause();
        else if (!wanted.current) setWaiting(film.played.length === 0);
        else if (!film.ended) start();
      },
      { threshold: 0.4 }
    );
    sight.observe(film);
    return () => {
      window.removeEventListener("hashchange", goTo);
      sight.disconnect();
    };
  }, []);

  // The radio waits while the voice speaks. Whoever starts a station meanwhile wants to hear that one, so the voice stops.
  useEffect(() => {
    if (!running || !voice) return;
    const release = holdPlayback();
    const unsubscribe = usePlayer.subscribe((radio) => {
      if (radio.status === "loading") video.current!.muted = true;
    });
    return () => {
      unsubscribe();
      release();
    };
  }, [running, voice]);

  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[26rem_minmax(0,1fr)] xl:grid-cols-[28rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative overflow-hidden rounded-lg border border-line bg-sunken">
          <video
            ref={video}
            src={FILM.file}
            poster={FILM.poster}
            width={FILM.width}
            height={FILM.height}
            preload="none"
            muted
            playsInline
            aria-label="Film: a person in an armchair uses Atlas Radio on a phone. The six steps are described beside it."
            className="block h-auto w-full"
            onClick={toggle}
            onPlay={() => {
              setRunning(true);
              setWaiting(false);
            }}
            onPause={() => setRunning(false)}
            onEnded={() => (wanted.current = false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onVolumeChange={(e) => setVoice(!e.currentTarget.muted)}
            onLoadedMetadata={(e) => {
              if (target.current !== null) e.currentTarget.currentTime = target.current;
              target.current = null;
            }}
          >
            <track kind="captions" src={FILM.captions} srcLang="en" label="English" />
          </video>
          {waiting && (
            <button type="button" onClick={play} aria-label="Play the film" className="group absolute inset-0 grid place-items-center">
              <span className="grid size-20 place-items-center rounded-full bg-needle text-on-needle shadow-xl transition-transform group-hover:scale-105">
                <Play className="ml-1 size-8" fill="currentColor" aria-hidden="true" />
              </span>
            </button>
          )}
          {/* On the line of the film's own titles, which leave this corner free. */}
          <div className="dark absolute right-[5.9%] top-[6.74%] -translate-y-1/2">
            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voice}
              className="key relative min-h-8 gap-1.5 px-2.5 text-sm before:absolute before:-inset-2"
            >
              {voice ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
              <span className="max-[375px]:sr-only">Voice</span>
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button type="button" onClick={toggle} aria-label={running ? "Pause the film" : "Play the film"} className="key key-square shrink-0">
            {running ? (
              <Pause className="size-4" fill="currentColor" aria-hidden="true" />
            ) : (
              <Play className="size-4" fill="currentColor" aria-hidden="true" />
            )}
          </button>
          <div className="flex min-w-0 flex-1 gap-1">
            {STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => show(i)}
                aria-label={`Show step ${i + 1} in the film: ${s.title}`}
                title={s.title}
                className="group flex h-10 items-center"
                style={{ flexGrow: until(i) - from(i) }}
              >
                <span className="h-1 w-full overflow-hidden rounded-full bg-line-strong transition-[height] group-hover:h-2">
                  <span
                    className="block h-full origin-left bg-needle transition-transform duration-300 ease-linear"
                    style={{ transform: `scaleX(${Math.min(1, Math.max(0, (time - from(i)) / (until(i) - from(i))))})` }}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <ol className="border-t border-line">
        {STEPS.map((s, i) => (
          <li
            key={s.id}
            id={s.id}
            aria-current={step === i && time > 0 ? "step" : undefined}
            className="group relative grid grid-cols-[2.25rem_minmax(0,1fr)] border-b border-line py-7 sm:grid-cols-[3rem_minmax(0,1fr)]"
          >
            <span className="display text-2xl text-muted group-aria-[current=step]:text-needle-ink" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h2 className="display text-2xl">{s.title}</h2>
              <p className="mt-2.5 max-w-[60ch] leading-relaxed text-muted">{texts[s.id]}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {s.id === "teleport" && <TeleportButton large />}
                {s.links?.map((l) => (
                  <Link key={l.href} href={l.href} className="key">
                    {l.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ))}
                <button type="button" onClick={() => show(i)} className="key" aria-label={`Show step ${i + 1} in the film`}>
                  <Play className="size-3.5" fill="currentColor" aria-hidden="true" />
                  <span className="readout">{clock(s.at)}</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

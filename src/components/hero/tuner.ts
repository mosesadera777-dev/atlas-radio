import { xToLongitude, type DialFace } from "@/lib/dial";
import { getCountry } from "@/lib/countries";
import { gsap, motionAllowed } from "@/lib/motion";

/** What the needle points at. Longitude is where it stands, latitude glides from city to city. */
export interface View {
  lon: number;
  lat: number;
}

interface Options {
  face: DialFace;
  start: string;
  strip: HTMLElement;
  /** Called for every change of position, up to once per frame. */
  onView: (view: View) => void;
  /** Called when another city comes closest to the needle. */
  onCity: (code: string) => void;
  /** Called when the needle has come to rest. `byHand` is false if the player or the page turned the dial. */
  onRest: (code: string, byHand: boolean) => void;
}

/**
 * Turns the dial. Position lives here and not in React state, because it
 * changes on every frame of a turn.
 */
export function createTuner({ face, start, strip, onView, onCity, onRest }: Options) {
  const around = face.scale[360];
  const cities = face.cities.map((c) => ({ ...c, lat: getCountry(c.code)?.lat ?? 0 }));
  const byCode = new Map(cities.map((c) => [c.code, c]));
  const links = new Map([...strip.querySelectorAll<HTMLAnchorElement>("a[data-city]")].map((a) => [a.dataset.city!, a]));
  const sections = [...strip.querySelectorAll<HTMLElement>("[data-middle]")].map((element) => ({
    element,
    middle: Number(element.dataset.middle),
    turns: NaN,
  }));

  let tuned = byCode.get(start) ?? cities[0];
  const at = { x: tuned.x, lat: tuned.lat };
  let center = 0; // from the needle to the middle of the visible strip
  let tween: gsap.core.Tween | null = null;

  /** Signed way from the needle to a point on the dial, the short way round. */
  const way = (x: number) => ((((x - at.x + around / 2) % around) + around) % around) - around / 2;

  function mark(city: (typeof cities)[number]) {
    const before = links.get(tuned.code);
    before?.removeAttribute("data-tuned");
    if (before) before.tabIndex = -1;
    tuned = city;
    const link = links.get(city.code);
    link?.setAttribute("data-tuned", "");
    if (link) link.tabIndex = 0;
  }

  function paint() {
    strip.style.transform = `translate3d(${-at.x}px,0,0)`;
    // The strip has no ends: sections that leave on one side come back on the other.
    for (const section of sections) {
      const turns = Math.round((at.x + center - section.middle) / around);
      if (turns === section.turns) continue;
      section.turns = turns;
      section.element.style.transform = turns ? `translateX(${turns * around}px)` : "";
    }
    onView({ lon: xToLongitude(face.scale, at.x), lat: at.lat });
  }

  function nearest() {
    let best = tuned;
    let least = Math.abs(way(tuned.x)) - 1; // stay with the current city when it is a tie
    for (const city of cities) {
      const distance = Math.abs(way(city.x));
      if (distance < least) {
        least = distance;
        best = city;
      }
    }
    return best;
  }

  /** While the dial moves, the city closest to the needle is the tuned one. */
  function follow() {
    const city = nearest();
    if (city === tuned) return;
    mark(city);
    onCity(city.code);
  }

  function turnTo(code: string, { byHand = false, slow = false } = {}) {
    const city = byCode.get(code);
    if (!city) return;
    tween?.kill();
    const distance = way(city.x);
    const arrive = () => {
      tween = null;
      if (city !== tuned) {
        mark(city);
        onCity(city.code);
      }
      onRest(city.code, byHand);
    };
    if (!motionAllowed() || document.hidden || Math.abs(distance) < 0.5) {
      at.x += distance;
      at.lat = city.lat;
      paint();
      arrive();
      return;
    }
    const near = Math.abs(distance) < 200;
    tween = gsap.to(at, {
      x: at.x + distance,
      lat: city.lat,
      duration: slow ? 2.2 : near ? 0.45 : Math.min(1.5, 0.6 + Math.abs(distance) / 1800),
      // Short hops overshoot a little, like a needle on a cord.
      ease: near ? "back.out(1.4)" : "power2.inOut",
      onUpdate: () => {
        paint();
        if (!near) follow();
      },
      onComplete: arrive,
    });
    if (near) {
      mark(city);
      onCity(city.code);
    }
  }

  links.forEach((link) => (link.tabIndex = -1));
  mark(tuned);
  paint();

  return {
    turnTo,
    get code() {
      return tuned.code;
    },
    /** The next city to the west (-1) or to the east (1). */
    step(direction: 1 | -1, focus = false) {
      const next = cities[(cities.indexOf(tuned) + direction + cities.length) % cities.length];
      turnTo(next.code, { byHand: true });
      if (focus) links.get(next.code)?.focus({ preventScroll: true });
    },
    /** Moves the dial along with a finger or wheel. */
    drag(dx: number) {
      tween?.kill();
      tween = null;
      at.x -= dx;
      const city = nearest();
      at.lat += (city.lat - at.lat) * 0.12;
      follow();
      paint();
    },
    /** Lets go: the dial rolls on a little and settles on a city. */
    release(speed: number) {
      const x = at.x;
      at.x -= speed * 260;
      const city = nearest();
      at.x = x;
      turnTo(city.code, { byHand: true });
    },
    resize(needle: number, width: number) {
      center = width / 2 - needle;
      paint();
    },
    destroy() {
      tween?.kill();
    },
  };
}

export type Tuner = ReturnType<typeof createTuner>;

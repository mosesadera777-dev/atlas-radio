import {
  BriefcaseBusiness,
  Bus,
  CloudSun,
  Coffee,
  Moon,
  RadioTower,
  Sunrise,
  Sunset,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

/** What radio tends to sound like at a given hour of the day. */
export interface Vibe {
  id: string;
  label: string;
  tagline: string;
  icon: LucideIcon;
}

const VIBES = {
  earlyBird: { id: "earlyBird", label: "Early morning", tagline: "The first bulletins, prayers and farm reports of the day.", icon: Sunrise },
  commute: { id: "commute", label: "Morning drive", tagline: "News, traffic and the big breakfast shows.", icon: Bus },
  weekendMorning: { id: "weekendMorning", label: "Weekend morning", tagline: "A slower start, with long records and easy talk.", icon: Coffee },
  midMorning: { id: "midMorning", label: "Mid-morning", tagline: "Phone-ins and chatty daytime shows.", icon: BriefcaseBusiness },
  lunch: { id: "lunch", label: "Lunch hour", tagline: "The midday bulletin, then music.", icon: UtensilsCrossed },
  afternoon: { id: "afternoon", label: "Afternoon", tagline: "Steady daytime music and conversation.", icon: CloudSun },
  eveningCommute: { id: "eveningCommute", label: "Evening drive", tagline: "News, sport and company for the ride home.", icon: Sunset },
  weekendEvening: { id: "weekendEvening", label: "Weekend evening", tagline: "Football, parties and louder playlists.", icon: Sunset },
  primeTime: { id: "primeTime", label: "Evening", tagline: "Specialist shows, live sport and longer interviews.", icon: RadioTower },
  lateNight: { id: "lateNight", label: "Late night", tagline: "Slow records and night-shift talk.", icon: Moon },
} satisfies Record<string, Vibe>;

/** Which mood fits this hour (0-23)? Weekends soften the commute badges. */
export function vibeFor(hour: number, weekend: boolean): Vibe {
  if (hour >= 23 || hour < 5) return VIBES.lateNight;
  if (hour < 7) return VIBES.earlyBird;
  if (hour < 10) return weekend ? VIBES.weekendMorning : VIBES.commute;
  if (hour < 12) return VIBES.midMorning;
  if (hour < 14) return VIBES.lunch;
  if (hour < 17) return VIBES.afternoon;
  if (hour < 19) return weekend ? VIBES.weekendEvening : VIBES.eveningCommute;
  return VIBES.primeTime;
}

interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
}

function partsIn(timeZone: string | undefined, now: Date): Parts {
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
  });
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour) % 24,
    minute: Number(p.minute),
    second: Number(p.second),
    weekday: p.weekday,
  };
}

function asUtcMs(p: Parts): number {
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export interface LocalTime {
  time: string; // "14:32"
  hour: number;
  dayLabel: "Today" | "Tomorrow" | "Yesterday";
  offsetText: string; // "3h ahead of you"
  vibe: Vibe;
}

/** Minutes a time zone is ahead of the listener's own clock, or null if this browser does not know the zone. */
export function offsetFromYou(timeZone: string, now: Date = new Date()): number | null {
  try {
    return Math.round((asUtcMs(partsIn(timeZone, now)) - asUtcMs(partsIn(undefined, now))) / 60000);
  } catch {
    return null;
  }
}

/** Current time in a time zone, compared with the listener's own clock. */
export function describeLocalTime(timeZone: string, now: Date = new Date()): LocalTime | null {
  try {
    const there = partsIn(timeZone, now);
    const here = partsIn(undefined, now);

    const diffMin = Math.round((asUtcMs(there) - asUtcMs(here)) / 60000);
    const dayDelta =
      Math.floor(asUtcMs(there) / 86400000) - Math.floor(asUtcMs(here) / 86400000);

    let offsetText = "Same time as you";
    if (diffMin !== 0) {
      const abs = Math.abs(diffMin);
      const h = Math.floor(abs / 60);
      const m = abs % 60;
      const span = h === 0 ? `${m}m` : m ? `${h}h ${m}m` : `${h}h`;
      offsetText = `${span} ${diffMin > 0 ? "ahead of" : "behind"} you`;
    }

    return {
      time: `${pad(there.hour)}:${pad(there.minute)}`,
      hour: there.hour,
      dayLabel: dayDelta > 0 ? "Tomorrow" : dayDelta < 0 ? "Yesterday" : "Today",
      offsetText,
      vibe: vibeFor(there.hour, there.weekday === "Sat" || there.weekday === "Sun"),
    };
  } catch {
    return null; // unknown time zone on this browser
  }
}

import { COUNTRY_CLOCKS } from "@/lib/countries";

export interface Vibe {
  id: string;
  label: string;
  emoji: string;
  tagline: string;
  from: string; // gradient start colour
  to: string; // gradient end colour
}

const VIBES: Record<string, Vibe> = {
  earlyBird: {
    id: "earlyBird",
    label: "Early Bird",
    emoji: "🌅",
    tagline: "The world is just waking up.",
    from: "#d97706",
    to: "#be123c",
  },
  commute: {
    id: "commute",
    label: "Morning Commute",
    emoji: "🚌",
    tagline: "News, traffic and morning shows fill the airwaves.",
    from: "#0ea5e9",
    to: "#6366f1",
  },
  weekendMorning: {
    id: "weekendMorning",
    label: "Weekend Morning",
    emoji: "🥞",
    tagline: "A slow start with lazy playlists and easy chat.",
    from: "#ea580c",
    to: "#db2777",
  },
  midMorning: {
    id: "midMorning",
    label: "Mid-Morning",
    emoji: "☕",
    tagline: "Coffee-break energy and chatty daytime radio.",
    from: "#06b6d4",
    to: "#2563eb",
  },
  lunch: {
    id: "lunch",
    label: "Lunch Hour",
    emoji: "🥪",
    tagline: "Midday music, news bulletins and call-ins.",
    from: "#10b981",
    to: "#0d9488",
  },
  afternoon: {
    id: "afternoon",
    label: "Afternoon",
    emoji: "🌤️",
    tagline: "Steady daytime sounds to keep things moving.",
    from: "#3b82f6",
    to: "#4f46e5",
  },
  eveningCommute: {
    id: "eveningCommute",
    label: "Evening Commute",
    emoji: "🚦",
    tagline: "Drive-time radio: news, sport and the ride home.",
    from: "#f97316",
    to: "#db2777",
  },
  weekendEvening: {
    id: "weekendEvening",
    label: "Weekend Evening",
    emoji: "🌆",
    tagline: "Dinner, friends and the music turning up.",
    from: "#d946ef",
    to: "#7c3aed",
  },
  primeTime: {
    id: "primeTime",
    label: "Prime Time",
    emoji: "📺",
    tagline: "The busiest listening hours: shows, sport and big tunes.",
    from: "#c026d3",
    to: "#6d28d9",
  },
  lateNight: {
    id: "lateNight",
    label: "Late Night",
    emoji: "🌙",
    tagline: "Quiet streets, slow tunes and night owls.",
    from: "#1e293b",
    to: "#312e81",
  },
};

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

export function getClock(code: string): { capital: string; timeZone: string } | null {
  const entry = COUNTRY_CLOCKS[code.toUpperCase()];
  return entry ? { capital: entry[0], timeZone: entry[1] } : null;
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

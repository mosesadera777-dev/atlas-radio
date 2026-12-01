import type { Station } from "@/types/station";
import { searchStations } from "@/lib/radio-api";
import { playStation } from "@/lib/audio-engine";
import { usePlayer } from "@/store/player";
import { useTeleportUi } from "@/store/teleport";

const MIN_VOTES = 15; // "high-rated": stations listeners have actually voted for
const BATCH = 60;
const MIN_ANIMATION_MS = 1500;
const ARRIVED_MS = 1500;
const FAILED_MS = 2200;

let pool: Station[] = []; // ready-to-go destinations
let refilling: Promise<void> | null = null;
const visited = new Set<string>();
let seq = 0;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Fetch a batch of random stations from anywhere and keep the good ones. */
function refill(): Promise<void> {
  if (refilling) return refilling;

  refilling = (async () => {
    try {
      const batch = await searchStations({ order: "random", limit: BATCH });
      const known = new Set(pool.map((s) => s.stationuuid));
      const usable = batch.filter(
        (s) =>
          s.url_resolved &&
          s.countrycode &&
          !visited.has(s.stationuuid) &&
          !known.has(s.stationuuid)
      );

      let picks = usable.filter((s) => s.votes >= MIN_VOTES);
      if (picks.length === 0) {
        // Nothing well-voted in this batch: take the best few instead.
        picks = [...usable].sort((a, b) => b.votes - a.votes).slice(0, 5);
      }
      pool = pool.concat(shuffle(picks));
    } catch {
      /* offline or API down: the next click tries again */
    } finally {
      refilling = null;
    }
  })();

  return refilling;
}

/** Quietly prepare destinations so the next teleport is instant. */
export function warmTeleport() {
  if (pool.length < 6) void refill();
}

function takeDestination(excludeUuid?: string): Station | null {
  while (pool.length > 0) {
    const s = pool.shift()!;
    if (s.stationuuid !== excludeUuid && !visited.has(s.stationuuid)) return s;
  }
  return null;
}

export async function teleport() {
  const ui = useTeleportUi;
  if (ui.getState().phase !== "idle") return;

  const startedAt = performance.now();
  ui.setState({ phase: "warping", destination: null });

  const exclude = usePlayer.getState().current?.stationuuid;

  // With a warm pool this is instant, and playback starts inside the click,
  // which phones require.
  let dest = takeDestination(exclude);
  if (!dest) {
    await refill();
    if (pool.length === 0) await refill(); // one more try
    dest = takeDestination(exclude);
  }

  if (!dest) {
    await sleep(800);
    ui.setState({ phase: "failed" });
    await sleep(FAILED_MS);
    ui.setState({ phase: "idle" });
    return;
  }

  visited.add(dest.stationuuid);
  if (visited.size > 300) visited.clear();

  playStation(dest);
  ui.setState({
    destination: dest,
    arrival: dest.countrycode
      ? { code: dest.countrycode.toUpperCase(), seq: ++seq }
      : ui.getState().arrival,
  });

  await sleep(Math.max(0, MIN_ANIMATION_MS - (performance.now() - startedAt)));
  ui.setState({ phase: "arrived" });
  await sleep(ARRIVED_MS);
  ui.setState({ phase: "idle" });

  warmTeleport();
}

import type {
  Station,
  CountryInfo,
  TagInfo,
  LanguageInfo,
  StationQuery,
} from "@/types/station";

const MIRRORS = [
  "https://de1.api.radio-browser.info",
  "https://de2.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
  "https://at1.api.radio-browser.info",
];

let preferred = 0;

async function request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  let lastError: unknown;

  for (let i = 0; i < MIRRORS.length; i++) {
    const idx = (preferred + i) % MIRRORS.length;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`${MIRRORS[idx]}/json/${path}${qs ? `?${qs}` : ""}`, {
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      preferred = idx;
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`All Radio Browser mirrors failed: ${String(lastError)}`);
}

export function searchStations(q: StationQuery = {}): Promise<Station[]> {
  const params: Record<string, string> = {
    hidebroken: "true",
    is_https: "true",
    order: q.order ?? "clickcount",
    reverse: q.order === "name" ? "false" : "true",
    limit: String(q.limit ?? 50),
    offset: String(q.offset ?? 0),
  };
  if (q.countrycode) params.countrycode = q.countrycode;
  if (q.tag) params.tag = q.tag;
  if (q.language) params.language = q.language.toLowerCase();
  if (q.name) params.name = q.name;
  return request<Station[]>("stations/search", params);
}

export async function getCountries(): Promise<CountryInfo[]> {
  const all = await request<CountryInfo[]>("countries", {
    hidebroken: "true",
    order: "stationcount",
    reverse: "true",
  });
  return all.filter((c) => c.iso_3166_1 && c.stationcount > 0);
}

export function getTags(limit = 60): Promise<TagInfo[]> {
  return request<TagInfo[]>("tags", {
    hidebroken: "true",
    order: "stationcount",
    reverse: "true",
    limit: String(limit),
  });
}

export function getLanguages(limit = 80): Promise<LanguageInfo[]> {
  return request<LanguageInfo[]>("languages", {
    hidebroken: "true",
    order: "stationcount",
    reverse: "true",
    limit: String(limit),
  });
}

export async function resolveStream(uuid: string, fallback: string): Promise<string> {
  try {
    const r = await request<{ ok: boolean; url: string }>(`url/${uuid}`);
    return r.ok && r.url ? r.url : fallback;
  } catch {
    return fallback;
  }
}

export function flagEmoji(code: string): string {
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

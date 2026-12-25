const number = new Intl.NumberFormat("en-US");
const list = new Intl.ListFormat("en-GB", { type: "conjunction" }); // "a, b and c"

export const formatNumber = (n: number): string => number.format(n);

/** "1 station", "24 stations" */
export const count = (n: number, one: string, many = `${one}s`): string => `${formatNumber(n)} ${n === 1 ? one : many}`;

export const inWords = (items: string[]): string => list.format(items);

/** "2026-12-24" as "24 December 2026" */
export const formatDate = (day: string): string =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Data an audio stream uses: 128 kbps is 58 MB an hour. */
export const megabytesPerHour = (kbps: number): number => Math.round((kbps * 3600) / 8 / 1000);

/** "1.3° S, 36.8° E" */
export const formatPosition = (lat: number, lon: number): string =>
  `${Math.abs(lat).toFixed(1)}° ${lat < 0 ? "S" : "N"}, ${Math.abs(lon).toFixed(1)}° ${lon < 0 ? "W" : "E"}`;

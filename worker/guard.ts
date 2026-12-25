/**
 * Decides which addresses the Worker may call on a visitor's behalf.
 *
 * The stream address comes from the browser, so it cannot be trusted. Only
 * public web servers are allowed: no other protocols, no logins, no private
 * networks, and never this site itself, which would loop.
 */
const LOCAL_NAME = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|arpa|test|invalid|example|onion)$/i;

/** Ports of mail, database and admin services. No radio station streams from these. */
const BLOCKED_PORTS = new Set([
  "21", "22", "23", "25", "53", "110", "111", "135", "139", "143", "389", "445", "465", "587", "636", "993", "995", "1433", "1521", "2049",
  "2375", "2379", "3306", "3389", "5432", "5984", "6379", "6443", "9200", "10250", "11211", "27017",
]);

/** Private, loopback, link-local, shared, documentation, benchmark, multicast and reserved ranges. */
function isPrivateIPv4(host: string): boolean {
  const [a, b, c] = host.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  );
}

export function publicUrl(value: string, base?: string, ownHost?: string): URL | null {
  if (value.length > 2000) return null;
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password || BLOCKED_PORTS.has(url.port)) return null;

  // The URL parser has already turned forms like 0x7f.1 and 2130706433 into 127.0.0.1.
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    if (isPrivateIPv4(host)) return null;
  } else if (host.startsWith("[")) {
    // Global unicast addresses start with 2 or 3. That leaves out loopback, private,
    // link-local and IPv4-mapped ones. 2001:db8 is for documentation, 2002 and 64:ff9b wrap IPv4.
    if (!/^\[[23]/.test(host) || /^\[(2001:db8:|2002:)/.test(host)) return null;
  } else if (!host.includes(".") || LOCAL_NAME.test(host)) {
    return null;
  }
  if (ownHost && (host === ownHost || host.endsWith(`.${ownHost}`))) return null;
  url.hash = "";
  return url;
}

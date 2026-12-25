/*
 * Large hosts give every visitor an address with a server number and a token.
 * When somebody copies one of those into the directory, it works until the
 * token runs out or that server is switched off. This turns it back into the
 * address the host keeps for good. No imports: the sync script uses it too.
 */
const HOSTS: [RegExp, string][] = [
  [/^stream-\d+\.zeno\.fm$/, "https://stream.zeno.fm"],
  [/^n\w+\.radiojar\.com$/, "https://stream.radiojar.com"],
  [/^n[\w-]+\.rcs\.revma\.com$/, "https://stream.rcs.revma.com"],
  [/^\d+\.live\.streamtheworld\.com$/, "https://playerservices.streamtheworld.com/api/livestream-redirect"],
];

export function lastingAddress(address: string): string {
  if (!URL.canParse(address)) return address;
  const { hostname, pathname } = new URL(address);
  const [, mount, ...deeper] = pathname.split("/");
  const host = HOSTS.find(([pattern]) => pattern.test(hostname))?.[1];
  return host && mount && !deeper.some(Boolean) ? `${host}/${mount}` : address;
}

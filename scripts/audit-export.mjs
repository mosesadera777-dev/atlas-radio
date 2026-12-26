/*
 * Reads the finished site in out/ the way a search engine does and reports
 * everything that would keep a page out of the index.
 *
 *   npm run build && npm run audit:site
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = new URL("../out/", import.meta.url).pathname;
const SITE = "https://atlas-radio.com";
const MAX_CLICKS = 2;
const MIN_WORDS = 250;
const MIN_OWN_WORDS = 80; // that appear in this order on no other page
const TABS = new Set(["/#favorites", "/#recent"]); // opened by the station list on the front page
const MAX_FILES = 20_000; // Cloudflare's limits for static files
const MAX_BYTES = 25 * 1024 * 1024;

if (!existsSync(join(OUT, "index.html"))) {
  console.error("out/ is empty. Run npm run build first.");
  process.exit(1);
}

const problems = [];
const report = (where, what) => problems.push(`${where}: ${what}`);

// ------------------------------------------------------------ reading a page

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : (ENTITIES[name] ?? all)
  );
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const textOf = (html) =>
  decode(html.replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
const attribute = (tag, name) => {
  const m = new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag);
  return m ? decode(m[1]) : undefined;
};

function readPage(file) {
  const html = readFileSync(file, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const metas = head.match(/<meta\b[^>]*>/gi) ?? [];
  const meta = (key) => metas.filter((t) => (attribute(t, "name") ?? attribute(t, "property")) === key).map((t) => attribute(t, "content"));
  const main = /<main\b[\s\S]*<\/main>/i.exec(html)?.[0] ?? "";
  return {
    html,
    head,
    meta,
    text: textOf(main),
    titles: all(head, /<title>([\s\S]*?)<\/title>/gi).map(decode),
    canonicals: (head.match(/<link\b[^>]*rel="canonical"[^>]*>/gi) ?? []).map((t) => attribute(t, "href")),
    h1: all(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi).map(textOf),
    jsonLd: all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi),
    ids: new Set(all(html, /\sid="([^"]+)"/g)),
    links: (html.match(/<a\b[^>]*>/gi) ?? []).map((t) => ({ href: attribute(t, "href"), rel: attribute(t, "rel") ?? "" })).filter((l) => l.href),
  };
}

const files = readdirSync(OUT, { recursive: true, encoding: "utf8" }).map((f) => join(OUT, f)).filter((f) => statSync(f).isFile());
const pages = new Map(); // path on the site -> page
for (const file of files.filter((f) => f.endsWith(".html"))) {
  const path = `/${relative(OUT, file).replace(/\.html$/, "")}`.replace(/^\/index$/, "/");
  pages.set(path, readPage(file));
}

// ------------------------------------------------- sitemap, robots, ads, files

const sitemap = readFileSync(join(OUT, "sitemap.xml"), "utf8");
const listed = all(sitemap, /<loc>([^<]+)<\/loc>/g).map((u) => (u === SITE ? "/" : u.replace(SITE, "")));
const dates = all(sitemap, /<lastmod>([^<]+)<\/lastmod>/g);
if (new Set(listed).size !== listed.length) report("sitemap.xml", "lists an address twice");
if (dates.length !== listed.length) report("sitemap.xml", "has pages without lastmod");
const today = new Date(Date.now() + 86_400_000).toISOString();
if (dates.some((d) => Number.isNaN(Date.parse(d)) || d > today)) report("sitemap.xml", "has a lastmod in the future or not a date");

const robots = readFileSync(join(OUT, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) report("robots.txt", "does not name the sitemap");
if (/^Disallow: \/$/m.test(robots)) report("robots.txt", "blocks the whole site");

const ads = readFileSync(join(OUT, "ads.txt"), "utf8");
if (!/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\s*$/.test(ads)) report("ads.txt", "is not the line AdSense expects");
const publisher = /pub-\d+/.exec(ads)?.[0] ?? "";
const readList = /READ_PAGES[^{]*\{([^}]*)\}/.exec(readFileSync("src/config/ads.ts", "utf8"))?.[1] ?? "";
const readPages = new Set([...readList.matchAll(/"(\/[^"]*)":/g)].map((m) => m[1]));

if (files.length > MAX_FILES) report("out/", `${files.length} files, Cloudflare takes ${MAX_FILES}`);
for (const f of files) if (statSync(f).size > MAX_BYTES) report(relative(OUT, f), "is larger than Cloudflare allows");

// ----------------------------------------------------------------- every page

const hidden = (page) => page.meta("robots").concat(page.meta("googlebot")).some((c) => /noindex/i.test(c ?? ""));
const nodesOf = (value) => (Array.isArray(value) ? value.flatMap(nodesOf) : value && typeof value === "object" ? [value, ...Object.values(value).flatMap(nodesOf)] : []);

for (const [path, page] of pages) {
  if (!listed.includes(path) && !hidden(page)) report(path, "can be indexed but is missing from the sitemap");
}

const seen = { title: new Map(), description: new Map(), heading: new Map() };
const unique = (kind, value, path) => {
  if (seen[kind].has(value)) report(path, `has the same ${kind} as ${seen[kind].get(value)}`);
  else seen[kind].set(value, path);
};

for (const path of listed) {
  const page = pages.get(path);
  if (!page) {
    report(path, "is in the sitemap but was not built");
    continue;
  }
  const url = path === "/" ? SITE : SITE + path;
  if (hidden(page)) report(path, "is in the sitemap but says noindex");
  if (!/<html[^>]*\slang="en"/.test(page.html)) report(path, "has no language");

  const [title] = page.titles;
  if (page.titles.length !== 1 || !title) report(path, `has ${page.titles.length} titles`);
  else {
    unique("title", title, path);
    if (title.length > 75) report(path, `title is ${title.length} characters long`);
  }
  const descriptions = page.meta("description");
  if (descriptions.length !== 1 || !descriptions[0]) report(path, `has ${descriptions.length} descriptions`);
  else {
    unique("description", descriptions[0], path);
    if (descriptions[0].length < 60 || descriptions[0].length > 165) report(path, `description is ${descriptions[0].length} characters long`);
  }
  if (page.h1.length !== 1 || !page.h1[0]) report(path, `has ${page.h1.length} main headings`);
  else unique("heading", page.h1[0], path);

  if (page.canonicals.length !== 1 || page.canonicals[0] !== url) report(path, `canonical is ${page.canonicals.join(", ") || "missing"}`);
  for (const key of ["og:title", "og:description", "og:image", "og:url", "twitter:card"]) if (!page.meta(key)[0]) report(path, `has no ${key}`);
  if (page.meta("og:url")[0] !== url) report(path, `og:url is ${page.meta("og:url")[0]}`);

  const icons = (page.head.match(/<link\b[^>]*rel="icon"[^>]*>/gi) ?? []).map((t) => ({ file: attribute(t, "href")?.split("?")[0] ?? "", size: parseInt(attribute(t, "sizes") ?? "", 10) }));
  if (!icons.some((i) => i.size > 48)) report(path, "names no icon larger than 48 pixels, which Google recommends");
  for (const { file } of icons) if (!existsSync(join(OUT, file))) report(path, `names an icon that does not exist: ${file}`);

  if (page.head.includes(`client=ca-${publisher}`) !== readPages.has(path)) report(path, "must load the AdSense code if, and only if, it is in READ_PAGES");
  if (!page.meta("impact-site-verification").length && !/impact-site-verification/.test(page.head)) report(path, "lost the Impact verification tag");

  const nodes = [];
  for (const block of page.jsonLd) {
    try {
      const data = JSON.parse(block);
      if (data["@context"] !== "https://schema.org") report(path, "structured data without the schema.org context");
      nodes.push(...nodesOf(data));
    } catch {
      report(path, "structured data is not valid JSON");
    }
  }
  const types = new Set(nodes.map((n) => n["@type"]));
  if (path !== "/" && !types.has("BreadcrumbList")) report(path, "has no breadcrumbs in its structured data");
  if (path.startsWith("/station/") && !(types.has("RadioStation") && types.has("BroadcastService"))) report(path, "has no RadioStation or BroadcastService");
  if (/^\/(country|genre)\//.test(path) && !types.has("CollectionPage")) report(path, "has no CollectionPage");
  for (const n of nodes) if (n["@type"] === "BroadcastService" && !(n.name && n.broadcaster?.name)) report(path, "BroadcastService without a name");

  const words = page.text.split(" ").length;
  if (words < MIN_WORDS) report(path, `only ${words} words`);
  for (const img of page.html.match(/<img\b[^>]*>/gi) ?? []) if (attribute(img, "alt") === undefined) report(path, "has an image without alt text");
}

// ---------------------------------------------------------- links and distance

const exists = (path) => pages.has(path) || existsSync(join(OUT, decodeURIComponent(path)));
const linksOf = (page) =>
  page.links
    .filter((l) => !/nofollow/.test(l.rel))
    .map((l) => (l.href.startsWith(SITE) ? l.href.slice(SITE.length) || "/" : l.href))
    .filter((href) => href.startsWith("/") && !href.startsWith("//"));

const inbound = new Map(listed.map((p) => [p, 0]));
for (const [path, page] of pages) {
  for (const href of new Set(linksOf(page))) {
    const [target, hash] = href.split("#");
    const [clean, query] = (target || path).split("?");
    if (query) report(path, `links to a parameter address: ${href}`);
    if (clean !== "/" && clean.endsWith("/")) report(path, `links to ${href}, which redirects`);
    if (!exists(clean)) report(path, `links to ${href}, which does not exist`);
    else if (hash && pages.has(clean) && !pages.get(clean).ids.has(hash) && !TABS.has(href)) report(path, `links to ${href}, but there is no such section`);
    if (clean !== path && inbound.has(clean)) inbound.set(clean, inbound.get(clean) + 1);
  }
}

const distance = new Map([["/", 0]]);
for (const path of distance.keys()) {
  for (const href of linksOf(pages.get(path) ?? { links: [] })) {
    const target = href.split(/[?#]/)[0] || path;
    if (pages.has(target) && !distance.has(target)) distance.set(target, distance.get(path) + 1);
  }
}
for (const path of listed) {
  const clicks = distance.get(path);
  if (clicks === undefined) report(path, "cannot be reached by links");
  else if (clicks > MAX_CLICKS) report(path, `is ${clicks} clicks from the homepage`);
}

// ------------------------------------------------------------- repeated text

const RUN = 6;
const runsOf = (text) => {
  const words = text.toLowerCase().match(/[\p{L}\p{N}’']+/gu) ?? [];
  return new Set(words.slice(RUN - 1).map((_, i) => words.slice(i, i + RUN).join(" ")));
};
const runs = new Map(listed.filter((p) => pages.has(p)).map((p) => [p, runsOf(pages.get(p).text)]));
const owners = new Map();
for (const set of runs.values()) for (const run of set) owners.set(run, (owners.get(run) ?? 0) + 1);
const own = new Map([...runs].map(([path, set]) => [path, [...set].filter((run) => owners.get(run) === 1).length]));
for (const [path, words] of own) if (words < MIN_OWN_WORDS) report(path, `only ${words} words that are not on another page too`);

// -------------------------------------------------------------------- summary

const kinds = [
  ["Country pages", (p) => p.startsWith("/country/")],
  ["Genre pages", (p) => p.startsWith("/genre/")],
  ["Station pages", (p) => p.startsWith("/station/")],
  ["Other pages", (p) => !/^\/(country|genre|station)\//.test(p)],
];
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
console.table(
  Object.fromEntries(
    kinds.map(([name, test]) => {
      const group = listed.filter((p) => test(p) && pages.has(p));
      const words = group.map((p) => pages.get(p).text.split(" ").length);
      return [
        name,
        {
          pages: group.length,
          "words (min)": Math.min(...words),
          "words (median)": median(words),
          "own words (min)": Math.min(...group.map((p) => own.get(p))),
          "links in (min)": Math.min(...group.map((p) => inbound.get(p))),
          "clicks (max)": Math.max(...group.map((p) => distance.get(p) ?? Infinity)),
        },
      ];
    })
  )
);
console.log(`${listed.length} pages in the sitemap, ${pages.size - listed.length} kept out of search, ${files.length} files.`);

if (problems.length > 0) {
  console.error(`\n${problems.length} problems:\n${problems.slice(0, 60).map((p) => `  ${p}`).join("\n")}`);
  if (problems.length > 60) console.error(`  and ${problems.length - 60} more`);
  process.exit(1);
}
console.log("No problems found.");

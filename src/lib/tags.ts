import { COUNTRIES } from "../data/countries.ts";
import { isLanguage } from "./languages.ts";

/*
 * Cleaning for what the Radio Browser community types by hand. The sync script
 * uses this file without a bundler, so its imports carry the extension.
 */

interface Entry {
  name: string;
  tags?: string;
  /** Address of the stream, under either of the names it has on this site. */
  stream?: string;
  url_resolved?: string;
}

// ---------------------------------------------------------------------- names

const CODEC = String.raw`(?:mp3|m3u8?|aac\+?(?:[-\s]?lc)?|aac\d+(?:lc)?|he-?aac(?:v2)?|ogg|flac|hls)`;
const RATE = String.raw`\d{2,4}\s?k(?:bps|bits?\/s|b\/s|bit)?`;
/** "(128k MP3)", "[HQ]", "(high quality stream)" */
const IN_BRACKETS = new RegExp(
  String.raw`[\s|,;:/–-]*[(\[]\s*(?:(?:${RATE}|${CODEC}|\d{2,4}|opus|vorbis|hq|lq|stream|high|low|quality)[\s|,/-]*)+[)\]]\s*$`,
  "iu"
);
/** "- 128 kbps", " MP3", "| AAC+ 64" */
const AT_THE_END = new RegExp(String.raw`[\s|–-]+(?:${RATE}|${CODEC})(?:[\s|]+\d{2,3})?\s*$`, "iu");
const PICTURES = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{fe0f}\u{e0020}-\u{e007f}]/gu;

/** A station's name without formats, bitrates, emoji and stray characters. */
export function cleanName(name: string): string {
  const tidy = (name ?? "")
    .replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\ufeff]/g, " ")
    .replace(PICTURES, (c) => (/[©®™\d#*]/.test(c) ? c : " "))
    .replace(/\s+/g, " ")
    .trim();
  let short = tidy;
  for (let i = 0; i < 4; i++) {
    const next = short.replace(IN_BRACKETS, "").replace(AT_THE_END, "").trim();
    if (next.length < 2 || next === short) break;
    short = next;
  }
  const plain = short.replace(/^[\s"'*#_.|~-]+/, "").replace(/[\s*_|,;:/~–-]+$/, "") || tidy;
  return plain.replace(/(?<=^|\s)f\.?m\.?(?=\s|$)/gi, "FM");
}

/** Words that one entry of a station has in its name and the next one leaves out. */
const FILLER = new Set("mp3 aac ogg opus flac hls hd hq sq live online stream official radio fm kbps kbit".split(" "));

/**
 * The same for every entry of a station that is listed once per bitrate or
 * spelled in several ways: "Bay 89.7" and "89.7 Bay (128k MP3)" share a key.
 */
export function sameStationKey(name: string, country: string): string {
  const words = cleanName(name).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/\p{L}+|\p{N}+/gu) ?? [];
  const telling = words.filter((w) => !FILLER.has(w)).sort();
  return `${country.toUpperCase()}:${telling.join(" ") || name.trim().toLowerCase()}`;
}

// ----------------------------------------------------------- what to leave out

/** Names and tags no general-audience page should list. */
const UNSUITABLE = /\b(xxx|porn\w*|erotic\w*|hentai|sex|adults? only|casino|betting|escorts?)\b/i;

export const isSuitable = (entry: Entry): boolean => cleanName(entry.name) !== "" && !UNSUITABLE.test(`${entry.name} ${entry.tags ?? ""}`);

/**
 * Web channels that enter themselves once for every country, artist channels
 * made by a machine, and television sound. They would fill the lists of small
 * countries with stations that have nothing to do with the place. Anyone can
 * still find them by name.
 */
const FROM_NOWHERE =
  /^(antenna web\b|aw (?=\p{Lu})|mixia fm|replay news|awwab|hero radio \(|vogue play|true life in god|tlig\b|universal health radio|fred film radio|the maestro radio|radiumfm|esoterica radio|gn radio\b)|\b\d{3,4}p\b/iu;
const FROM_A_MACHINE = /^https?:\/\/([\w-]+\.)*(exclusive|uber|positivity)\.radio[:/]|^https?:\/\/([\w-]+\.)*mystreaming\.net[:/]/i;

/** A longer name is never a name. It is a list of keywords. */
export const LONGEST_NAME = 70;

export const isLocalStation = (entry: Entry): boolean =>
  !FROM_NOWHERE.test(cleanName(entry.name)) && !FROM_A_MACHINE.test(entry.stream ?? entry.url_resolved ?? "");

const FESTIVE =
  /(?<!\p{L})(christmas|x-?mas|weihnacht\p{L}*|no[eë]l|navidad\p{L}*|navide\p{L}*|natale|jul(?:e|musik\p{L}*|radio)?|kerst(?!in)\p{L}*|joulu\p{L}*|święt\p{L}*|koled\p{L}*|vánoc\p{L}*|vianoc\p{L}*|karácsony\p{L}*|crăciun|рожд\p{L}*|новогод\p{L}*)(?!\p{L})/iu;

/** Christmas channels belong on the holiday page. In July they would look odd in a list for Norway. */
export const isFestive = (entry: Entry): boolean =>
  FESTIVE.test(entry.name) || (entry.tags ?? "").split(",").slice(0, 3).some((tag) => FESTIVE.test(tag));

// ---------------------------------------------------------------------- tags

const words = (list: string) => new Set(list.split("|"));

/** Tags that say nothing about how a station sounds. */
const NOISE = words(
  "music|musica|música|musik|musique|radio|internet radio|online radio|webradio|web radio|live|stream|streaming|online|internet|fm|am|" +
    "mp3|aac|station|estación|estacion|emisora|the|best|various|variety|mix|general|full service|popular|national|regional|local|" +
    "local radio|regional radio|regional music|local music|música variada|variada|varios|other|misc|international|commercial|free|" +
    "acir|acir online|melisten|mrcrosby|orf|cdmx|ciudad de méxico|discography|music radio|good music|radio station|no ads"
);

/** Import tools tag stations with the part of the world they are from. */
const REGION =
  /^(rest-.+|(the )?(north|south|west|east|central|latin|middle|far|northern|southern|western|eastern)[ -](america|europe|asia|africa|east)|africa|europe|asia|america|américa|oceania|caribbean|caribe|antilles|latinoam[eé]rica|centroam[eé]rica|sudam[eé]rica|middle east)$/;

const FREQUENCY = /\d\s?(fm|am|mhz|khz|kbps)$/;

const COUNTRY_NAMES = new Set([
  ...COUNTRIES.map((c) => c.name.toLowerCase()),
  ...("usa|uk|uae|england|scotland|wales|deutschland|österreich|schweiz|españa|espana|méxico|perú|panamá|brasil|república dominicana|" +
    "italia|polska|belgique|belgië|nederland|sverige|türkiye|turkiye|россия|korea").split("|"),
]);
export const isCountryName = (text: string): boolean => COUNTRY_NAMES.has(text.toLowerCase());

/** What people write for the same thing, and the word this site uses. */
const SAME = new Map(
  Object.entries({
    news: "noticias|notícias|noticiero|informativo|información|informação|information|informations|info|infos|actualités|actualidad|nachrichten|notizie|jornalismo|local news|world news|news radio|breaking news",
    talk: "talk radio|talk & speech|radio hablada|hablada|speech|debate|talks",
    sports: "sport|deportes|deporte|esportes|esporte|desporto|sports news|sports talk|sports radio",
    football: "futebol|fútbol|futbol|soccer",
    entertainment: "entretenimiento|entretenimento|entretainment",
    christian: "cristiana|cristiano|cristã|christian music|christian-gospel|música cristiana|musica cristiana|christian radio|evangélica|evangelica",
    gospel: "gospel music",
    catholic: "católica|catolica|católico|catholique",
    religious: "religiosa|religioso|religion|religieuse",
    islamic: "islam",
    culture: "cultural|cultura",
    education: "educación|educacion|educational|educativa",
    politics: "política|politica",
    pop: "pop music|música pop|musica pop|pop hits",
    rock: "rock music|música rock|musica rock",
    hits: "hit|hit music|top hits|contemporary hits|contemporary hit radio|chr|charts|chart",
    "top 40": "top40|top-40",
    "classic hits": "classics|clásicos|clasicos",
    "love songs": "romantic|romantic music|romántica|romantica|música romántica|musica romantica|love",
    ballads: "baladas|balada|baladas en español",
    electronic: "electronic music|electrónica|electronica|eletrônica|eletronica|música electrónica|musica electronica",
    dance: "dance music",
    edm: "electronic dance music",
    "hip hop": "hiphop|hip-hop|hip hop music",
    rnb: "r&b|r'n'b|r’n’b|rhythm and blues|rhythm & blues",
    "drum and bass": "dnb|d&b|drum & bass|drum n bass|drum'n'bass",
    "k-pop": "kpop|k pop",
    "j-pop": "jpop|j pop",
    lofi: "lo-fi|lo fi",
    afrobeats: "afro beat|afro beats|afro-beat",
    jazz: "jazz music",
    classical: "classical music|klassik|classic music|musique classique|música clásica|musica clasica|clásica|clasica|classica|clássica",
    country: "country music",
    latin: "latin music|latino|latina|música latina|musica latina",
    reggaeton: "reggaetón|regueton",
    folk: "folk music|folklore|folclore|folclor|folklor",
    "world music": "world|worldmusic",
    "community radio": "community|comunitaria|radio comunitaria",
    "public radio": "public|radio pública|radio publica|radio publique",
    "student radio": "student|college|college radio|university|university radio|universitaria|campus radio",
    children: "kids|infantil|children's|for kids",
  }).flatMap(([word, others]) => others.split("|").map((other) => [other, word]))
);

/** Clean tags in the site's own words, each one once, in the order the community entered them. */
export function stationTags(station: { tags?: string }): string[] {
  const out = new Set<string>();
  for (const raw of (station.tags ?? "").split(",")) {
    const typed = raw.replace(/[_#]+/g, " ").replace(PICTURES, "").replace(/\s+/g, " ").trim().toLowerCase();
    const tag = SAME.get(typed) ?? typed.replace(/^(?:19)?([5-9]0)(?:['’]?s|er)$/, "$1s");
    if (tag.length < 3 || tag.length > 28 || !/\p{L}/u.test(tag) || NOISE.has(tag) || REGION.test(tag) || FREQUENCY.test(tag) || isCountryName(tag)) continue;
    // "Latin" is a language too, but nobody means that.
    if (tag !== "latin" && isLanguage(tag)) continue;
    out.add(tag);
  }
  return [...out];
}

const WRITTEN: Record<string, string> = { rnb: "R&B", edm: "EDM", idm: "IDM", mpb: "MPB", "k-pop": "K-pop", "j-pop": "J-pop", lofi: "lo-fi" };
/** A tag as it should look in a sentence. */
export const tagLabel = (tag: string): string => WRITTEN[tag] ?? tag;

export const titleCase = (s: string): string => s.replace(/(^|[\s-])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase());

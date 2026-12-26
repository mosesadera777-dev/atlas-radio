import { fold } from "../src/lib/song-search";

/** Making sense of the free text that stations send as "the current song". */
export interface Track {
  raw: string;
  artist: string | null;
  title: string | null;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const AUDIO_FILE = /\.(mp3|m4a|aac|ogg|opus|wav|flac|wma)$/i; // "Artist - Title.mp3"
const SEGMENT = /^\S+\.(ts|m4s|mp4|aac)(\?\S*)?$/i; // part of an HLS stream, not a song

export function cleanText(text: string): string {
  return text
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
      const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return point > 31 && point < 0x110000 && (point < 0xd800 || point > 0xdfff) ? String.fromCodePoint(point) : " ";
    })
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060\ufeff\ufffd]/g, " ")
    .replace(/_{2,}/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(AUDIO_FILE, "");
}

/** Placeholders of playout software, ad breaks and station idents: anything but a song or a show. */
const JUNK =
  /^(unknown( artist)?|untitled|no (title|name|data|artist|info(rmation)?|desc(ription)?)|n ?a|null|undefined|none|title|track ?\d*|audio ?\d*|test|live|live stream|stream|on air|onair|now playing|radio|music|offline|airtime offline|autodj|auto dj|default|station id|sweeper|jingle|liner|promo|ident|commercials?|commercial break|ad ?break|adbreak|advert(isement|ising|s)?|ads?|ad|spots?|spot block( end)?|stop ?set|break|werbung|publicit[ea]|pub|reklam[ae]?|pubblicita|publicidad|anuncios?|comerciales?)$/;
const AD_MARKERS = /spotInstanceId=["\\]*[1-9]|song_spot=["\\]*T|adContext|adw_ad=['"]?true|\bcommercial break\b|\bspot block\b|\badvert:|\bAD_BREAK\b|\b(will (continue|return)|right back) after (this|the|a)( short)? break\b/i;

/** iHeart and others put a whole record into the title: Drake - text="One Dance" song_spot="M" ... */
function fromAttributes(raw: string): { artist: string; title: string } | null {
  if (!/\b(text|title|song_spot)=\\?"/.test(raw)) return null;
  const attr = (name: string) => new RegExp(`\\b${name}=\\\\?"([^"\\\\]*)`).exec(raw)?.[1].trim() ?? "";
  const lead = /^(.*?)\s*-\s*(?:text|title)=/.exec(raw)?.[1].trim() ?? "";
  return { artist: attr("artist") || lead, title: attr("title") || attr("text") };
}

/** WFMU sends "Song" by Artist on Show on WFMU. */
const SENTENCE = /^["“]([^"”]+)["”] by (.+?)(?: on .+)?$/i;

const SEPARATORS = [" - ", " – ", " — ", " -- ", " ~ ", " | ", " • ", " * "];

/** The parts before and after the first separator, or everything as the second part. */
function split(text: string): [string, string] {
  const separator = SEPARATORS.find((s) => text.includes(s));
  if (!separator) return ["", text];
  const at = text.indexOf(separator);
  return [text.slice(0, at).trim(), text.slice(at + separator.length).trim()];
}

/** Classic FM sends 'Silent Night', quotes included. */
const unquote = (text: string): string => /^(['"])(.+)\1$/.exec(text)?.[2] ?? /^[‘“«](.+)[’”»]$/.exec(text)?.[1].trim() ?? text;

export function parseTrack(input: string, stationNames: string[] = []): Track | null {
  if (AD_MARKERS.test(input) || SEGMENT.test(input.trim())) return null;

  // Many stations send their own name or slogan when they have no title.
  const own = stationNames.map(fold).filter((n) => n.length > 2);
  const isStation = (part: string) => {
    const p = fold(part);
    return own.some((n) => p === n || (n.length > 5 && p.startsWith(n) && p.length < n.length + 24));
  };

  const attributes = fromAttributes(input);
  let artist = attributes ? cleanText(attributes.artist) : "";
  let title = attributes ? cleanText(attributes.title) : "";
  const text = attributes ? [artist, title].filter(Boolean).join(" - ") : cleanText(input);

  if (!attributes) {
    const [, song, by] = SENTENCE.exec(text) ?? [];
    [artist, title] = song ? [by, song] : split(text);
    // "Capital FM - Drake - One Dance"
    if (isStation(artist) && split(title)[0]) [artist, title] = split(title);
    // "Drake - One Dance - Drake"
    const tail = title.lastIndexOf(" - ");
    if (artist && tail > 0 && fold(title.slice(tail)) === fold(artist)) title = title.slice(0, tail).trim();
    title = unquote(title);
  }

  const useful = (part: string) => {
    const folded = fold(part);
    return folded.length > 0 && !JUNK.test(folded);
  };
  // "Unknown - Yellow" still names a song. "Drake - Unknown" does not.
  if (title && !useful(title)) return null;
  if (artist && !useful(artist)) artist = "";

  const whole = artist && title ? `${artist} - ${title}` : title || text;
  if (!useful(whole) || whole.length < 2 || /^\W+$/u.test(fold(whole)) || /^(https?:|www\.)\S+$/i.test(whole)) return null;

  if (isStation(whole) || (artist && isStation(artist)) || (artist && title && isStation(title))) return null;

  return { raw: whole.slice(0, 300), artist: (artist || null)?.slice(0, 150) ?? null, title: (title || (artist ? null : whole))?.slice(0, 200) ?? null };
}

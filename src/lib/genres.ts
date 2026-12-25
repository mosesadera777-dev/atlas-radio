export interface Genre {
  label: string;
  /** Tag used by Radio Browser. */
  tag: string;
  /** Part of the public URL. Never change it. */
  slug: string;
  /** Other spellings that mean the same thing. */
  aliases?: string[];
}

export const GENRES: Genre[] = [
  { label: "News", tag: "news", slug: "news", aliases: ["news talk", "all news", "current affairs"] },
  { label: "Talk", tag: "talk", slug: "talk", aliases: ["news talk", "talk radio", "talkback", "talk show"] },
  { label: "Sports", tag: "sports", slug: "sports", aliases: ["sport", "football", "deportes"] },
  { label: "Pop", tag: "pop", slug: "pop", aliases: ["pop music", "top 40", "hits"] },
  { label: "Rock", tag: "rock", slug: "rock", aliases: ["rock music", "classic rock", "alternative rock", "hard rock"] },
  { label: "Hip Hop", tag: "hip hop", slug: "hip-hop", aliases: ["hiphop", "hip-hop", "rap"] },
  { label: "Afrobeats", tag: "afrobeat", slug: "afrobeat", aliases: ["afrobeats", "afro beat", "afro beats", "afropop"] },
  { label: "Lo-Fi", tag: "lofi", slug: "lofi", aliases: ["lo-fi", "lo fi", "lofi hip hop", "chillhop"] },
  { label: "Chill", tag: "chillout", slug: "chillout", aliases: ["chill", "chill out", "chill-out", "lounge", "downtempo", "ambient"] },
  { label: "Jazz", tag: "jazz", slug: "jazz", aliases: ["smooth jazz"] },
  { label: "Classical", tag: "classical", slug: "classical", aliases: ["classical music", "klassik", "opera"] },
  { label: "Electronic", tag: "electronic", slug: "electronic", aliases: ["electronica", "techno", "house", "trance", "drum and bass"] },
  { label: "Dance", tag: "dance", slug: "dance", aliases: ["dance music", "edm", "eurodance", "disco"] },
  { label: "Reggae", tag: "reggae", slug: "reggae", aliases: ["dancehall", "dub", "roots reggae", "ska"] },
  { label: "Latin", tag: "latin", slug: "latin", aliases: ["latin music", "latin pop", "salsa", "bachata", "reggaeton", "cumbia"] },
  { label: "Country", tag: "country", slug: "country", aliases: ["country music", "classic country", "new country", "bluegrass", "americana"] },
  { label: "Oldies", tag: "oldies", slug: "oldies", aliases: ["classic hits", "golden oldies", "50s", "60s", "70s", "80s"] },
];

export const getGenreBySlug = (slug: string): Genre | undefined =>
  GENRES.find((g) => g.slug === slug.toLowerCase());

/** "Country" alone would be read as a nation, so spell it out where it matters. */
export const genreName = (genre: Genre): string => (genre.slug === "country" ? "Country music" : genre.label);

/** "jazz", "country music", but "Latin" keeps its capital. */
export const genreInSentence = (genre: Genre): string =>
  genre.slug === "latin" || genre.slug === "afrobeat" ? genreName(genre) : genreName(genre).toLowerCase();

/** Whether any of a station's cleaned tags means this genre. */
export const matchesGenre = (tags: string[], genre: Genre): boolean =>
  tags.some((t) => t === genre.tag || genre.aliases?.includes(t));

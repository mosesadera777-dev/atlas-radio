export interface Genre {
  label: string;
  tag: string;
  emoji: string;
}

export const GENRES: Genre[] = [
  { label: "News", tag: "news", emoji: "📰" },
  { label: "Talk", tag: "talk", emoji: "🎙️" },
  { label: "Sports", tag: "sports", emoji: "⚽" },
  { label: "Pop", tag: "pop", emoji: "🎤" },
  { label: "Rock", tag: "rock", emoji: "🎸" },
  { label: "Hip Hop", tag: "hip hop", emoji: "🎧" },
  { label: "Afrobeats", tag: "afrobeat", emoji: "🥁" },
  { label: "Lo-Fi", tag: "lofi", emoji: "☕" },
  { label: "Chill", tag: "chillout", emoji: "🌙" },
  { label: "Jazz", tag: "jazz", emoji: "🎷" },
  { label: "Classical", tag: "classical", emoji: "🎻" },
  { label: "Electronic", tag: "electronic", emoji: "🎛️" },
  { label: "Dance", tag: "dance", emoji: "🪩" },
  { label: "Reggae", tag: "reggae", emoji: "🌴" },
  { label: "Latin", tag: "latin", emoji: "🌶️" },
  { label: "Country", tag: "country", emoji: "🤠" },
  { label: "Oldies", tag: "oldies", emoji: "📻" },
];

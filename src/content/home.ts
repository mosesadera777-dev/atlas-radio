import type { Question } from "@/lib/page-copy";

/** Stations on the front page, one from each country. Slugs of station pages. */
export const HOME_STATIONS: string[] = [
  "capital-fm-kenya",
  "fip",
  "kexp",
  "irie-fm",
  "shonan-beach-fm",
  "nts",
  "la-2x4",
  "radio-alhara",
  "triple-j",
  "radio-swiss-jazz",
  "metro-fm",
  "vividh-bharati",
  "frei-caneca-fm",
  "gugak-fm",
  "bytefm",
  "rfm-senegal",
  "95bfm",
  "seydisfjordur-community-radio",
];

/** Six places to begin, with a reason for each. */
export const FIRST_STOPS: { code: string; title: string; why: string }[] = [
  {
    code: "KE",
    title: "Breakfast in Nairobi",
    why: "Hosts switch between English, Swahili and Sheng in one sentence, and the callers are funnier than the presenters. Tune in between six and ten.",
  },
  {
    code: "JM",
    title: "A Sunday in Kingston",
    why: "Church in the morning, roots reggae in the afternoon, and oldies that three generations know by heart.",
  },
  {
    code: "IS",
    title: "Midnight in Reykjavík",
    why: "Fewer than 400,000 people keep a surprising number of stations going, and most of them seem to play in a band.",
  },
  {
    code: "AR",
    title: "Match day in Buenos Aires",
    why: "You do not need Spanish to follow the commentary. You will know when somebody scores.",
  },
  {
    code: "GE",
    title: "Three voices from Tbilisi",
    why: "Georgian polyphony is older than most countries. Between the songs, one of the liveliest club scenes in Europe.",
  },
  {
    code: "NZ",
    title: "Tomorrow, from Wellington",
    why: "It is already the next day there. Iwi stations broadcast in Māori, and student radio plays whatever it likes.",
  },
];

export const HOME_QUESTIONS: Question[] = [
  {
    question: "Does it cost anything, and do I need an account?",
    answer:
      "No and no. The stations are free to listen to and so is the site. Favorites, saved songs and your alarm are kept in your own browser, so there is nothing to sign up for.",
  },
  {
    question: "How does the player know which song is on?",
    answer:
      "Many stations send the artist and title along with the sound. We read that text every few seconds while you listen and look up the cover. Stations that send nothing are shown as live, without a guess.",
  },
  {
    question: "How much data does radio use?",
    answer:
      "Less than video by a wide margin. At 64 kbps an hour takes about 29 MB, at 128 kbps about 58 MB. Every card shows the bitrate, so you can pick a lighter stream when you are on the move.",
  },
  {
    question: "Why does a station not start?",
    answer:
      "Small stations switch off at night, move their stream or run out of listener slots. The player tries again by itself. If that does not help, the station’s own page suggests others from the same place and with a similar sound.",
  },
];

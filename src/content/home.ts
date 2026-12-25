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
    why: "The breakfast shows set the talk of the day. On Classic 105 English slides into Swahili without warning, and the callers tell all about their love lives.",
  },
  {
    code: "JM",
    title: "Reggae around the clock",
    why: "IRIE FM in Ocho Rios plays Jamaica’s own music day and night: roots, ska, dub, lovers rock and dancehall. Before August 1990 the island had no reggae station.",
  },
  {
    code: "IS",
    title: "Midnight in Reykjavík",
    why: "About 400,000 people keep a surprising number of stations going, and an improbable number of well-known bands.",
  },
  {
    code: "AR",
    title: "Match day in Buenos Aires",
    why: "You do not need Spanish to follow the commentary. You will know when somebody scores.",
  },
  {
    code: "GE",
    title: "Three voices from Tbilisi",
    why: "Georgians sing in three parts, and scholars believe that the custom is older than the country’s Christianity. Tbilisi also has one of the most talked-about techno scenes in Europe.",
  },
  {
    code: "NZ",
    title: "Tomorrow, from Wellington",
    why: "Few countries start the day earlier. Iwi stations broadcast for the Māori tribes, and student radio plays whatever it likes.",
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
      "Many stations send the artist and title along with the sound. We read that text about every twenty seconds while you listen and look up the cover. Stations that send nothing are shown as live, without a guess.",
  },
  {
    question: "How much data does radio use?",
    answer:
      "Less than video by a wide margin. At 64 kbps an hour takes about 29 MB, at 128 kbps about 58 MB. The cards show the bitrate where a station gives it, so you can pick a lighter stream when you are on the move.",
  },
  {
    question: "Why does a station not start?",
    answer:
      "Small stations switch off at night, move their stream or run out of listener slots. The player tries again by itself. If that does not help, the station’s own page suggests others from the same place and with a similar sound.",
  },
];

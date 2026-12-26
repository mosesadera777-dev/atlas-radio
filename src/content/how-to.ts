/** The film on the how-to page. It starts without sound, so the radio plays on. With the voice turned on, the radio waits. */
export const FILM = {
  file: "/film/how-atlas-radio-works-voice.mp4",
  captions: "/film/how-atlas-radio-works.vtt",
  poster: "/film/how-atlas-radio-works.jpg",
  thumb: "/film/new-here.jpg",
  width: 1080,
  height: 1350,
  seconds: 54,
  made: "2026-12-26",
};

export interface Step {
  /** The address of the step on the page: /how-it-works#save */
  id: string;
  title: string;
  /** Second in the film at which the step begins. */
  at: number;
  /** Where to find it in the app. */
  links?: { href: string; label: string }[];
}

/** The steps of the film. Their texts are in src/app/(site)/how-it-works/page.tsx. */
export const STEPS: Step[] = [
  { id: "dial", title: "Turn the dial", at: 4.3, links: [{ href: "/", label: "Open the dial" }] },
  { id: "tune-in", title: "Tune in", at: 10.4 },
  { id: "save", title: "Keep what you like", at: 17.2, links: [{ href: "/#favorites", label: "Open your favorites" }] },
  { id: "teleport", title: "Teleport", at: 24.5 },
  {
    id: "browse",
    title: "Look around",
    at: 31.3,
    links: [
      { href: "/countries", label: "Countries" },
      { href: "/genres", label: "Genres" },
      { href: "/stations", label: "Stations" },
    ],
  },
  { id: "sleep", title: "Fall asleep to it", at: 42.5 },
];

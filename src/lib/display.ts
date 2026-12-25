import { FESTIVE_KEY, SNOW_KEY, THEME_KEY } from "@/lib/display-script";
import { inFestiveSeason } from "@/lib/season";
import { useDisplay, type Theme } from "@/store/display";

const THEME_COLOR = { light: "#f3efe7", dark: "#12100e" };

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked: use the defaults
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: the choice still applies until the page closes */
  }
}

const prefers = (query: string) => window.matchMedia(query);

function paint() {
  const { theme, festive } = useDisplay.getState();
  const dark = theme === "dark" || (theme === "system" && prefers("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  if (festive) root.dataset.season = "festive";
  else delete root.dataset.season;
  // The browser toolbar follows the theme the listener picked, not the system one.
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => (meta.content = THEME_COLOR[dark ? "dark" : "light"]));
}

let started = false;

/** Reads the saved choices. Call once, in the browser. */
export function initDisplay() {
  const saved = read(THEME_KEY);
  const festive = read(FESTIVE_KEY);
  const snow = read(SNOW_KEY);
  const motion = prefers("(prefers-reduced-motion: reduce)");

  useDisplay.setState({
    ready: true,
    theme: saved === "light" || saved === "dark" ? saved : "system",
    festive: festive === "on" || (festive !== "off" && inFestiveSeason(new Date())),
    snow: snow === "on" || (snow !== "off" && !motion.matches),
    reducedMotion: motion.matches,
  });
  paint();

  if (started) return;
  started = true;
  prefers("(prefers-color-scheme: dark)").addEventListener("change", paint);
  motion.addEventListener("change", () => useDisplay.setState({ reducedMotion: motion.matches }));
}

export function setTheme(theme: Theme) {
  useDisplay.setState({ theme });
  write(THEME_KEY, theme);
  paint();
}

export function setFestive(on: boolean) {
  useDisplay.setState({ festive: on });
  write(FESTIVE_KEY, on ? "on" : "off");
  paint();
}

export function setSnow(on: boolean) {
  useDisplay.setState({ snow: on });
  write(SNOW_KEY, on ? "on" : "off");
}

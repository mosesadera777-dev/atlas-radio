import { FestiveSwitches } from "./site/DisplayMenu";

/** The festive switches, offered on the page that is about the season. */
export default function FestiveControls() {
  return (
    <section className="panel self-start px-4 pb-2 pt-3" aria-label="Festive look">
      <h2 className="font-semibold">Dress the receiver</h2>
      <p className="mb-2 mt-1 text-sm leading-relaxed text-muted">
        The brass lights and the snow are a setting. From December to Epiphany they come on by themselves, and your choice is
        remembered.
      </p>
      <FestiveSwitches />
    </section>
  );
}

/** Country code on a small plate, like the oval sticker on a car. Replaces flag emoji, which Windows cannot draw. */
export default function CountryPlate({ code, large = false }: { code: string; large?: boolean }) {
  if (!/^[A-Za-z]{2}$/.test(code)) return null;
  return (
    <span
      aria-hidden="true"
      className={`readout inline-flex shrink-0 items-center justify-center rounded-full border border-line-strong text-muted ${
        large ? "h-12 min-w-20 px-4 text-xl" : "h-[1.2rem] min-w-[1.95rem] px-1.5 text-[0.68rem]"
      }`}
    >
      {code.toUpperCase()}
    </span>
  );
}

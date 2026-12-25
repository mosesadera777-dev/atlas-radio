import { MARK_GLOBE, MARK_NEEDLE } from "./mark";

/** The mark on its own. Decorative unless a title is given. */
export function LogoMark({ size = 32, title, className = "" }: { size?: number; title?: string; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path fill="currentColor" d={MARK_GLOBE} />
      <rect {...MARK_NEEDLE} className="fill-needle" />
    </svg>
  );
}

/** Mark plus wordmark. */
export function Logo({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="wordmark whitespace-nowrap text-[1.15rem] leading-none">Atlas Radio</span>
    </span>
  );
}

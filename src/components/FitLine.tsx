import type { ReactNode } from "react";

/** One line of text in two parts. Where there is no room for all of it, the second part goes instead of being cut off. */
export default function FitLine({ children, rest }: { children: ReactNode; rest: ReactNode }) {
  return (
    <span className="flex h-[1lh] min-w-0 flex-wrap overflow-hidden">
      <span className="max-w-full truncate">{children}</span>
      <span className="whitespace-pre">{rest}</span>
    </span>
  );
}

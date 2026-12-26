"use client";

import { describeLocalTime } from "@/lib/local-time";
import { MINUTE, useNow } from "@/lib/use-now";

/** The time in a place right now. The server cannot know it, so it renders dashes of the same width. */
export default function LocalTime({ timeZone, detail = false }: { timeZone: string; detail?: boolean }) {
  const now = useNow(true, MINUTE);
  const local = now ? describeLocalTime(timeZone, new Date(now)) : null;
  return (
    <>
      <span className="readout">{local?.time ?? "--:--"}</span>
      {detail && (
        <span className="text-muted">
          <LocalOffset timeZone={timeZone} />
        </span>
      )}
    </>
  );
}

/** The second half of that sentence, such as ", 3h ahead of you". */
export function LocalOffset({ timeZone }: { timeZone: string }) {
  const now = useNow(true, MINUTE);
  const local = now ? describeLocalTime(timeZone, new Date(now)) : null;
  return local && `, ${local.offsetText.toLowerCase()}`;
}

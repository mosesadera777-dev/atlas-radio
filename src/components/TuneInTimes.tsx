"use client";

import { offsetFromYou } from "@/lib/local-time";
import { MINUTE, useNow } from "@/lib/use-now";

const SLOTS = [
  { name: "Breakfast", from: 6, to: 10, what: "The big hosts, news, traffic and the arguments of the day." },
  { name: "Evening drive", from: 16, to: 19, what: "News again, sport and music for the way home." },
  { name: "Late evening", from: 21, to: 24, what: "Specialist music, long interviews and night-time phone-ins." },
];

const clock = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const span = (from: number, to: number) => `${clock(from)} to ${clock(to)}`;

/** The three parts of a radio day that are worth catching, in station time and in the visitor's own. */
export default function TuneInTimes({ timeZone, city }: { timeZone: string; city: string }) {
  const now = useNow(true, 15 * MINUTE);
  const offset = now ? offsetFromYou(timeZone, new Date(now)) : null;

  return (
    <table className="w-full text-left">
      <thead className="text-sm text-muted">
        <tr className="border-b border-line-strong">
          <th className="py-2 pr-4 font-medium" scope="col">
            Part of the day
          </th>
          <th className="py-2 pr-4 font-medium" scope="col">
            In {city}
          </th>
          <th className="py-2 font-medium" scope="col">
            Where you are
          </th>
        </tr>
      </thead>
      <tbody>
        {SLOTS.map((s) => (
          <tr key={s.name} className="border-b border-line align-top">
            <th scope="row" className="py-3 pr-4 font-semibold">
              {s.name}
              <span className="block max-w-[34ch] text-sm font-normal leading-snug text-muted">{s.what}</span>
            </th>
            <td className="readout py-3 pr-4 text-sm leading-6">{span(s.from * 60, s.to * 60)}</td>
            <td className="readout py-3 text-sm leading-6">
              {offset === null ? "--:-- to --:--" : span(s.from * 60 - offset, s.to * 60 - offset)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

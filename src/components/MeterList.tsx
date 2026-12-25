import Link from "next/link";
import { formatNumber } from "@/lib/format";

export interface MeterRow {
  label: string;
  value: number;
  href?: string;
}

/** Counts as a short bar and a number, like the level meters on a mixing desk. */
export default function MeterList({ rows, unit }: { rows: MeterRow[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul>
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-2">
          {r.href ? (
            <Link href={r.href} prefetch={false} className="truncate font-medium hover:underline">
              {r.label}
            </Link>
          ) : (
            <span className="truncate font-medium">{r.label}</span>
          )}
          <span aria-hidden="true" className="h-[3px] rounded-sm bg-line">
            <span className="block h-full rounded-sm bg-line-strong" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className="readout text-sm">
            {formatNumber(r.value)}
            <span className="sr-only"> {unit}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

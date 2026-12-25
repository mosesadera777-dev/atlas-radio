export interface Spec {
  label: string;
  value: React.ReactNode;
}

/** Facts about a place or a station, laid out like the plate on the back of a receiver. */
export default function SpecSheet({ specs, title }: { specs: Spec[]; title?: string }) {
  return (
    <section className="panel" aria-label={title ?? "Key facts"}>
      {title && <h2 className="border-b border-line px-4 py-3 font-semibold">{title}</h2>}
      <dl className="divide-y divide-line px-4">
        {specs.map((s) => (
          <div key={s.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-2.5 text-[0.95rem] leading-snug">
            <dt className="text-muted">{s.label}</dt>
            <dd className="min-w-0 break-words">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

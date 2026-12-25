import type { Question } from "@/lib/page-copy";

/** Questions with their answers in the open: nothing to unfold, for readers and crawlers alike. */
export default function QuestionList({ title, questions, className = "" }: { title: string; questions: Question[]; className?: string }) {
  return (
    <section className={className}>
      <h2 className="display text-2xl sm:text-3xl">{title}</h2>
      <dl className="mt-5 grid gap-x-14 gap-y-8 border-t border-line pt-6 lg:grid-cols-2">
        {questions.map((q) => (
          <div key={q.question} className="max-w-[62ch]">
            <dt className="font-semibold leading-snug">{q.question}</dt>
            <dd className="mt-2 leading-relaxed text-muted">{q.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

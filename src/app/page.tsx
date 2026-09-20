import SafetyForm from "@/components/SafetyForm";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-4 py-6 sm:py-10">
      <header className="mb-6 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Exclusive Express Inc.
        </p>
        <h1 className="mt-1 text-xl font-semibold leading-snug text-[var(--ink)] sm:text-2xl">
          Daily Employee Safety, Injury and Lunch Break Acknowledgment
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Complete this form at the end of your shift. Submissions are emailed
          to operations.
        </p>
      </header>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <SafetyForm />
      </div>

      <footer className="mt-8 pb-6 text-center text-xs leading-relaxed text-[var(--muted)]">
        <p className="font-semibold tracking-wide text-[var(--ink)]">
          EXCLUSIVE EXPRESS INC
        </p>
        <p>11447 Beach Street, Cerritos, CA 90703</p>
        <p>
          <a
            className="underline decoration-[var(--border)] underline-offset-2"
            href="mailto:exexceo@gmail.com"
          >
            exexceo@gmail.com
          </a>
          {" · "}
          <a
            className="underline decoration-[var(--border)] underline-offset-2"
            href="tel:8667025772"
          >
            866/702-5772
          </a>
        </p>
      </footer>
    </main>
  );
}

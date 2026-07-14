import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex-1 flex flex-col">
      <section className="max-w-3xl mx-auto px-6 pt-24 pb-16 text-center">
        <p className="inline-block text-xs tracking-[0.2em] uppercase text-seal font-medium mb-6">
          For every fresher who's ever squinted at a CTC breakup
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight text-ink">
          Your offer letter, decoded — before you sign it.
        </h1>
        <p className="mt-6 text-lg text-ink-soft leading-relaxed">
          Paste your offer letter. Get the real in-hand number, plain-English
          explanations of every clause, and a list of anything that looks like
          a trap — bonds, vague variable pay, one-sided notice periods.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="px-6 py-3 rounded-md bg-ink text-paper font-medium hover:bg-ink-soft transition-colors"
          >
            Decode my offer
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-md border border-paper-line text-ink font-medium hover:border-seal transition-colors"
          >
            Log in
          </Link>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 pb-24 grid sm:grid-cols-3 gap-6">
        {[
          {
            title: "Real in-hand math",
            body: "PF, professional tax, and new-regime income tax slabs computed deterministically — not an AI guess.",
          },
          {
            title: "Plain-English clauses",
            body: "Every line of jargon — gratuity, ESOP vesting, notice period — explained the way you'd explain it to a friend.",
          },
          {
            title: "Red-flag detector",
            body: "AI flags risky clauses like long bonds or vague variable pay, with a severity rating so you know what to push back on.",
          },
        ].map((f) => (
          <div key={f.title} className="p-6 rounded-lg border border-paper-line bg-white/40">
            <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
            <p className="text-sm text-ink-soft leading-relaxed">{f.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

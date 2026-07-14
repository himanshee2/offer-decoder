"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Nav } from "@/components/Nav";

export default function NewOfferPage() {
  const router = useRouter();
  const [rawText, setRawText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong. Please try again.");
      return;
    }

    const offer = await res.json();
    router.push(`/offers/${offer.id}`);
  }

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
        <h1 className="font-display text-2xl font-semibold mb-2">Add an offer</h1>
        <p className="text-ink-soft mb-8">
          Paste the full text of your offer letter below — including the CTC
          breakup table, notice period, and any bond clauses. The more you
          paste, the better the analysis.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            required
            minLength={20}
            maxLength={20000}
            rows={16}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste your offer letter text here…"
            className="w-full rounded-md border border-paper-line bg-white px-3 py-2 font-mono text-sm focus:border-seal outline-none resize-y"
          />
          <p className="text-xs text-ink-soft">{rawText.length}/20,000 characters</p>

          {error && (
            <p role="alert" className="text-sm text-bad bg-bad-bg rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || rawText.trim().length < 20}
            className="rounded-md bg-ink text-paper font-medium px-6 py-2.5 hover:bg-ink-soft transition-colors disabled:opacity-60"
          >
            {loading ? "Analyzing offer…" : "Analyze offer"}
          </button>
        </form>
      </main>
    </div>
  );
}

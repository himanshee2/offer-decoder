"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function EditOfferForm({
  offerId,
  initialText,
}: {
  offerId: string;
  initialText: string;
}) {
  const router = useRouter();
  const [rawText, setRawText] = useState(initialText);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch(`/api/offers/${offerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong. Please try again.");
      return;
    }

    router.push(`/offers/${offerId}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <textarea
        required
        minLength={20}
        maxLength={20000}
        rows={16}
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        className="w-full rounded-md border border-paper-line bg-white px-3 py-2 font-mono text-sm focus:border-seal outline-none resize-y"
      />
      <p className="text-xs text-ink-soft">{rawText.length}/20,000 characters</p>

      {error && (
        <p role="alert" className="text-sm text-bad bg-bad-bg rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading || rawText.trim().length < 20}
          className="rounded-md bg-ink text-paper font-medium px-6 py-2.5 hover:bg-ink-soft transition-colors disabled:opacity-60"
        >
          {loading ? "Re-analyzing…" : "Save & re-analyze"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-paper-line px-6 py-2.5 text-ink-soft hover:border-seal transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
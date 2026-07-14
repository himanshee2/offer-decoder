"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteOfferButton({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this offer? This can't be undone.")) return;
    setLoading(true);
    await fetch(`/api/offers/${offerId}`, { method: "DELETE" });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm text-bad hover:underline disabled:opacity-60"
    >
      {loading ? "Deleting…" : "Delete"}
    </button>
  );
}

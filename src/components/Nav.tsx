"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function Nav() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="border-b border-paper-line">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="font-display font-semibold text-lg text-ink">
          Offer Decoder
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/dashboard" className="text-ink-soft hover:text-ink transition-colors">
            My offers
          </Link>
          <Link href="/offers/new" className="text-ink-soft hover:text-ink transition-colors">
            Add offer
          </Link>
          <Link href="/compare" className="text-ink-soft hover:text-ink transition-colors">
            Compare
          </Link>
          <button
            onClick={handleLogout}
            className="text-ink-soft hover:text-bad transition-colors"
          >
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}

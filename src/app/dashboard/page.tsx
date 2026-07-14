import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Nav } from "@/components/Nav";
import { SeverityBadge } from "@/components/SeverityBadge";
import { formatINR } from "@/lib/format";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const offers = await prisma.offer.findMany({
    where: { userId: user.userId },
    orderBy: { createdAt: "desc" },
    include: { flags: true },
  });

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-semibold">Your offers</h1>
          <Link
            href="/offers/new"
            className="px-4 py-2 rounded-md bg-ink text-paper text-sm font-medium hover:bg-ink-soft transition-colors"
          >
            + Add offer
          </Link>
        </div>

        {offers.length === 0 ? (
          <div className="border border-dashed border-paper-line rounded-lg p-12 text-center">
            <p className="text-ink-soft mb-4">
              No offers yet. Paste your first offer letter to see the real
              in-hand number and any clauses worth questioning.
            </p>
            <Link href="/offers/new" className="text-seal underline font-medium">
              Add your first offer
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {offers.map((offer) => {
              const highFlags = offer.flags.filter((f) => f.severity === "high").length;
              return (
                <Link
                  key={offer.id}
                  href={`/offers/${offer.id}`}
                  className="block p-5 rounded-lg border border-paper-line bg-white/50 hover:border-seal transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="font-display font-semibold text-lg">
                        {offer.companyName}
                      </h2>
                      <p className="text-sm text-ink-soft">{offer.roleTitle}</p>
                    </div>
                    {highFlags > 0 && <SeverityBadge severity="high" />}
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold">
                      {formatINR(offer.inHandMonthly)}
                    </span>
                    <span className="text-sm text-ink-soft">/month in-hand</span>
                  </div>
                  <p className="text-xs text-ink-soft mt-2">
                    CTC: {formatINR(offer.ctcAnnual)} · {offer.flags.length} flag
                    {offer.flags.length === 1 ? "" : "s"}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

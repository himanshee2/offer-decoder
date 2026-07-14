import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { calculateInHand } from "@/lib/calculator";
import { formatINR } from "@/lib/format";
import { Nav } from "@/components/Nav";
import { SeverityBadge } from "@/components/SeverityBadge";
import { DeleteOfferButton } from "./DeleteOfferButton";

export default async function OfferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const offer = await prisma.offer.findUnique({ where: { id }, include: { flags: true } });

  // Ownership check lives here too (not just the API) since this is a
  // server-rendered page someone could hit directly by URL.
  if (!offer || offer.userId !== user.userId) notFound();

  const breakdown = offer.fixedAnnual
    ? calculateInHand(offer.fixedAnnual, offer.variableAnnual ?? 0)
    : null;

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-12">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-semibold">{offer.companyName}</h1>
            <p className="text-ink-soft">{offer.roleTitle}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href={`/offers/${offer.id}/edit`}
              className="text-sm text-seal hover:underline font-medium"
            >
              Edit
            </Link>
            <DeleteOfferButton offerId={offer.id} />
          </div>
        </div>

        {breakdown ? (
          <section className="mb-10 p-6 rounded-lg border border-paper-line bg-white/50">
            <h2 className="font-display font-semibold text-lg mb-4">
              What you&apos;ll actually take home
            </h2>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-3xl font-semibold text-ink">
                {formatINR(breakdown.inHandMonthly)}
              </span>
              <span className="text-ink-soft">/month</span>
            </div>
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-ink-soft">Fixed CTC (annual)</dt>
              <dd className="text-right">{formatINR(breakdown.fixedAnnual)}</dd>
              <dt className="text-ink-soft">Basic (assumed 40% of fixed)</dt>
              <dd className="text-right">{formatINR(breakdown.basicAnnual)}</dd>
              <dt className="text-ink-soft">− Employee PF (12% of basic)</dt>
              <dd className="text-right text-bad">−{formatINR(breakdown.employeePfAnnual)}</dd>
              <dt className="text-ink-soft">− Professional tax</dt>
              <dd className="text-right text-bad">
                −{formatINR(breakdown.professionalTaxAnnual)}
              </dd>
              <dt className="text-ink-soft">− Income tax (new regime) + cess</dt>
              <dd className="text-right text-bad">
                −{formatINR(breakdown.incomeTaxAnnual + breakdown.cessAnnual)}
              </dd>
              <dt className="font-medium">In-hand (annual)</dt>
              <dd className="text-right font-medium">{formatINR(breakdown.inHandAnnual)}</dd>
            </dl>
            {offer.variableAnnual ? (
              <p className="text-xs text-ink-soft mt-4">
                Plus up to {formatINR(offer.variableAnnual)}/year variable pay — not
                guaranteed, so it's excluded from the monthly figure above.
              </p>
            ) : null}
            <p className="text-xs text-ink-soft mt-2">
              Estimate based on new tax regime slabs, ₹75,000 standard deduction,
              and a flat ₹200/month professional tax assumption. Your actual
              in-hand may differ based on your state and declared basic pay.
            </p>
          </section>
        ) : (
          <p className="text-ink-soft mb-10">
            Couldn't determine a fixed CTC figure from this offer letter to run
            the calculation.
          </p>
        )}

        <section className="mb-10">
          <h2 className="font-display font-semibold text-lg mb-4">Offer breakup</h2>
          <dl className="grid grid-cols-2 gap-y-2 text-sm p-6 rounded-lg border border-paper-line">
            <dt className="text-ink-soft">Total CTC</dt>
            <dd className="text-right">{formatINR(offer.ctcAnnual)}</dd>
            <dt className="text-ink-soft">Bonus</dt>
            <dd className="text-right">{formatINR(offer.bonusAnnual)}</dd>
            <dt className="text-ink-soft">Employer PF contribution</dt>
            <dd className="text-right">{formatINR(offer.pfEmployerAnnual)}</dd>
            <dt className="text-ink-soft">Gratuity</dt>
            <dd className="text-right">{formatINR(offer.gratuityAnnual)}</dd>
            <dt className="text-ink-soft">Notice period</dt>
            <dd className="text-right">
              {offer.noticePeriodDays ? `${offer.noticePeriodDays} days` : "—"}
            </dd>
            <dt className="text-ink-soft">Service bond</dt>
            <dd className="text-right">
              {offer.bondMonths ? `${offer.bondMonths} months` : "None found"}
            </dd>
          </dl>
        </section>

        <section>
          <h2 className="font-display font-semibold text-lg mb-4">
            Things worth questioning
          </h2>
          {offer.flags.length === 0 ? (
            <p className="text-good bg-good-bg rounded-md px-4 py-3 text-sm">
              No risky clauses detected in this letter.
            </p>
          ) : (
            <ul className="space-y-3">
              {offer.flags.map((flag) => (
                <li key={flag.id} className="p-4 rounded-lg border border-paper-line">
                  <div className="flex items-center gap-2 mb-1.5">
                    <SeverityBadge severity={flag.severity} />
                    <h3 className="font-medium">{flag.title}</h3>
                  </div>
                  <p className="text-sm text-ink-soft">{flag.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

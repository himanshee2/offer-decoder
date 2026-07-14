import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Nav } from "@/components/Nav";
import { EditOfferForm } from "./EditOfferForm";

export default async function EditOfferPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const offer = await prisma.offer.findUnique({ where: { id } });

  if (!offer || offer.userId !== user.userId) notFound();

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
        <h1 className="font-display text-2xl font-semibold mb-2">
          Update {offer.companyName}
        </h1>
        <p className="text-ink-soft mb-8">
          Paste the revised offer letter text. We&apos;ll re-run the full
          analysis — CTC breakdown, in-hand calculation, and red flags — and
          replace the previous results for this offer.
        </p>
        <EditOfferForm offerId={offer.id} initialText={offer.rawText} />
      </main>
    </div>
  );
}
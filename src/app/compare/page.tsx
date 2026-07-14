import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Nav } from "@/components/Nav";
import { CompareView } from "./CompareView";

export default async function ComparePage() {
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
        <h1 className="font-display text-2xl font-semibold mb-2">Compare offers</h1>
        <p className="text-ink-soft mb-8">
          Pick two or three offers to line up side by side.
        </p>
        <CompareView offers={offers} />
      </main>
    </div>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createOfferSchema } from "@/lib/validation";
import { extractOfferData, detectRedFlags } from "@/lib/ai";
import { calculateInHand } from "@/lib/calculator";
import { isRateLimited } from "@/lib/rateLimit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  // Authorization: only ever return offers owned by the logged-in user.
  const offers = await prisma.offer.findMany({
    where: { userId: user.userId },
    orderBy: { createdAt: "desc" },
    include: { flags: true },
  });

  return NextResponse.json(offers);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  if (isRateLimited(user.userId)) {
    return NextResponse.json(
      { error: "Too many requests — please wait a minute before submitting another offer" },
      { status: 429 }
    );
  }

  const body = await req.json();
  const parsed = createOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { rawText } = parsed.data;

  let extracted;
  let flags;
  try {
    extracted = await extractOfferData(rawText);
    flags = await detectRedFlags(rawText, extracted);
  } catch (err) {
    console.error("AI extraction failed:", err);
    return NextResponse.json(
      { error: "Could not analyze this offer letter. Please try again." },
      { status: 502 }
    );
  }

  const fixed = extracted.fixedAnnual ?? extracted.ctcAnnual ?? 0;
  const breakdown = fixed > 0 ? calculateInHand(fixed, extracted.variableAnnual ?? 0) : null;

  const offer = await prisma.offer.create({
    data: {
      userId: user.userId,
      companyName: extracted.companyName || "Unknown company",
      roleTitle: extracted.roleTitle || "Unknown role",
      rawText,
      ctcAnnual: extracted.ctcAnnual,
      fixedAnnual: extracted.fixedAnnual,
      variableAnnual: extracted.variableAnnual,
      bonusAnnual: extracted.bonusAnnual,
      pfEmployerAnnual: extracted.pfEmployerAnnual,
      gratuityAnnual: extracted.gratuityAnnual,
      noticePeriodDays: extracted.noticePeriodDays,
      bondMonths: extracted.bondMonths,
      inHandMonthly: breakdown?.inHandMonthly ?? null,
      flags: {
        create: flags.map((f) => ({
          severity: f.severity,
          title: f.title,
          explanation: f.explanation,
        })),
      },
    },
    include: { flags: true },
  });

  return NextResponse.json(offer, { status: 201 });
}

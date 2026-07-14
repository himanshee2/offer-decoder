import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createOfferSchema } from "@/lib/validation";
import { extractOfferData, detectRedFlags } from "@/lib/ai";
import { calculateInHand } from "@/lib/calculator";
import { isRateLimited } from "@/lib/rateLimit";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const offer = await prisma.offer.findUnique({ where: { id }, include: { flags: true } });

  if (!offer || offer.userId !== user.userId) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  return NextResponse.json(offer);
}

// Updates an existing offer's text and re-runs the full AI extraction +
// red-flag pipeline against it — e.g. when a candidate receives a revised
// offer letter with a corrected CTC or an amended clause, they update the
// same record instead of creating a duplicate.
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.offer.findUnique({ where: { id } });

  if (!existing || existing.userId !== user.userId) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  if (isRateLimited(user.userId)) {
    return NextResponse.json(
      { error: "Too many requests — please wait a minute before updating again" },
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

  const offer = await prisma.offer.update({
    where: { id },
    data: {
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
        deleteMany: {},
        create: flags.map((f) => ({
          severity: f.severity,
          title: f.title,
          explanation: f.explanation,
        })),
      },
    },
    include: { flags: true },
  });

  return NextResponse.json(offer);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const offer = await prisma.offer.findUnique({ where: { id } });

  if (!offer || offer.userId !== user.userId) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  await prisma.offer.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}